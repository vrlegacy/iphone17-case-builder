"""Assemble the single-file case builder: template + generator + fonts + phone outline + phone model."""
import json, pathlib, sys
here = pathlib.Path(__file__).parent
t = (here / "template.html").read_text()
phone = (here / "phone_block.js").read_text().replace(
    "let phone = null, outline = null;", 'let phone = null;\n  const outline = JSON.parse($("outline").textContent);')
outline = json.dumps(json.loads((here / "phone_outline.json").read_text()), separators=(",", ":"))
gen = (here / "generator.js").read_text()
assert "</script" not in gen
out = (t.replace("%%GENERATOR%%", gen).replace("%%FONTS%%", (here / "fonts.json").read_text())
       .replace("%%OUTLINE%%", outline).replace("%%PHONE%%", phone))
dest = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else here.parent / "index.html")
dest.write_text(out)
print(dest, len(out))
