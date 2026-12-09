#!/usr/bin/env python3
"""Modular Native Editable PPTX Academic Figure Template (182 mm Double-Column).

Demonstrates every mandatory rule of the Paper Figure Studio Universal Harness:
  - Exact 182 mm physical print width (IEEE / ACM double-column)
  - Modular zone-by-zone builders: draw_outer_plate / draw_zone_a / draw_zone_b / draw_zone_c / draw_connectors
  - Sharp traditional academic right-angle rectangles (ZERO bubbly rounded cards)
  - Strict 5-tier descending border-weight pyramid:
    L1 1.6pt > L2 1.05/1.0pt > L2.5 0.85pt (independent white modules in mist zone) > L3 0.75pt > L4 0.5pt
  - Pure monochrome black/gray/white base + surgical semantic Red (#C83232) & Green (#1E7E55)
  - Times New Roman >= 7.0 pt across every single run (H1 10.5-11.5pt > H2 9.0pt > H3 8.0pt > H4 7.0pt)
  - Large crisp open V-chevron connectors (<a:tailEnd type="arrow" w="med" len="med"/>)
  - Automatic OOXML anti-AI sanitization & hard assertion (0 shadows/glows/3D, min_pt >= 7.0, 0 roundRect)
"""

from __future__ import annotations

import argparse
import pathlib
import sys

from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_CONNECTOR, MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml import parse_xml
from pptx.oxml.ns import nsdecls
from pptx.util import Mm, Pt

# Import sibling sanitizer for automatic end-of-build OOXML assertion
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from figure_pipeline import sanitize_pptx_file  # noqa: E402

# Strict Print-Grade Monochrome + Semantic Red/Green Palette
BLACK = RGBColor(0x00, 0x00, 0x00)
INK = RGBColor(0x11, 0x18, 0x27)
CHARCOAL = RGBColor(0x37, 0x41, 0x51)
MUTED = RGBColor(0x6B, 0x72, 0x80)
HAIRLINE = RGBColor(0xD1, 0xD5, 0xDB)
MIST = RGBColor(0xF8, 0xF9, 0xFA)
LIGHT_GRAY = RGBColor(0xF3, 0xF4, 0xF6)
WHITE = RGBColor(0xFF, 0xFF, 0xFF)
GREEN = RGBColor(0x1E, 0x7E, 0x55)
GREEN_TINT = RGBColor(0xF2, 0xFB, 0xF6)
RED = RGBColor(0xC8, 0x32, 0x32)
RED_TINT = RGBColor(0xFE, 0xF2, 0xF2)

FONT_SERIF = "Times New Roman"
FONT_MONO = "Consolas"


def add_rect(
    slide,
    x_mm: float,
    y_mm: float,
    w_mm: float,
    h_mm: float,
    *,
    fill: RGBColor | None = WHITE,
    stroke: RGBColor | None = INK,
    stroke_pt: float = 1.0,
    dashed: bool = False,
):
    """Add a sharp right-angle academic rectangle (no Office shadows, no rounded SaaS corners)."""
    shp = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Mm(x_mm), Mm(y_mm), Mm(w_mm), Mm(h_mm))
    shp.shadow.inherit = False
    if fill is None:
        shp.fill.background()
    else:
        shp.fill.solid()
        shp.fill.fore_color.rgb = fill
    if stroke is None:
        shp.line.fill.background()
    else:
        shp.line.color.rgb = stroke
        shp.line.width = Pt(stroke_pt)
        if dashed:
            ln = shp.line._get_or_add_ln()
            ln.append(parse_xml(f'<a:prstDash {nsdecls("a")} val="dash"/>'))
    return shp


def add_textbox(
    slide,
    x_mm: float,
    y_mm: float,
    w_mm: float,
    h_mm: float,
    text: str,
    *,
    size_pt: float = 8.0,
    bold: bool = False,
    italic: bool = False,
    color: RGBColor = INK,
    font: str = FONT_SERIF,
    align=PP_ALIGN.CENTER,
    valign=MSO_ANCHOR.MIDDLE,
):
    assert size_pt >= 7.0, f"Font size {size_pt}pt violates >= 7.0pt print floor!"
    tb = slide.shapes.add_textbox(Mm(x_mm), Mm(y_mm), Mm(w_mm), Mm(h_mm))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Mm(0.6)
    tf.margin_right = Mm(0.6)
    tf.margin_top = Mm(0.3)
    tf.margin_bottom = Mm(0.3)
    p = tf.paragraphs[0]
    p.alignment = align
    run = p.add_run()
    run.text = text
    run.font.name = font
    run.font.size = Pt(size_pt)
    run.font.bold = bold
    run.font.italic = italic
    run.font.color.rgb = color
    return tb


