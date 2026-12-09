"""Loopback editor for the diagram.json beside this file. Python standard library only."""

import argparse
import hashlib
import json
import math
import os
import re
import tempfile
import threading
import webbrowser
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from urllib.request import urlopen


ROOT = Path(__file__).resolve().parent
DOCUMENT = ROOT / 'diagram.json'
EXPERIMENTS = ROOT / 'experiments.json'
WORKSPACE_VERSION = 4
LOCK = threading.Lock()
LIMIT = 4 * 1024 * 1024
FILES = {
    '/': ('index.html', 'text/html'), '/index.html': ('index.html', 'text/html'),
    '/style.css': ('style.css', 'text/css'), '/app.js': ('app.js', 'text/javascript'),
    '/drawing.js': ('drawing.js', 'text/javascript'), '/algo-modules.js': ('algo-modules.js', 'text/javascript'),
    '/charts.js': ('charts.js', 'text/javascript'),
    '/icons.js': ('icons.js', 'text/javascript'), '/paper-icons.js': ('paper-icons.js', 'text/javascript'),
    '/icon-gallery.html': ('icon-gallery.html', 'text/html'), '/icons': ('icon-gallery.html', 'text/html'),
    '/favicon.svg': ('favicon.svg', 'image/svg+xml'),
}
ID = re.compile(r'[A-Za-z0-9][A-Za-z0-9_.-]{0,79}\Z')
SHAPES = {
    'box', 'doc', 'db', 'trapezoid', 'modules', 'modules-ca', 'network-fly',
    'network-nispa', 'network-rewire', 'network-freeze', 'sparse-layer',
    'bioprior-rewire', 'heads', 'vector', 'cosine', 'op', 'decision', 'formula', 'note',
    'role-banner', 'icon-step', 'callout-pill', 'bento-checklist',
    'strategy-card', 'pillar-card', 'hero-icon', 'studio-module',
}
TYPES = {
    'source', 'process', 'encoder', 'module', 'output', 'memory',
    'activity', 'control', 'loss', 'router', 'note',
    'decision', 'network', 'rewire', 'freeze', 'schedule', 'summary',
}
COLORS = {
    'navy', 'blue', 'teal', 'amber', 'orange', 'crimson', 'red',
    'indigo', 'purple', 'forest', 'green', 'slate', 'rose', 'gray',
}
STATES = {'', 'frozen', 'trainable'}
EDGE_KINDS = {'flow', 'signal', 'control', 'feedback', 'grow', 'dashed'}
GROUP_STYLES = {
    'tint', 'dashed', 'solid', 'bento', 'bento-sub',
    'foundry-tower', 'foundry-bus', 'editorial-zone',
    'studio-tier', 'studio-sub',
}
GROUP_LABEL_POS = {'top-left', 'bottom-left', 'bottom-center', 'top-center'}
SIDES = {'auto', 'top', 'right', 'bottom', 'left'}


def check(condition, message):
    if not condition:
        raise ValueError(message)


def unique(items, what, maximum):
    check(isinstance(items, list) and len(items) <= maximum, f'{what}列表无效或过长')
    keys = set()
    for item in items:
        check(isinstance(item, dict), f'{what}数据无效')
        key = item.get('id')
        check(isinstance(key, str) and ID.fullmatch(key) and key not in keys, f'{what} ID 无效或重复')
        keys.add(key)
    return keys


def string(item, field, limit, required=False):
    value = item.get(field) if required else item.get(field, '')
    check(isinstance(value, str) and len(value) <= limit, f'{field} 文本无效或过长')


def number(value, low, high):
    return type(value) in (float, int) and math.isfinite(value) and low <= value <= high


