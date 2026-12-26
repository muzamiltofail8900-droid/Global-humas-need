#!/usr/bin/env python3
"""Build the WORLDHUB Edge Function from canonical repository files."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
target = ROOT / "supabase/functions/worldhub-web/index.ts"
source = target.read_text(encoding="utf-8")
start_marker = "// BEGIN GENERATED WORLDHUB CONTENT"
end_marker = "// END GENERATED WORLDHUB CONTENT"
start = source.find(start_marker)
end = source.find(end_marker)
if start < 0 or end < start:
    raise SystemExit("Generated-content markers are missing from the Edge Function template.")

pages = {
    "/": "index.html",
    "/index.html": "index.html",
    "/operations.html": "operations.html",
    "/workhub.html": "workhub.html",
    "/enterprise.html": "enterprise.html",
    "/health.html": "health.html",
    "/support.html": "support.html",
    "/privacy.html": "privacy.html",
    "/partners.html": "partners.html",
    "/integrations.html": "integrations.html",
}
page_content = {route: (ROOT / filename).read_text(encoding="utf-8") for route, filename in pages.items()}
asset_types = {
    "manifest.webmanifest": ("application/manifest+json; charset=utf-8", "public, max-age=3600"),
    "icon.svg": ("image/svg+xml; charset=utf-8", "public, max-age=86400"),
    "sw.js": ("application/javascript; charset=utf-8", "no-cache"),
    "sitemap.xml": ("application/xml; charset=utf-8", "public, max-age=3600"),
    "robots.txt": ("text/plain; charset=utf-8", "public, max-age=3600"),
}
assets = {
    "/" + filename: {
        "body": (ROOT / filename).read_text(encoding="utf-8"),
        "type": content_type,
        "cache": cache_control,
    }
    for filename, (content_type, cache_control) in asset_types.items()
}
generated = (
    start_marker + "\n"
    + "const PAGE_CONTENT: Record<string, string> = " + json.dumps(page_content, ensure_ascii=False) + ";\n"
    + "const ASSETS: Record<string, { body: string; type: string; cache: string }> = " + json.dumps(assets, ensure_ascii=False) + ";\n"
    + end_marker
)
source = source[:start] + generated + source[end + len(end_marker):]
target.write_text(source, encoding="utf-8")
print(f"Built WORLDHUB Edge Function: {len(page_content)} pages and {len(assets)} assets.")
