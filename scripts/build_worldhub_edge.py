#!/usr/bin/env python3
"""Build the WORLDHUB Edge Function from canonical repository files."""
from pathlib import Path
import json
ROOT = Path(__file__).resolve().parents[1]
target = ROOT / "supabase/functions/worldhub-web/index.ts"
source = target.read_text(encoding="utf-8")
assets = {"page":"index.html", "manifest":"manifest.webmanifest", "icon":"icon.svg", "serviceWorker":"sw.js"}
for name, filename in assets.items():
    marker = f"const {name} = "
    start = source.find(marker)
    if start < 0:
        raise SystemExit(f"Missing embedded asset constant: {name}")
    end = source.find("\\nconst ", start + len(marker))
    if end < 0:
        end = source.find("\\nDeno.serve(", start + len(marker))
    if end < 0:
        raise SystemExit(f"Could not locate end of embedded asset: {name}")
    value = (ROOT / filename).read_text(encoding="utf-8")
    source = source[:start] + marker + json.dumps(value, ensure_ascii=False) + ";" + source[end:]
target.write_text(source, encoding="utf-8")
print("Built WORLDHUB function from current website files.")
