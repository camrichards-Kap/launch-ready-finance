#!/usr/bin/env python3
"""Assemble index.html from src/ and data/.

    python build.py           write index.html and print its SHA-256
    python build.py --check   exit 1 if index.html is not what the sources build

index.html is the deployed file (GitHub Pages serves it as-is), so it stays committed.
Edit the sources, run this, then run the tests.

Layout of the assembled file:
    src/head.html     doctype, meta, inline fonts and all CSS (ends with </style>)
    src/body.html     page markup through </main>
    <script> "use strict";
      src/data.js       rates, states, ranks, SOURCES, checklists. PAY and BAH are
                        pulled in from data/pay.json and data/bah.json via @@path@@
      src/logic.js      state, pay/tax engine, UI binding, calculators, summary, nav, init()
      src/briefing.js   card-benefits briefing and its easter-egg entry
      src/outlook.js    pay outlook
    init();           always the last statement, emitted here so no module can follow it
    </script></body></html>
"""
import hashlib
import json
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "index.html"
SCRIPTS = ["src/data.js", "src/logic.js", "src/briefing.js", "src/outlook.js"]
INCLUDE = re.compile(r"@@(data/[\w.-]+\.json)@@")


def read(rel):
    # read_text uses universal newlines, so a CRLF checkout still builds LF output
    return (ROOT / rel).read_text(encoding="utf-8")


def compact_json(rel):
    return json.dumps(json.loads(read(rel)), separators=(",", ":"), ensure_ascii=False)


def build():
    script = "".join(read(p) for p in SCRIPTS)
    script = INCLUDE.sub(lambda m: compact_json(m.group(1)), script)
    if "@@" in script:
        raise SystemExit("build.py: unresolved @@include@@ marker in src/*.js")
    return (
        read("src/head.html")
        + read("src/body.html")
        + '<script>\n"use strict";\n'
        + script
        + "\ninit();\n\n</script>\n</body></html>\n"
    )


def main():
    html = build().encode("utf-8")
    digest = hashlib.sha256(html).hexdigest()
    if "--check" in sys.argv:
        current = OUT.read_bytes() if OUT.exists() else b""
        if current != html:
            print(f"index.html is out of date: built {digest}, "
                  f"file {hashlib.sha256(current).hexdigest()}. Run: python build.py")
            sys.exit(1)
        print(f"index.html matches sources  {digest}")
        return
    OUT.write_bytes(html)
    print(f"wrote index.html  {len(html):,} bytes  sha256 {digest}")


if __name__ == "__main__":
    main()