def validate(doc):
    check(isinstance(doc, dict) and doc.get('schemaVersion') in (1, 2, 3), '需要 schemaVersion 为 1–3 的图稿')
    boards = doc.get('boards')
    unique(boards, '图稿', 120)
    check(boards, '至少需要一张图稿')
    for board in boards:
        string(board, 'title', 140, True)
        string(board, 'subtitle', 500)
        string(board, 'figureTag', 40)
        string(board, 'project', 80)
        string(board, 'overview', 12000)
        if 'highlights' in board:
            hl = board['highlights']
            check(isinstance(hl, list) and len(hl) <= 12, '核心要点列表无效或过多')
            for entry in hl:
                check(isinstance(entry, dict), '核心要点格式无效')
                string(entry, 'title', 80, True)
                string(entry, 'text', 400, True)
        group_ids = set()
        if 'groups' in board:
            group_ids = unique(board.get('groups'), '分区容器', 60)
            for grp in board['groups']:
                string(grp, 'title', 120, True)
                string(grp, 'subtitle', 200)
                string(grp, 'notes', 6000)
                check('color' not in grp or grp['color'] in COLORS, '分区颜色无效')
                check(grp.get('style', 'tint') in GROUP_STYLES, '分区样式无效')
                check(grp.get('labelPos', 'bottom-left') in GROUP_LABEL_POS, '分区标题位置无效')
                check(all(number(grp.get(k), -100000, 100000) for k in ('x', 'y')), '分区坐标无效')
                check(number(grp.get('w'), 80, 5000) and number(grp.get('h'), 50, 5000), '分区尺寸无效')
        if 'legend' in board:
            legend = board['legend']
            check(isinstance(legend, list) and len(legend) <= 12, '图例条目无效或过多')
            for entry in legend:
                check(isinstance(entry, dict) and entry.get('kind') in EDGE_KINDS, '图例类型无效')
                string(entry, 'label', 60, True)
        nodes = unique(board.get('nodes'), '模块', 500)
        for node in board['nodes']:
            string(node, 'title', 120, True)
            string(node, 'sub', 160)
            string(node, 'math', 160)
            string(node, 'caption', 400)
            string(node, 'notes', 10000)
            string(node, 'step', 16)
            string(node, 'symbol', 24)
            string(node, 'stack', 24)
            check(node.get('shape', 'box') in SHAPES, '模块图形无效')
            check(node.get('type', 'module') in TYPES, '模块类型无效')
            check(node.get('state', '') in STATES, '模块状态标记无效')
            check(node.get('lane', 'free') in ('main', 'train', 'free'), '模块区域无效')
            check('group' not in node or node['group'] == '' or node['group'] in group_ids, '模块所属分区不存在')
            check('color' not in node or node['color'] in COLORS, '模块颜色无效')
            check(all(number(node.get(k), -100000, 100000) for k in ('x', 'y')), '模块坐标无效')
            check(number(node.get('w', 140), 34, 1400), '模块宽度须在 34 至 1400 之间')
            if 'h' in node:
                check(number(node['h'], 34, 1000), '模块高度须在 34 至 1000 之间')
            if 'details' in node:
                dts = node['details']
                check(isinstance(dts, list) and len(dts) <= 16, '详解条目过多')
                for it in dts:
                    check(isinstance(it, dict), '详解条目格式无效')
                    string(it, 'k', 80, True)
                    string(it, 'v', 600, True)
        unique(board.get('edges'), '连线', 2000)
        for edge in board['edges']:
            check(edge.get('from') in nodes and edge.get('to') in nodes and edge['from'] != edge['to'], '连线端点无效')
            check(edge.get('kind', 'flow') in EDGE_KINDS, '连线类型无效')
            check(all(edge.get(key, 'auto') in SIDES for key in ('in', 'out')), '连接方位无效')
            check(all(number(edge.get(key, .5), .05, .95) for key in ('fromAt', 'toAt')), '连接位置无效')
            string(edge, 'step', 16)
            string(edge, 'label', 120)
            string(edge, 'notes', 6000)
            if 'waypoints' in edge:
                wps = edge['waypoints']
                check(isinstance(wps, list) and len(wps) <= 16, '连线拐点过多或无效')
                for pt in wps:
                    check(isinstance(pt, list) and len(pt) == 2 and all(number(v, -100000, 100000) for v in pt), '连线拐点坐标无效')
            if 'labelPos' in edge:
                lp = edge['labelPos']
                check(isinstance(lp, list) and len(lp) == 2 and all(number(v, -100000, 100000) for v in lp), '标签坐标无效')


def revision(data):
    return '"' + hashlib.sha256(data).hexdigest() + '"'


