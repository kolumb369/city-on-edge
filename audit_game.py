import json, os, re, sys

base = os.path.expanduser("~/city-on-edge")
errs = []
html = open(os.path.join(base, "index.html"), encoding="utf-8").read()
refs = sorted(set(re.findall(r'\./([a-zA-Z0-9_./-]+\.(?:js|css))', html)))
for ref in refs:
    fp = os.path.join(base, ref)
    if not os.path.exists(fp):
        errs.append("MISSING FILE: " + ref)
    elif ref.endswith(".js"):
        txt = open(fp, encoding="utf-8").read()
        if txt.count("{") != txt.count("}") or txt.count("(") != txt.count(")"):
            errs.append("UNBALANCED BRACKETS: " + ref)

ev = json.load(open(os.path.join(base, "events.json"), encoding="utf-8"))
seen = set()
for fac, items in ev.items():
    for i, it in enumerate(items):
        for req in ("q", "yes", "no"):
            if req not in it:
                errs.append(f"BAD CARD {fac}[{i}] missing {req}")
        for side in ("yes", "no"):
            if side in it and ("t" not in it[side] or "e" not in it[side]):
                errs.append(f"BAD SIDE {fac}[{i}].{side}")
        q = it.get("q", "")
        if q in seen:
            errs.append(f"DUPLICATE CARD: {q[:45]}")
        seen.add(q)

rank_txt = open(os.path.join(base, "rank63.js"), encoding="utf-8").read()
if "Math.min(st.m, b.need)" in rank_txt:
    errs.append("OLD DAY-ONLY BADGE PROGRESS STILL PRESENT")

print(f"CHECKED: {len(refs)} assets, {len(seen)} unique cards")
if errs:
    print("ERRORS:\n- " + "\n- ".join(errs))
    sys.exit(1)
print("AUDIT PASSED: 0 errors")