def add_v_arrow(
    slide,
    x1_mm: float,
    y1_mm: float,
    x2_mm: float,
    y2_mm: float,
    *,
    color: RGBColor = INK,
    width_pt: float = 1.15,
    dashed: bool = False,
):
    """Crisp straight connector ending in a generous Open V-Chevron arrowhead."""
    conn = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Mm(x1_mm), Mm(y1_mm), Mm(x2_mm), Mm(y2_mm))
    conn.shadow.inherit = False
    conn.line.color.rgb = color
    conn.line.width = Pt(width_pt)
    ln = conn.line._get_or_add_ln()
    if dashed:
        ln.append(parse_xml(f'<a:prstDash {nsdecls("a")} val="dash"/>'))
    ln.append(parse_xml(f'<a:tailEnd {nsdecls("a")} type="arrow" w="med" len="med"/>'))
    return conn


def add_rule(slide, x1_mm: float, y_mm: float, x2_mm: float, *, color: RGBColor = INK, width_pt: float = 0.65, dashed: bool = False):
    conn = slide.shapes.add_connector(MSO_CONNECTOR.STRAIGHT, Mm(x1_mm), Mm(y_mm), Mm(x2_mm), Mm(y_mm))
    conn.shadow.inherit = False
    conn.line.color.rgb = color
    conn.line.width = Pt(width_pt)
    if dashed:
        conn.line._get_or_add_ln().append(parse_xml(f'<a:prstDash {nsdecls("a")} val="dash"/>'))
    return conn


# ---------------------------------------------------------------------------
# Modular Zone Builders (NEVER monolithic — each zone is an independent block)
# ---------------------------------------------------------------------------
def draw_outer_plate(slide) -> None:
    """L1 unbroken pure-black 1.6pt outer frame + interior bold-italic H1 headers."""
    add_rect(slide, 2.0, 2.0, 178.0, 86.0, fill=WHITE, stroke=BLACK, stroke_pt=1.6)
    # Interior H1 headers (NEVER cutting the outer frame!)
    add_textbox(slide, 5.5, 3.8, 46.0, 5.5, "Closed-Loop Control", size_pt=10.5, bold=True, italic=True, color=BLACK, align=PP_ALIGN.LEFT)
    add_rule(slide, 5.5, 9.6, 51.5, color=INK, width_pt=0.65)

    add_textbox(slide, 58.0, 3.8, 70.0, 5.5, "Stage I: Offline Preparation", size_pt=10.5, bold=True, italic=True, color=BLACK, align=PP_ALIGN.LEFT)
    add_textbox(slide, 146.0, 4.2, 30.5, 5.0, "Steps 1 -> 3", size_pt=7.5, italic=True, color=MUTED, align=PP_ALIGN.RIGHT)
    add_rule(slide, 58.0, 9.6, 176.5, color=INK, width_pt=0.65)

    add_textbox(slide, 58.0, 48.2, 76.0, 5.5, "Stage II: Generation & Verification", size_pt=10.5, bold=True, italic=True, color=BLACK, align=PP_ALIGN.LEFT)
    add_textbox(slide, 146.0, 48.6, 30.5, 5.0, "Steps 4 -> 6", size_pt=7.5, italic=True, color=MUTED, align=PP_ALIGN.RIGHT)
    add_rule(slide, 58.0, 54.0, 146.0, color=INK, width_pt=0.65)
    add_rule(slide, 163.0, 54.0, 176.5, color=INK, width_pt=0.65)