class Handler(BaseHTTPRequestHandler):
    server_version = 'FrameworkStudio/4'

    def reply(self, status, data=b'', mime='application/json', tag=None):
        self.send_response(status)
        self.send_header('Cache-Control', 'no-cache')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if tag:
            self.send_header('ETag', tag)
        if status != 304:
            self.send_header('Content-Type', mime + '; charset=utf-8')
            self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        if data:
            self.wfile.write(data)

    def message(self, status, message):
        self.reply(status, json.dumps({'message': message}, ensure_ascii=False).encode())

    def local_request(self):
        host = self.headers.get('Host', '').lower()
        port = self.server.server_port
        return host in (f'127.0.0.1:{port}', f'localhost:{port}') and self.headers.get('Origin', f'http://{host}') == f'http://{host}'

    def do_GET(self):
        if not self.local_request():
            return self.message(403, '请使用启动窗口显示的本机地址')
        path = urlsplit(self.path).path
        try:
            if path == '/api/diagram':
                with LOCK:
                    data = DOCUMENT.read_bytes()
                tag = revision(data)
                if self.headers.get('If-None-Match') == tag:
                    return self.reply(304, tag=tag)
                validate(json.loads(data))
                return self.reply(200, data, tag=tag)
            if path == '/api/experiments':
                if not EXPERIMENTS.exists():
                    return self.reply(200, b'{"schemaVersion":1,"boards":{}}')
                with LOCK:
                    data = EXPERIMENTS.read_bytes()
                tag = revision(data)
                if self.headers.get('If-None-Match') == tag:
                    return self.reply(304, tag=tag)
                json.loads(data)
                return self.reply(200, data, tag=tag)
            if path == '/api/workspace':
                return self.reply(200, json.dumps({'app': 'framework-studio', 'directory': str(ROOT), 'version': WORKSPACE_VERSION}).encode())
            if path in FILES:
                name, mime = FILES[path]
                return self.reply(200, (ROOT / name).read_bytes(), mime)
            self.message(404, '文件不存在')
        except (ValueError, TypeError, OSError) as error:
            self.message(500, f'读取失败，检查图稿文件：{error}')

    def do_POST(self):
        if not self.local_request():
            return self.message(403, '请使用本机工作台')
        if urlsplit(self.path).path != '/api/validate':
            return self.message(404, '地址无效')
        if self.headers.get_content_type() != 'application/json':
            return self.message(415, '需要 JSON 图稿')
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= LIMIT:
                return self.message(413, '图稿文件上限为 4 MiB')
            validate(json.loads(self.rfile.read(length)))
            self.reply(200, b'{"valid":true}')
        except (ValueError, TypeError, OverflowError) as error:
            self.message(400, str(error))

    def do_PUT(self):
        if not self.local_request():
            return self.message(403, '请使用本机工作台保存')
        if urlsplit(self.path).path != '/api/diagram':
            return self.message(404, '保存地址无效')
        if self.headers.get_content_type() != 'application/json':
            return self.message(415, '需要 JSON 图稿')
        previous = self.headers.get('If-Match')
        if not previous:
            return self.message(428, '请先读取磁盘版本')
        try:
            length = int(self.headers.get('Content-Length', '0'))
            if not 0 < length <= LIMIT:
                return self.message(413, '图稿文件上限为 4 MiB')
            doc = json.loads(self.rfile.read(length))
            validate(doc)
            data = (json.dumps(doc, ensure_ascii=False, indent=2, allow_nan=False) + '\n').encode()
            if len(data) > LIMIT:
                return self.message(413, '图稿文件上限为 4 MiB')
            with LOCK:
                with tempfile.NamedTemporaryFile(dir=ROOT, prefix='.diagram-', suffix='.tmp', delete=False) as tmp:
                    scratch = Path(tmp.name)
                    try:
                        tmp.write(data)
                        tmp.flush()
                        os.fsync(tmp.fileno())
                    except OSError:
                        tmp.close()
                        scratch.unlink(missing_ok=True)
                        raise
                try:
                    if previous != revision(DOCUMENT.read_bytes()):
                        return self.message(412, '磁盘已有新的图稿版本')
                    os.replace(scratch, DOCUMENT)
                finally:
                    scratch.unlink(missing_ok=True)
            self.reply(200, b'{"saved":true}', tag=revision(data))
        except (ValueError, TypeError, OverflowError) as error:
            self.message(400, str(error))
        except OSError as error:
            self.message(500, f'保存失败：{error}')

    def log_request(self, code='-', size='-'):
        if isinstance(code, int) and code >= 400:
            super().log_request(code, size)


class LocalServer(ThreadingHTTPServer):
    allow_reuse_address = False


def serve():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--open', action='store_true', help='open the editor in your browser')
    parser.add_argument('--port', type=int, default=8765, help='first local port to try')
    args = parser.parse_args()
    for port in range(args.port, min(args.port + 10, 65536)):
        url = f'http://127.0.0.1:{port}/'
        try:
            server = LocalServer(('127.0.0.1', port), Handler)
        except OSError:
            try:
                with urlopen(url + 'api/workspace', timeout=.7) as response:
                    same = json.load(response) == {'app': 'framework-studio', 'directory': str(ROOT), 'version': WORKSPACE_VERSION}
            except (OSError, ValueError):
                same = False
            if same:
                print(f'工作台已在运行  {url}', flush=True)
                if args.open:
                    webbrowser.open(url)
                return
            continue
        with server:
            print(f'框架图工作台  {url}\n图稿  {DOCUMENT}\n按 Ctrl+C 关闭服务。', flush=True)
            if args.open:
                webbrowser.open(url)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
        return
    raise SystemExit('本机端口均被占用，请使用 --port 指定其他端口。')


if __name__ == '__main__':
    serve()
