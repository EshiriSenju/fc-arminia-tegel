"""Builds the fonts for the generated PDFs and their width table.

Only needed when a document font is replaced:
    python scripts/build-document-fonts.py <folder with the original font files>

Originals (all free licences, see public/fonts/documents):
    SourceSans3.ttf, SourceSans3-Italic.ttf        Google Fonts, SIL OFL 1.1
    BarlowCondensed-SemiBold.ttf, -Bold.ttf        Google Fonts, SIL OFL 1.1

The football symbol is drawn by this script.

The subsets carry their own names because the OFL reserves "Source" for the original files.
All text fonts get ascent 0.8 and descent 0.2, so HTML preview and PDF share one baseline.
"""
import json
import math
import os
import sys

from fontTools import subset
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

SRC = sys.argv[1]
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
OUT = os.path.join(ROOT, "public", "fonts", "documents")
os.makedirs(OUT, exist_ok=True)

LATIN = list(range(0x20, 0x7F)) + list(range(0xA0, 0x250)) + list(range(0x1E00, 0x1F00))
WIDE = LATIN + list(range(0x370, 0x400)) + list(range(0x400, 0x530))
PUNCT = list(range(0x2010, 0x2028)) + [0x202F, 0x2030, 0x2032, 0x2033, 0x2039, 0x203A, 0x2044, 0x20AC, 0x2116, 0x2122, 0x2190, 0x2192, 0x2212, 0x2713, 0x25CB]

FONTS = [
    ("ClubText-Regular", "SourceSans3.ttf", 400, WIDE + PUNCT),
    ("ClubText-Bold", "SourceSans3.ttf", 600, WIDE + PUNCT),
    ("ClubText-Italic", "SourceSans3-Italic.ttf", 400, WIDE + PUNCT),
    ("ClubDisplay-Regular", "BarlowCondensed-SemiBold.ttf", None, LATIN + PUNCT),
    ("ClubDisplay-Bold", "BarlowCondensed-Bold.ttf", None, LATIN + PUNCT),
]


def widths(font):
    upem, cmap, hmtx = font["head"].unitsPerEm, font.getBestCmap(), font["hmtx"]
    return {cp: round(hmtx[g][0] * 1000 / upem) for cp, g in cmap.items() if cp <= 0xFFFF}


def pack(table):
    """[[first code point, w, w, ...], ...] for each unbroken run"""
    runs = []
    for cp in sorted(table):
        if runs and cp == runs[-1][0] + len(runs[-1]) - 1:
            runs[-1].append(table[cp])
        else:
            runs.append([cp, table[cp]])
    return runs



def football_font(path):
    """One-glyph font with U+26BD: ring, centre pentagon, seams and panels at the rim."""
    cx, cy, outer, inner = 480, 330, 420, 372

    def at(radius, degrees, dx=0.0):
        a = math.radians(degrees)
        return (round(cx + radius * math.cos(a) - dx * math.sin(a)), round(cy + radius * math.sin(a) + dx * math.cos(a)))

    def circle(pen, radius, clockwise):
        steps = range(0, 360, 45)
        order = [-s for s in steps] if clockwise else list(steps)
        turn = -22.5 if clockwise else 22.5
        pen.moveTo(at(radius, order[0]))
        for s in order:
            pen.qCurveTo(at(radius / math.cos(math.radians(22.5)), s + turn), at(radius, s + 2 * turn))
        pen.closePath()

    def polygon(pen, points):
        pen.moveTo(points[0])
        for p in points[1:]:
            pen.lineTo(p)
        pen.closePath()

    pen = TTGlyphPen(None)
    circle(pen, outer, True)
    circle(pen, inner, False)
    spokes = [90 - 72 * i for i in range(5)]
    polygon(pen, [at(150, a) for a in spokes])
    for a in spokes:
        polygon(pen, [at(130, a, 17), at(290, a, 17), at(290, a, -17), at(130, a, -17)])
        polygon(pen, [at(255, a), at(388, a + 24), at(405, a), at(388, a - 24)])

    empty = TTGlyphPen(None).glyph()
    builder = FontBuilder(1000, isTTF=True)
    builder.setupGlyphOrder([".notdef", "space", "football"])
    builder.setupCharacterMap({0x20: "space", 0x26BD: "football"})
    builder.setupGlyf({".notdef": empty, "space": empty, "football": pen.glyph()})
    glyf = builder.font["glyf"]
    builder.setupHorizontalMetrics({".notdef": (500, 0), "space": (250, 0), "football": (960, glyf["football"].xMin)})
    builder.setupHorizontalHeader(ascent=800, descent=-200)
    builder.setupNameTable({"familyName": "ClubSymbols", "styleName": "Regular", "psName": "ClubSymbols-Regular"})
    builder.setupOS2(sTypoAscender=800, sTypoDescender=-200, sTypoLineGap=0, usWinAscent=800, usWinDescent=200, sCapHeight=700)
    builder.setupPost()
    builder.save(path)