def draw_zone_a_governance(slide) -> None:
    """Col 1 (x: 5.5..51.5, w=46mm): Dashed MIST governance zone enclosing TWO distinct solid WHITE boxes (1. & 6.)."""
    # L2 Macro Dashed Mist Control Zone (1.05pt)
    add_rect(slide, 5.5, 11.2, 46.0, 73.6, fill=MIST, stroke=CHARCOAL, stroke_pt=1.05, dashed=True)

    # L2.5 Independent White Module 1 (y: 12.6..34.8, 0.85pt solid)
    add_rect(slide, 6.9, 12.6, 43.2, 22.2, fill=WHITE, stroke=INK, stroke_pt=0.85)
    add_textbox(slide, 7.5, 13.0, 42.0, 4.4, "1. Specification & Plan", size_pt=9.0, bold=True, color=INK)
    add_rule(slide, 8.8, 17.5, 48.2, color=HAIRLINE, width_pt=0.5)
    add_rect(slide, 8.8, 19.0, 17.2, 14.0, fill=LIGHT_GRAY, stroke=CHARCOAL, stroke_pt=0.75)
    add_textbox(slide, 8.8, 19.6, 17.2, 5.8, "Reference", size_pt=7.8, bold=True, color=INK)
    add_textbox(slide, 8.8, 25.6, 17.2, 6.4, "(Input, Test)", size_pt=7.0, italic=True, color=MUTED)
    add_v_arrow(slide, 26.4, 26.0, 30.2, 26.0, color=INK, width_pt=0.9)
    add_rect(slide, 30.6, 19.0, 17.6, 14.0, fill=WHITE, stroke=INK, stroke_pt=0.75)
    add_textbox(slide, 30.6, 19.4, 17.6, 5.2, "Typed Schema", size_pt=7.8, bold=True, color=INK)
    add_textbox(slide, 30.6, 24.8, 17.6, 7.6, "Base Spec\nGuard Rule", size_pt=7.0, color=CHARCOAL)

    # Open Mist Waist Corridor (y: 34.8..53.2): Feedback Router (<= K rounds)
    add_textbox(slide, 7.2, 40.4, 28.4, 4.5, "Feedback Router", size_pt=7.8, bold=True, color=CHARCOAL, align=PP_ALIGN.RIGHT)
    add_textbox(slide, 7.2, 44.8, 28.4, 4.2, "<= K rounds", size_pt=7.2, bold=True, color=RED, align=PP_ALIGN.RIGHT)
    dia = slide.shapes.add_shape(MSO_SHAPE.DIAMOND, Mm(37.2), Mm(41.5), Mm(5.6), Mm(5.6))
    dia.fill.solid()
    dia.fill.fore_color.rgb = WHITE
    dia.line.color.rgb = INK
    dia.line.width = Pt(1.0)

    # L2.5 Independent White Module 6 (y: 53.2..83.4, 0.85pt solid)
    add_rect(slide, 6.9, 53.2, 43.2, 30.2, fill=WHITE, stroke=INK, stroke_pt=0.85)
    add_textbox(slide, 7.5, 53.8, 42.0, 4.4, "6. Sequential Gate & Freeze", size_pt=9.0, bold=True, color=INK)
    add_rule(slide, 8.8, 58.4, 48.2, color=HAIRLINE, width_pt=0.5)
    add_textbox(slide, 7.8, 59.0, 41.4, 4.2, "Pilot-k -> Confirm-m", size_pt=7.6, bold=True, color=INK)
    add_textbox(slide, 7.8, 63.0, 41.4, 3.8, "PASS  |  HOLD  |  STOP", size_pt=7.0, color=CHARCOAL)
    add_v_arrow(slide, 28.5, 67.1, 28.5, 71.2, color=GREEN, width_pt=1.0)
    add_textbox(slide, 30.0, 67.2, 14.0, 4.0, "Admit", size_pt=7.2, bold=True, color=GREEN, align=PP_ALIGN.LEFT)
    # L3 Emerald terminal sub-card
    add_rect(slide, 8.8, 71.8, 39.4, 10.2, fill=GREEN_TINT, stroke=GREEN, stroke_pt=0.75)
    add_textbox(slide, 9.2, 72.3, 38.6, 4.5, "release.json · SHA-256", size_pt=7.2, bold=True, color=INK, font=FONT_MONO)
    add_textbox(slide, 9.2, 77.0, 38.6, 4.3, "Immutable Snapshot", size_pt=7.0, italic=True, color=GREEN)


