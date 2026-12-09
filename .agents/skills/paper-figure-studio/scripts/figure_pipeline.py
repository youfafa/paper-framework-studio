#!/usr/bin/env python3
"""Unified Paper Figure Studio CLI Pipeline.

Implements the complete automated production harness for top-venue academic figures:
  1. survey-corpus : Audit local target-venue PDFs -> vector/font/size metrics + contact sheet PNG.
  2. sanitize-pptx : Strip ALL Office default shadows/glows/3D/gradients (<a:effectRef idx="0"> +
                     empty <a:effectLst/>) and programmatically assert 0 residual AI/Office effects
                     plus minimum printed font size >= 7.0 pt at 182 mm / 88 mm column width.
  3. export-pptx   : Export editable .pptx -> vector .pdf via local Microsoft PowerPoint COM ->
                     400 DPI PNG via pdftocairo (with PyMuPDF fallback).
  4. crop-zones    : Zone-zoomed high-magnification visual patrol (whole_plate + magnified per-zone
                     crops + seam/corner patrol sheet) for zero-defect Critic inspection.
"""

from __future__ import annotations

import argparse
import json
import os
import pathlib
import shutil
import subprocess
import sys
import zipfile
from xml.etree import ElementTree as ET

NS = {
    "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
    "p": "http://schemas.openxmlformats.org/presentationml/2006/main",
    "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
}
A_NS = f"{{{NS['a']}}}"
P_NS = f"{{{NS['p']}}}"

BANNED_EFFECT_TAGS = (
    "outerShdw",
    "innerShdw",
    "prstShdw",
    "glow",
    "softEdge",
    "reflection",
    "effectDag",
    "scene3d",
    "sp3d",
    "gradFill",
)