metrics = {}
for name, file, weight, chars in FONTS:
    font = TTFont(os.path.join(SRC, file))
    if weight:
        font = instantiateVariableFont(font, {"wght": weight})
    options = subset.Options()
    options.layout_features = []
    options.hinting = False
    options.name_IDs = [0, 1, 2, 3, 4, 6, 13, 14]
    options.legacy_cmap = False
    options.notdef_outline = True
    options.drop_tables += ["GSUB", "GPOS", "GDEF", "STAT", "MATH", "FFTM"]
    sub = subset.Subsetter(options)
    sub.populate(unicodes=chars)
    sub.subset(font)
    # jsPDF reads the (3,1) format 4 table
    font["cmap"].tables = [t for t in font["cmap"].tables if t.format == 4 and t.platformID == 3]
    family, style = name.split("-")
    for record in font["name"].names:
        value = {1: family, 2: style, 3: name, 4: f"{family} {style}", 6: name}.get(record.nameID)
        if value:
            record.string = value
    upem = font["head"].unitsPerEm
    font["hhea"].ascent, font["hhea"].descent, font["hhea"].lineGap = round(0.8 * upem), -round(0.2 * upem), 0
    font["OS/2"].sTypoAscender, font["OS/2"].sTypoDescender, font["OS/2"].sTypoLineGap = round(0.8 * upem), -round(0.2 * upem), 0
    font["OS/2"].usWinAscent, font["OS/2"].usWinDescent = round(0.8 * upem), round(0.2 * upem)
    font.save(os.path.join(OUT, name + ".ttf"))
    metrics[name] = pack(widths(font))
    print(name, os.path.getsize(os.path.join(OUT, name + ".ttf")), len(widths(font)), "cap", getattr(font["OS/2"], "sCapHeight", 0) / upem)

symbols = os.path.join(OUT, "ClubSymbols-Regular.ttf")
football_font(symbols)
metrics["ClubSymbols-Regular"] = pack(widths(TTFont(symbols)))

brush = TTFont(os.path.join(ROOT, "public", "fonts", "AlexBrush-Regular.ttf"))
metrics["AlexBrush-Regular"] = pack(widths(brush))
print("AlexBrush asc/desc", brush["hhea"].ascent / brush["head"].unitsPerEm, brush["hhea"].descent / brush["head"].unitsPerEm)

with open(os.path.join(ROOT, "lib", "documents", "theme", "fontMetrics.ts"), "w", encoding="utf-8", newline="\n") as f:
    f.write("/* Generated by scripts/build-document-fonts.py. Do not edit by hand. */\n\n")
    f.write("/** Advance widths in 1/1000 em. Each run: [first code point, width, width, ...] */\n")
    f.write("export const FONT_WIDTH_RUNS: Record<string, number[][]> = {\n")
    for name, runs in metrics.items():
        f.write(f"  {json.dumps(name)}: {json.dumps(runs, separators=(',', ':'))},\n")
    f.write("};\n")