def draw_zone_b_stage1(slide) -> None:
    """Col 2 (x: 58..134, w=76mm) + Col 3 (x: 140..176.5, w=36.5mm), exact 2:1 grid."""
    # 2. Streaming Filter & Index (L2 dashed engine)
    add_rect(slide, 58.0, 11.2, 76.0, 27.6, fill=MIST, stroke=CHARCOAL, stroke_pt=1.0, dashed=True)
    add_textbox(slide, 59.0, 12.2, 74.0, 4.8, "2. Streaming Filter & Index", size_pt=9.0, bold=True, color=INK)
    add_rule(slide, 61.0, 17.2, 131.0, color=HAIRLINE, width_pt=0.5)
    # 3-stage L3 boxes inside engine
    stages = [
        (61.0, "Corpus N", "exact dedup", WHITE),
        (85.0, "Parser", "typed AST", LIGHT_GRAY),
        (109.0, "M = 30", "early-stop", RGBColor(0xE5, 0xE7, 0xEB)),
    ]
    for sx, top_t, bot_t, fill_c in stages:
        add_rect(slide, sx, 19.2, 22.0, 11.8, fill=fill_c, stroke=INK, stroke_pt=0.75)
        add_textbox(slide, sx, 19.8, 22.0, 5.4, top_t, size_pt=8.2, bold=True, color=INK)
        add_textbox(slide, sx, 25.2, 22.0, 4.8, bot_t, size_pt=7.0, italic=True, color=MUTED)
    add_textbox(slide, 61.0, 32.4, 70.0, 5.0, "N_hat = N * (M - 1) / (R_stop - 1)", size_pt=7.6, italic=True, bold=True, color=INK)

    # 3. Candidate Pool (L2 solid anchor)
    add_rect(slide, 140.0, 11.2, 36.5, 27.6, fill=WHITE, stroke=INK, stroke_pt=1.0)
    add_textbox(slide, 141.0, 12.2, 34.5, 4.8, "3. Candidate Pool", size_pt=9.0, bold=True, color=INK)
    add_rule(slide, 142.5, 17.2, 174.0, color=HAIRLINE, width_pt=0.5)
    add_rect(slide, 145.5, 19.4, 25.5, 9.6, fill=LIGHT_GRAY, stroke=INK, stroke_pt=0.75)
    add_textbox(slide, 145.5, 21.4, 25.5, 5.5, "C1 ... C30", size_pt=8.0, bold=True, color=INK)
    add_rect(slide, 149.0, 30.6, 18.5, 5.6, fill=INK, stroke=None)
    add_textbox(slide, 149.0, 30.8, 18.5, 5.2, "M = 30", size_pt=7.5, bold=True, color=WHITE)


def draw_zone_c_stage2(slide) -> None:
    """Col 2 (x: 58..134, exact 0.0mm rail lock) + Col 3 (x: 140..176.5, exact 0.0mm rail lock)."""
    # 5. Execute-First Verification (L2 dashed engine)
    add_rect(slide, 58.0, 55.6, 76.0, 29.2, fill=MIST, stroke=CHARCOAL, stroke_pt=1.0, dashed=True)
    add_textbox(slide, 59.0, 56.6, 74.0, 4.8, "5. Execute-First Verification", size_pt=9.0, bold=True, color=INK)
    add_rule(slide, 61.0, 61.6, 131.0, color=HAIRLINE, width_pt=0.5)
    # Left: Batch Review
    add_rect(slide, 61.0, 63.8, 22.0, 18.6, fill=GREEN_TINT, stroke=GREEN, stroke_pt=0.75)
    add_textbox(slide, 61.0, 65.2, 22.0, 5.5, "Batch Review", size_pt=8.0, bold=True, color=INK)
    add_textbox(slide, 61.0, 71.2, 22.0, 4.8, "1-Call Batch", size_pt=7.2, bold=True, color=GREEN)
    add_textbox(slide, 61.0, 76.4, 22.0, 4.8, "Verified Set", size_pt=7.0, italic=True, color=GREEN)
    # Right: Isolated Sandbox + Policy
    add_rect(slide, 88.0, 63.8, 43.0, 18.6, fill=WHITE, stroke=INK, stroke_pt=0.75)
    add_textbox(slide, 88.5, 64.8, 42.0, 5.0, "Isolated Sandbox · Guardrails", size_pt=8.0, bold=True, color=INK)
    add_rect(slide, 90.0, 70.6, 17.5, 9.8, fill=RED_TINT, stroke=RED, stroke_pt=0.5)
    add_textbox(slide, 90.0, 71.0, 17.5, 9.0, "X Net\nX FFI", size_pt=7.0, bold=True, color=RED)
    add_rect(slide, 109.5, 70.6, 19.5, 9.8, fill=LIGHT_GRAY, stroke=CHARCOAL, stroke_pt=0.5)
    add_textbox(slide, 109.5, 71.0, 19.5, 9.0, "A: Safe/Pass\nB: Hit/Pass", size_pt=7.0, color=INK)
    add_v_arrow(slide, 87.6, 73.0, 83.4, 73.0, color=GREEN, width_pt=1.0)

    # 4. Paired Synthesis (L2 solid)
    add_rect(slide, 140.0, 55.6, 36.5, 29.2, fill=WHITE, stroke=CHARCOAL, stroke_pt=1.0)
    add_textbox(slide, 141.0, 56.6, 34.5, 4.8, "4. Paired Synthesis", size_pt=9.0, bold=True, color=INK)
    add_rule(slide, 142.5, 61.6, 174.0, color=HAIRLINE, width_pt=0.5)
    add_textbox(slide, 142.0, 62.6, 32.5, 4.8, "Base -> Safe -> Fault", size_pt=7.8, bold=True, color=INK)
    add_rect(slide, 142.0, 67.8, 32.5, 10.2, fill=RED_TINT, stroke=RED, stroke_pt=0.75, dashed=True)
    add_textbox(slide, 142.4, 68.2, 31.7, 9.4, "+ assert(guard != 0);\n- // check omitted", size_pt=7.0, color=INK, font=FONT_MONO, align=PP_ALIGN.LEFT)
    add_textbox(slide, 140.5, 79.0, 35.5, 4.6, "constrained diff · trace", size_pt=7.0, italic=True, color=MUTED, font=FONT_SERIF)