# ---------------------------------------------------------------------------
# Subcommand 1: survey-corpus
# ---------------------------------------------------------------------------
def cmd_survey_corpus(args: argparse.Namespace) -> int:
    import fitz
    from PIL import Image, ImageDraw

    pdf_dir = pathlib.Path(args.pdf_dir).resolve()
    out_dir = pathlib.Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    skip = {".venv", "venv", "node_modules", ".git", "__pycache__", "workspace", "tmp"}
    pdfs = []
    for dp, dns, fns in os.walk(pdf_dir):
        dns[:] = [d for d in dns if d not in skip]
        for fn in sorted(fns):
            if fn.lower().endswith(".pdf"):
                pdfs.append(pathlib.Path(dp) / fn)
    pdfs = sorted(pdfs)[: args.limit]
    if not pdfs:
        print(f"ERROR: No PDFs found under {pdf_dir}", file=sys.stderr)
        return 1

    records = []
    tiles = []
    for p in pdfs:
        try:
            doc = fitz.open(p)
        except Exception as exc:
            records.append({"file": p.name, "error": str(exc)})
            continue
        # Pick first page (within first 8 pages) containing a 'Fig.' or 'Figure' caption
        chosen_pg = 0
        for i in range(min(len(doc), 8)):
            txt = doc[i].get_text("text")
            if "Figure 1" in txt or "Fig. 1" in txt or "Figure 2" in txt or "Fig. 2" in txt:
                chosen_pg = i
                break
        page = doc[chosen_pg]
        pr = page.rect
        clip = fitz.Rect(0, 0, pr.width, min(pr.height, pr.height * 0.56))
        drawings = [d for d in page.get_drawings() if clip.intersects(fitz.Rect(d["rect"]))]
        widths = sorted(round(d["width"], 2) for d in drawings if d.get("width") and d["width"] > 0)
        colors = set()
        for d in drawings:
            for k in ("color", "fill"):
                c = d.get(k)
                if c and len(c) == 3:
                    colors.add("#%02x%02x%02x" % tuple(int(round(v * 255)) for v in c))
        sizes = []
        fonts: dict[str, int] = {}
        for b in page.get_text("dict", clip=clip)["blocks"]:
            for l in b.get("lines", []):
                for s in l.get("spans", []):
                    if (s.get("text") or "").strip():
                        fn = s["font"].split("+")[-1]
                        fonts[fn] = fonts.get(fn, 0) + 1
                        sizes.append(round(s["size"], 1))
        pix = page.get_pixmap(dpi=150, clip=clip)
        im = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        tw, th = 600, 380
        im.thumbnail((tw - 14, th - 36), Image.Resampling.LANCZOS)
        tile = Image.new("RGB", (tw, th), (255, 255, 255))
        draw = ImageDraw.Draw(tile)
        draw.rectangle([0, 0, tw - 1, th - 1], outline=(170, 170, 170))
        draw.rectangle([0, 0, tw, 26], fill=(17, 24, 39))
        draw.text((8, 6), f"{p.stem[:38]} (p.{chosen_pg+1}) | col={len(colors)}", fill=(255, 255, 255))
        tile.paste(im, ((tw - im.width) // 2, 30 + (th - 34 - im.height) // 2))
        tiles.append(tile)
        records.append({
            "file": str(p.relative_to(pdf_dir)),
            "pages": len(doc),
            "sampled_page": chosen_pg + 1,
            "clip_mm": [round(clip.width * 25.4 / 72, 1), round(clip.height * 25.4 / 72, 1)],
            "vec_drawings": len(drawings),
            "med_stroke_pt": widths[len(widths) // 2] if widths else 0,
            "unique_vec_colors": len(colors),
            "min_font_pt": min(sizes) if sizes else 0,
            "med_font_pt": sorted(sizes)[len(sizes) // 2] if sizes else 0,
            "top_fonts": [k for k, _ in sorted(fonts.items(), key=lambda kv: -kv[1])[:3]],
        })
        doc.close()

    sheets = []
    for idx in range(0, len(tiles), 6):
        chunk = tiles[idx : idx + 6]
        cols, rows = 2, (len(chunk) + 1) // 2
        sheet = Image.new("RGB", (cols * 600, rows * 380), (242, 242, 242))
        for i, t in enumerate(chunk):
            sheet.paste(t, ((i % cols) * 600, (i // cols) * 380))
        sp = out_dir / f"corpus_sheet_{idx // 6 + 1}.png"
        sheet.save(sp)
        sheets.append(str(sp))

    out_json = out_dir / "corpus_survey.json"
    out_json.write_text(
        json.dumps({"pdf_dir": str(pdf_dir), "count": len(records), "sheets": sheets, "papers": records}, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    print(f"OK: surveyed {len(records)} PDFs -> {out_json} ({len(sheets)} contact sheet(s))")
    return 0


# ---------------------------------------------------------------------------
# Subcommand 2: sanitize-pptx (Anti-AI / Anti-Office-Default Hard Gate)
# ---------------------------------------------------------------------------
def sanitize_pptx_file(
    input_path: pathlib.Path,
    output_path: pathlib.Path,
    min_pt: float = 7.0,
    forbid_rounded: bool = False,
) -> dict:
    from pptx import Presentation
    from pptx.oxml import parse_xml
    from pptx.oxml.ns import nsdecls

    prs = Presentation(str(input_path))
    slide_w_mm = round(prs.slide_width.mm, 2)
    slide_h_mm = round(prs.slide_height.mm, 2)

    shapes_sanitized = 0
    for slide in prs.slides:
        # Walk every shape & connector element in the slide XML tree
        sp_tree = slide.shapes._spTree
        for elem in sp_tree.iter():
            tag = elem.tag.split("}")[-1]
            if tag not in ("sp", "cxnSp", "pic"):
                continue
            shapes_sanitized += 1
            # 1. Force <p:style>/<a:effectRef idx="0">
            style = elem.find(f"{P_NS}style")
            if style is not None:
                eff_ref = style.find(f"{A_NS}effectRef")
                if eff_ref is not None:
                    eff_ref.set("idx", "0")
            # 2. Clean <p:spPr>: remove shadow/glow/3D/gradient and enforce empty <a:effectLst/>
            sp_pr = elem.find(f"{P_NS}spPr")
            if sp_pr is not None:
                for child in list(sp_pr):
                    ctag = child.tag.split("}")[-1]
                    if ctag in ("effectLst", "effectDag", "scene3d", "sp3d", "gradFill"):
                        sp_pr.remove(child)
                sp_pr.append(parse_xml(f"<a:effectLst {nsdecls('a')}/>"))

    output_path.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(output_path))

    # Independent XML re-audit directly from the saved ZIP package
    violations = {
        "banned_effect_tags": [],
        "nonzero_effect_refs": [],
        "nonempty_effect_lsts": [],
        "missing_empty_effect_lst": [],
        "small_fonts": [],
        "rounded_shapes": [],
    }
    font_sizes: list[float] = []

    with zipfile.ZipFile(output_path, "r") as zf:
        slide_names = sorted(n for n in zf.namelist() if n.startswith("ppt/slides/slide") and n.endswith(".xml"))
        for sname in slide_names:
            root = ET.fromstring(zf.read(sname))
            for elem in root.iter():
                local = elem.tag.split("}")[-1]
                if local in BANNED_EFFECT_TAGS:
                    violations["banned_effect_tags"].append(f"{sname}:<{local}>")
                if local == "effectRef" and elem.attrib.get("idx", "0") != "0":
                    violations["nonzero_effect_refs"].append(f"{sname}:idx={elem.attrib.get('idx')}")
                if local == "effectLst" and len(list(elem)) > 0:
                    violations["nonempty_effect_lsts"].append(f"{sname}:children={len(list(elem))}")
                if local in ("sp", "cxnSp", "pic"):
                    sp_pr = elem.find(f"{P_NS}spPr")
                    if sp_pr is not None:
                        el = sp_pr.find(f"{A_NS}effectLst")
                        if el is None or len(list(el)) != 0:
                            violations["missing_empty_effect_lst"].append(sname)
                        if forbid_rounded:
                            prst = sp_pr.find(f"{A_NS}prstGeom")
                            if prst is not None and prst.attrib.get("prst") == "roundRect":
                                nv = elem.find(f".//{P_NS}cNvPr")
                                name = nv.attrib.get("name", "?") if nv is not None else "?"
                                violations["rounded_shapes"].append(f"{sname}:{name}")
                if local == "r":
                    t_el = elem.find(f"{A_NS}t")
                    txt = (t_el.text or "").strip() if t_el is not None else ""
                    if not txt:
                        continue
                    r_pr = elem.find(f"{A_NS}rPr")
                    sz_raw = r_pr.attrib.get("sz") if r_pr is not None else None
                    if sz_raw is not None:
                        pt = int(sz_raw) / 100.0
                        font_sizes.append(pt)
                        if pt < min_pt - 1e-6:
                            violations["small_fonts"].append({"slide": sname, "pt": pt, "text": txt[:40]})

    total_effect_issues = (
        len(violations["banned_effect_tags"])
        + len(violations["nonzero_effect_refs"])
        + len(violations["nonempty_effect_lsts"])
        + len(violations["missing_empty_effect_lst"])
    )
    passed = (
        total_effect_issues == 0
        and len(violations["small_fonts"]) == 0
        and (not forbid_rounded or len(violations["rounded_shapes"]) == 0)
    )
    return {
        "input": str(input_path),
        "output": str(output_path),
        "slide_mm": [slide_w_mm, slide_h_mm],
        "shapes_sanitized": shapes_sanitized,
        "min_font_pt_threshold": min_pt,
        "observed_min_font_pt": min(font_sizes) if font_sizes else None,
        "observed_max_font_pt": max(font_sizes) if font_sizes else None,
        "effect_violations_count": total_effect_issues,
        "small_font_violations_count": len(violations["small_fonts"]),
        "rounded_shape_violations_count": len(violations["rounded_shapes"]),
        "violations": violations,
        "passed": passed,
    }


def cmd_sanitize_pptx(args: argparse.Namespace) -> int:
    in_p = pathlib.Path(args.input).resolve()
    out_p = pathlib.Path(args.output).resolve() if args.output else in_p
    res = sanitize_pptx_file(in_p, out_p, min_pt=args.min_pt, forbid_rounded=args.forbid_rounded)
    if args.report:
        rep = pathlib.Path(args.report).resolve()
        rep.parent.mkdir(parents=True, exist_ok=True)
        rep.write_text(json.dumps(res, indent=2, ensure_ascii=False), encoding="utf-8")
    status = "PASS" if res["passed"] else "FAIL"
    print(
        f"[{status}] sanitized {res['shapes_sanitized']} shapes -> {out_p} | "
        f"slide={res['slide_mm'][0]}x{res['slide_mm'][1]}mm | "
        f"effects={res['effect_violations_count']} | "
        f"min_font={res['observed_min_font_pt']}pt (floor {args.min_pt}pt) | "
        f"rounded={res['rounded_shape_violations_count']}"
    )
    if args.assert_zero and not res["passed"]:
        print(json.dumps(res["violations"], indent=2, ensure_ascii=False), file=sys.stderr)
        return 1
    return 0


# ---------------------------------------------------------------------------
# Subcommand 3: export-pptx (Microsoft PowerPoint COM -> PDF -> 400 DPI PNG)
# ---------------------------------------------------------------------------
def cmd_export_pptx(args: argparse.Namespace) -> int:
    import fitz

    in_p = pathlib.Path(args.input).resolve()
    out_dir = pathlib.Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    pdf_path = out_dir / f"{in_p.stem}.pdf"
    png_prefix = out_dir / f"{in_p.stem}_{args.dpi}dpi"
    png_path = out_dir / f"{in_p.stem}_{args.dpi}dpi.png"

    # Step 1: Export vector PDF via local Microsoft PowerPoint COM
    pdf_backend = "powerpoint-com"
    import pythoncom
    import win32com.client

    pythoncom.CoInitialize()
    app = None
    pres = None
    try:
        app = win32com.client.DispatchEx("PowerPoint.Application")
        # Open without showing intrusive window
        pres = app.Presentations.Open(str(in_p), ReadOnly=True, Untitled=False, WithWindow=False)
        # 32 = ppSaveAsPDF
        pres.SaveAs(str(pdf_path), 32)
    finally:
        if pres is not None:
            try:
                pres.Close()
            except Exception:
                pass
        if app is not None:
            try:
                app.Quit()
            except Exception:
                pass
        pythoncom.CoUninitialize()

    if not pdf_path.exists() or pdf_path.stat().st_size == 0:
        print(f"ERROR: PowerPoint COM failed to produce {pdf_path}", file=sys.stderr)
        return 1

    # Step 2: Rasterize PDF to 400 DPI PNG via pdftocairo (fallback: PyMuPDF)
    pdftocairo = shutil.which("pdftocairo")
    if pdftocairo:
        png_backend = f"pdftocairo ({pdftocairo})"
        cmd = [pdftocairo, "-png", "-r", str(args.dpi), "-singlefile", str(pdf_path), str(png_prefix)]
        proc = subprocess.run(cmd, capture_output=True, text=True)
        if proc.returncode != 0:
            print("ERROR: pdftocairo failed:", proc.stderr, file=sys.stderr)
            return 1
    else:
        png_backend = "pymupdf-fallback"
        doc = fitz.open(pdf_path)
        doc[0].get_pixmap(dpi=args.dpi, alpha=False).save(str(png_path))
        doc.close()

    # Measure PDF page & PNG output
    from PIL import Image

    doc = fitz.open(pdf_path)
    rect = doc[0].rect
    pdf_mm = [round(rect.width * 25.4 / 72, 2), round(rect.height * 25.4 / 72, 2)]
    doc.close()
    with Image.open(png_path) as im:
        px_size = [im.width, im.height]

    receipt = {
        "pptx": str(in_p),
        "pdf": str(pdf_path),
        "png": str(png_path),
        "dpi": args.dpi,
        "pdf_mm": pdf_mm,
        "png_px": px_size,
        "pdf_backend": pdf_backend,
        "png_backend": png_backend,
    }
    rec_path = out_dir / f"{in_p.stem}_export_receipt.json"
    rec_path.write_text(json.dumps(receipt, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"OK: exported {pdf_path.name} ({pdf_mm[0]}x{pdf_mm[1]}mm) & {png_path.name} ({px_size[0]}x{px_size[1]}px @ {args.dpi} DPI) via {pdf_backend} + {png_backend}")
    return 0


# ---------------------------------------------------------------------------
# Subcommand 4: crop-zones (High-Magnification Zone Patrol Loop)
# ---------------------------------------------------------------------------
def cmd_crop_zones(args: argparse.Namespace) -> int:
    from PIL import Image, ImageChops, ImageDraw

    in_p = pathlib.Path(args.input).resolve()
    out_dir = pathlib.Path(args.out_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    im = Image.open(in_p).convert("RGB")
    # Optional content trim (remove uniform white outer page padding, keep 20px crisp pad)
    if args.auto_trim:
        bg = Image.new("RGB", im.size, (255, 255, 255))
        diff = ImageChops.difference(im, bg)
        bbox = diff.getbbox()
        if bbox:
            pad = 20
            x0 = max(0, bbox[0] - pad)
            y0 = max(0, bbox[1] - pad)
            x1 = min(im.width, bbox[2] + pad)
            y1 = min(im.height, bbox[3] + pad)
            im = im.crop((x0, y0, x1, y1))

    whole_path = out_dir / "whole_plate.png"
    im.save(whole_path)
    W, H = im.size

    if args.zones:
        zones = json.loads(pathlib.Path(args.zones).read_text(encoding="utf-8"))
    else:
        # Default overlapping 2x3 patrol grid + center seam strip + 4-corner border strip
        rows, cols = (int(v) for v in args.grid.lower().split("x"))
        zones = []
        ov = 0.04  # 4% overlap so border/gutter seams are never missed
        for r in range(rows):
            for c in range(cols):
                fx0 = max(0.0, c / cols - ov)
                fy0 = max(0.0, r / rows - ov)
                fx1 = min(1.0, (c + 1) / cols + ov)
                fy1 = min(1.0, (r + 1) / rows + ov)
                zones.append({"name": f"zone_r{r+1}_c{c+1}", "box": [round(fx0, 4), round(fy0, 4), round(fx1, 4), round(fy1, 4)]})
        zones.append({"name": "zone_center_seam", "box": [0.0, 0.34, 1.0, 0.66]})

    saved_crops = []
    preview_tiles = []
    for z in zones:
        name = z["name"]
        fx0, fy0, fx1, fy1 = z["box"]
        px0, py0 = int(round(fx0 * W)), int(round(fy0 * H))
        px1, py1 = int(round(fx1 * W)), int(round(fy1 * H))
        crop = im.crop((px0, py0, max(px0 + 1, px1), max(py0 + 1, py1)))
        if args.scale > 1.0 and max(crop.width, crop.height) < 1800:
            crop = crop.resize((int(crop.width * args.scale), int(crop.height * args.scale)), Image.Resampling.LANCZOS)
        cp = out_dir / f"{name}.png"
        crop.save(cp)
        saved_crops.append({"name": name, "box_px": [px0, py0, px1, py1], "size_px": [crop.width, crop.height], "path": str(cp)})

        # Tile for combined patrol sheet
        tw, th = 640, 420
        t_im = crop.copy()
        t_im.thumbnail((tw - 14, th - 36), Image.Resampling.LANCZOS)
        tile = Image.new("RGB", (tw, th), (255, 255, 255))
        d = ImageDraw.Draw(tile)
        d.rectangle([0, 0, tw - 1, th - 1], outline=(160, 160, 160))
        d.rectangle([0, 0, tw, 26], fill=(17, 24, 39))
        d.text((10, 6), f"{name}  [{px0},{py0}..{px1},{py1}] ({crop.width}x{crop.height}px)", fill=(255, 255, 255))
        tile.paste(t_im, ((tw - t_im.width) // 2, 30 + (th - 34 - t_im.height) // 2))
        preview_tiles.append(tile)

    # Save a combined patrol sheet for quick overview alongside individual full-res zone files
    pcols = 2
    prows = (len(preview_tiles) + 1) // 2
    sheet = Image.new("RGB", (pcols * 640, prows * 420), (242, 242, 242))
    for i, t in enumerate(preview_tiles):
        sheet.paste(t, ((i % pcols) * 640, (i // pcols) * 420))
    sheet_path = out_dir / "patrol_sheet.png"
    sheet.save(sheet_path)

    manifest = {
        "source": str(in_p),
        "whole_plate": str(whole_path),
        "whole_size_px": [W, H],
        "patrol_sheet": str(sheet_path),
        "crops": saved_crops,
    }
    mpath = out_dir / "patrol_manifest.json"
    mpath.write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding="utf-8")
    print(f"OK: generated whole_plate ({W}x{H}px) + {len(saved_crops)} zoomed zone crops + patrol_sheet -> {out_dir}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(description="Top-Venue Paper Figure Studio Production CLI")
    sub = p.add_subparsers(dest="cmd", required=True)

    s1 = sub.add_parser("survey-corpus", help="Survey local target-venue PDFs for layout/font/color harness")
    s1.add_argument("--pdf-dir", required=True)
    s1.add_argument("--out-dir", required=True)
    s1.add_argument("--limit", type=int, required=True, help="Explicit maximum number of PDFs to sample")
    s1.set_defaults(func=cmd_survey_corpus)

    s2 = sub.add_parser("sanitize-pptx", help="Strip OOXML shadow/glow/3D effects and assert print font floor")
    s2.add_argument("--input", required=True)
    s2.add_argument("--output", help="Optional output path (defaults to in-place)")
    s2.add_argument("--min-pt", type=float, default=7.0, help="Minimum allowed font size in pt (default: 7.0)")
    s2.add_argument("--forbid-rounded", action="store_true", help="Fail if any roundRect SaaS card shapes exist")
    s2.add_argument("--assert-zero", action="store_true", help="Exit 1 if any effect/font/shape violation remains")
    s2.add_argument("--report", help="Optional JSON audit report path")
    s2.set_defaults(func=cmd_sanitize_pptx)

    s3 = sub.add_parser("export-pptx", help="Export editable .pptx -> vector PDF (PowerPoint COM) -> 400 DPI PNG")
    s3.add_argument("--input", required=True)
    s3.add_argument("--out-dir", required=True)
    s3.add_argument("--dpi", type=int, default=400, help="Rasterization DPI (default: 400)")
    s3.set_defaults(func=cmd_export_pptx)

    s4 = sub.add_parser("crop-zones", help="Generate whole_plate + high-magnification per-zone patrol crops")
    s4.add_argument("--input", required=True)
    s4.add_argument("--out-dir", required=True)
    s4.add_argument("--zones", help="Optional JSON file listing [{name, box:[fx0,fy0,fx1,fy1]}]")
    s4.add_argument("--grid", default="2x3", help="Auto-grid if --zones omitted (default: 2x3)")
    s4.add_argument("--scale", type=float, default=1.5, help="Upscale factor for small crops (default: 1.5)")
    s4.add_argument("--auto-trim", action="store_true", help="Trim outer white margins before cropping")
    s4.set_defaults(func=cmd_crop_zones)

    return p


def main() -> int:
    args = build_parser().parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
