"""Retain the Archivo styles used by this site without changing the source font.

Maintainer utility, not a build dependency. Install fonttools[woff]==4.69.1
in an isolated Python environment, then run this after install-fonts.mjs.
The OFL licence remains alongside the original and derived font files.
"""

from pathlib import Path
import re

from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont


root = Path(__file__).resolve().parents[2]
source = root / "public/fonts/archivo-5.woff2"
destination = root / "public/fonts/archivo-latin-site.woff2"

# Body text uses normal width; headings use 118%. CSS declares weights 300–800.
# Preserve the complete original glyph set, including punctuation and accents.
font = instantiateVariableFont(
    TTFont(source, recalcTimestamp=False), {"wdth": (100, 118), "wght": (300, 800)}, inplace=False
)
font.flavor = "woff2"
font.save(destination)

css_path = root / "src/app/brand-fonts.css"
css = css_path.read_text()
css = re.sub(
    r"@font-face \{[^{}]*src: url\(/fonts/archivo-(?:5|latin-site)\.woff2\)[^{}]*\}",
    # Font matching groups Unicode subsets by identical descriptors. Keep the
    # original shared width descriptor; the site requests only 100% and 118%.
    lambda match: match[0].replace("/fonts/archivo-5.woff2", "/fonts/archivo-latin-site.woff2"),
    css,
)
note = "/* Latin normal face reduced to the site's styles by tools/design/optimize-fonts.py. */"
if note not in css:
    lines = css.splitlines()
    lines.insert(1, note)
    css = "\n".join(lines) + "\n"
css_path.write_text(css)
print(f"{destination.name}: {source.stat().st_size} → {destination.stat().st_size} bytes")