def draw_connectors(slide) -> None:
    """Inter-zone Open V-Chevron connectors + Path A / Path B closed-loop wiring."""
    # Stage I L -> R across uniform 6.5mm / 6.0mm alleys
    add_v_arrow(slide, 51.8, 25.0, 57.6, 25.0, color=INK, width_pt=1.2)
    add_v_arrow(slide, 134.3, 25.0, 139.6, 25.0, color=INK, width_pt=1.2)
    # Pool -> Synthesis vertical drop (M = 30)
    add_v_arrow(slide, 158.2, 38.9, 158.2, 55.2, color=INK, width_pt=1.2)
    add_textbox(slide, 159.5, 42.0, 16.0, 4.5, "M = 30", size_pt=7.4, bold=True, color=INK, align=PP_ALIGN.LEFT)
    # Stage II R -> L
    add_v_arrow(slide, 139.7, 70.2, 134.4, 70.2, color=INK, width_pt=1.2)
    add_v_arrow(slide, 57.7, 70.2, 51.9, 70.2, color=INK, width_pt=1.2)
    # Control Zone open mist waist vertical feedback arrows (Not admitted & Path A)
    add_v_arrow(slide, 40.0, 53.1, 40.0, 47.4, color=RED, width_pt=1.05, dashed=True)
    add_textbox(slide, 15.0, 48.0, 23.5, 4.2, "Not admitted", size_pt=7.0, bold=True, italic=True, color=RED, align=PP_ALIGN.RIGHT)
    add_v_arrow(slide, 40.0, 41.2, 40.0, 35.0, color=RED, width_pt=1.05, dashed=True)
    add_textbox(slide, 9.0, 35.8, 29.5, 4.2, "Path A: Tighten Spec", size_pt=7.0, bold=True, italic=True, color=RED, align=PP_ALIGN.RIGHT)
    # Path B green highway (Reuse Pool, Skip Stage I)
    add_rule(slide, 42.9, 44.3, 150.0, color=GREEN, width_pt=1.1)
    add_v_arrow(slide, 150.0, 44.3, 150.0, 55.2, color=GREEN, width_pt=1.1)
    add_rect(slide, 73.0, 41.6, 46.0, 5.4, fill=WHITE, stroke=GREEN, stroke_pt=0.75)
    add_textbox(slide, 73.0, 41.8, 46.0, 5.0, "Path B: Reuse Pool (Skip Stage I)", size_pt=7.0, bold=True, color=GREEN)


def build_sample_pptx(out_path: pathlib.Path) -> dict:
    prs = Presentation()
    prs.slide_width = Mm(182.0)
    prs.slide_height = Mm(90.0)
    slide = prs.slides.add_slide(prs.slide_layouts[6])  # Blank layout
    # Pure white slide background
    bg_fill = slide.background.fill
    bg_fill.solid()
    bg_fill.fore_color.rgb = WHITE

    # Strict modular construction order (zone by zone!)
    draw_outer_plate(slide)
    draw_zone_a_governance(slide)
    draw_zone_b_stage1(slide)
    draw_zone_c_stage2(slide)
    draw_connectors(slide)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    prs.save(str(out_path))
    return sanitize_pptx_file(out_path, out_path, min_pt=7.0, forbid_rounded=True)


def main() -> int:
    ap = argparse.ArgumentParser(description="Generate & sanitize sample 182mm native editable academic PPTX")
    ap.add_argument("--output", required=True, help="Output .pptx path")
    args = ap.parse_args()
    res = build_sample_pptx(pathlib.Path(args.output).resolve())
    if not res["passed"]:
        print("FAIL:", res["violations"], file=sys.stderr)
        return 1
    print(
        f"OK: built & sanitized {res['output']} ({res['slide_mm'][0]}x{res['slide_mm'][1]}mm) | "
        f"shapes={res['shapes_sanitized']} | effects=0 | min_font={res['observed_min_font_pt']}pt | rounded=0"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
