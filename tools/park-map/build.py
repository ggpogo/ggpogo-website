"""Builds the park map from template.html.

  python tools/park-map/build.py            -> deliverables/park-map-block.html (WordPress Custom HTML block)
  python tools/park-map/build.py --page OUT -> also a standalone page at OUT (for previews)

Embeds data/park-pois.json and data/next-event.json as the fallback copies the
map uses when GitHub can't be reached. CSS is scoped under #ggm for WordPress.
"""
import json, re, sys, pathlib

root = pathlib.Path(__file__).resolve().parents[2]
tpl = (root / "tools/park-map/template.html").read_text(encoding="utf-8")

def embed(path):
    s = json.dumps(json.loads((root / path).read_text(encoding="utf-8")), separators=(",", ":"), ensure_ascii=False)
    # WordPress sanitizer rules: no raw & or @, and nothing that can close the script tag
    return s.replace("&", "\\u0026").replace("<", "\\u003c").replace("@", "\\u0040")

page = tpl.replace("__DATA__", embed("data/park-pois.json")).replace("__EVDATA__", embed("data/next-event.json"))

def to_block(t):
    head, body = t.split("<body>", 1)
    body = body.rsplit("</body>", 1)[0]
    css = re.findall(r"<style>(.*?)</style>", head, re.S)[0] + "".join(re.findall(r"<style>(.*?)</style>", body, re.S))
    body = re.sub(r"<style>.*?</style>\n?", "", body, flags=re.S)
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    css = re.sub(r"light-dark\(([^,]+),[^)]+\)", r"\1", css)
    css = css.replace(":root{color-scheme:light dark;", ":root{")
    css = re.sub(r":root\[data-theme=light\]\{[^}]*\}:root\[data-theme=dark\]\{[^}]*\}", "", css)

    def pre(sel):
        out = []
        for s in sel.split(","):
            s = s.strip()
            if not s:
                continue
            if s.startswith(".maplibregl") or s in ("from", "to") or re.match(r"^\d+%$", s):
                out.append(s)
            elif s in (":root", "body"):
                out.append("#ggm")
            else:
                out.append("#ggm " + s)
        return ",".join(out)

    res, buf, stack = [], "", []
    for ch in css:
        if ch == "{":
            sel = buf.strip(); buf = ""
            if sel.startswith("@"):
                res.append(sel + "{"); stack.append("kf" if sel.startswith("@keyframes") else "at")
            else:
                res.append((sel if "kf" in stack else pre(sel)) + "{"); stack.append("rule")
        elif ch == "}":
            res.append(buf.strip() + "}"); buf = ""; stack.pop()
        else:
            buf += ch
    css = "".join(res)
    css = css.replace("#ggm .app{display:grid;grid-template-columns:minmax(0,1fr) 360px;height:100vh;height:100dvh}",
                      "#ggm .app{display:grid;grid-template-columns:minmax(0,1fr) 360px;height:min(82vh,820px);border-radius:16px;overflow:hidden;border:2px solid #E8DEC0}")
    assert "min(82vh" in css
    css = css.replace("#ggm{margin:0;background", "#ggm{background")
    css += ("#ggm button,#ggm input{margin:0;text-transform:none;letter-spacing:normal;line-height:1.3;font-family:Fredoka,system-ui,sans-serif}"
            "#ggm h1,#ggm h2{font-family:Fredoka,system-ui,sans-serif;color:var(--ink);letter-spacing:normal;text-transform:none}#ggm p{margin-bottom:0}")
    ver = re.search(r"GGPoGo Park Map v([\d.]+)", t).group(1)
    return (f"<!-- GGPoGo Park Map v{ver} · WordPress Custom HTML block for ggpogo.com/map/ · built from tools/park-map/template.html -->\n"
            '<link href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&amp;family=Caveat:wght@700&amp;display=swap" rel="stylesheet">\n'
            '<link href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css" rel="stylesheet">\n'
            "<style>\n" + css.replace("}", "}\n") + "</style>\n<div id=\"ggm\">\n" + body.strip() + "\n</div>\n")

block = to_block(page)
js = re.search(r"<script>\n\{(.*)</script>", block, re.S).group(1)
assert "&&" not in block, "raw && breaks the WordPress sanitizer"
assert "@" not in js, "raw @ in JS breaks the WordPress sanitizer"
assert "confirm(" not in js
(root / "deliverables/park-map-block.html").write_text(block, encoding="utf-8")
print("wrote deliverables/park-map-block.html", len(block))
if "--page" in sys.argv:
    out = pathlib.Path(sys.argv[sys.argv.index("--page") + 1])
    out.write_text(page, encoding="utf-8")
    print("wrote", out, len(page))
