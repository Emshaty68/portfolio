"""Build src/theme/fonts/emshaty-mono-latin-400.woff2 from Monaspace Neon.

Monaspace is licensed under the SIL OFL 1.1 with the Reserved Font Name
"Monaspace": a modified (subset) copy may not use that name, so this one is
renamed "Emshaty Mono". The copyright and licence notices are kept in the font
and next to it (src/theme/fonts/emshaty-mono-OFL.txt).

Why subset: the full Latin file is 44 KB; Basic Latin plus the punctuation the
site uses is about half that, which keeps the added fonts inside the 70 KB
budget (plan §10). Texture healing (calt) and ligatures are kept.

Run from the repository root (needs `pip install fonttools brotli`):
    python3 scripts/fonts/subset-mono.py
"""
from fontTools import subset
from fontTools.ttLib import TTFont

SOURCE = "node_modules/@fontsource/monaspace-neon/files/monaspace-neon-latin-400-normal.woff2"
TARGET = "src/theme/fonts/emshaty-mono-latin-400.woff2"
FAMILY = "Emshaty Mono"
UNICODES = (
    list(range(0x20, 0x7F))  # Basic Latin
    + [0xA0, 0xA9, 0xB7, 0xD7, 0xE9]  # nbsp © · × é: the Latin-1 the site uses
    + list(range(0x2010, 0x2028))  # dashes, quotes, bullet, ellipsis
    + [0x2190, 0x2191, 0x2192, 0x2193, 0x2197]  # arrows used in links
)

options = subset.Options()
options.flavor = "woff2"
options.layout_features = ["*"]  # keep calt (texture healing), liga, kern
options.name_IDs = ["*"]
options.notdef_outline = True

font = TTFont(SOURCE)
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=UNICODES)
subsetter.subset(font)

names = font["name"]
for record in list(names.names):
    if record.nameID in (1, 16):
        names.setName(FAMILY, record.nameID, record.platformID, record.platEncID, record.langID)
    elif record.nameID == 4:
        names.setName(f"{FAMILY} Regular", 4, record.platformID, record.platEncID, record.langID)
    elif record.nameID == 6:
        names.setName("EmshatyMono-Regular", 6, record.platformID, record.platEncID, record.langID)
    elif record.nameID == 3:
        names.setName("EmshatyMono-Regular;subset of Monaspace Neon", 3, record.platformID, record.platEncID, record.langID)
    elif record.nameID == 5:
        names.setName(f"{record.toUnicode()}; subset and renamed from Monaspace Neon", 5, record.platformID, record.platEncID, record.langID)
font.save(TARGET)

check = TTFont(TARGET)
assert "Monaspace" not in check["name"].getDebugName(1), "the reserved name must not remain"
print(f"{TARGET}: {len(open(TARGET, 'rb').read())} bytes, family {check['name'].getDebugName(1)!r}")
