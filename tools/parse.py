#!/usr/bin/env python3
"""Turn the Castelino Family Cookbook Google Doc (read_doc JSON) into recipes.json.

Usage: python3 parse.py <read_doc_output.json> <recipes.json>

Rules (match the doc's formatting):
  HEADING_1 paragraph            -> section (e.g. "🍛  Indian")
  bold, non-bullet, >= 14pt      -> recipe title
  bold, non-bullet, < 14pt       -> sub-heading inside a recipe ("Marinade")
  italic, non-bullet             -> note ("Makes about 10.") / "coming soon" placeholder
  bullet list item               -> ingredient
  numbered list item             -> step
"""
import json, sys, re, datetime

src, out = sys.argv[1], sys.argv[2]
raw = json.load(open(src))
doc = raw.get("content", raw)
tab = doc["tabs"][0]["documentTab"] if "tabs" in doc else doc
lists = tab.get("lists", {})
body = tab["body"]["content"]

def is_numbered(bullet):
    lid = bullet.get("listId")
    lvl = bullet.get("nestingLevel", 0)
    try:
        nl = lists[lid]["listProperties"]["nestingLevels"][lvl]
    except (KeyError, IndexError):
        return False
    return bool(nl.get("glyphType")) and nl.get("glyphType") not in ("GLYPH_TYPE_UNSPECIFIED", "NONE")

sections, sec, rec = [], None, None

def new_recipe(title):
    global rec
    rec = {"title": title, "blocks": [], "comingSoon": False}
    sec["recipes"].append(rec)

for el in body:
    p = el.get("paragraph")
    if not p:
        continue
    runs = [e["textRun"] for e in p.get("elements", []) if "textRun" in e]
    text = "".join(r["content"] for r in runs).replace("\u000b", " ").strip()
    if not text or set(text) <= set("✦ "):
        continue
    ps = p.get("paragraphStyle", {})
    ts = next((r["textStyle"] for r in runs if r["content"].strip()), {})
    size = ts.get("fontSize", {}).get("magnitude", 11)
    bold, italic = bool(ts.get("bold")), bool(ts.get("italic"))

    if ps.get("namedStyleType", "").startswith("HEADING"):
        m = re.match(r"^(\S+)\s+(.*)$", text)
        icon, name = (m.group(1), m.group(2)) if m and not m.group(1)[0].isalnum() else ("", text)
        sec = {"name": name.strip(), "icon": icon, "recipes": []}
        sections.append(sec)
        rec = None
        continue
    if sec is None:
        continue  # cover + contents page

    if p.get("bullet"):
        kind = "step" if is_numbered(p["bullet"]) else "ing"
        if rec is None:
            new_recipe(sec["name"])
        rec["blocks"].append({"t": kind, "x": text, "l": p["bullet"].get("nestingLevel", 0)})
    elif bold and size >= 14:
        new_recipe(text)
    elif bold:
        if rec is None:
            new_recipe(sec["name"])
        rec["blocks"].append({"t": "sub", "x": text})
    else:
        if rec is None:
            new_recipe(sec["name"])
        if "coming soon" in text.lower():
            rec["comingSoon"] = True
        else:
            rec["blocks"].append({"t": "note", "x": text})

data = {
    "title": doc.get("title", "Family Cookbook"),
    "updated": datetime.date.today().isoformat(),
    "sections": sections,
}
json.dump(data, open(out, "w"), ensure_ascii=False, indent=1)
print(f"{sum(len(s['recipes']) for s in sections)} recipes in {len(sections)} sections -> {out}")
