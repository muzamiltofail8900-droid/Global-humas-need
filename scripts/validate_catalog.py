#!/usr/bin/env python3
"""Validate WORLDHUB's curated global service directory."""
from __future__ import annotations
import ast
import re
import sys
from urllib.parse import urlsplit
from pathlib import Path

source = Path("index.html").read_text(encoding="utf-8")
match = re.search(r"const apps=\\[([\\s\\S]*?)\\n \\];", source)
if not match:
    raise SystemExit("FAIL: could not locate the Global Services Hub catalogue.")
try:
    rows = ast.literal_eval("[" + match.group(1) + "]")
except (SyntaxError, ValueError) as error:
    raise SystemExit(f"FAIL: catalogue data is not a valid literal array: {error}")

errors = []
seen = set()
categories = set()
for index, row in enumerate(rows, start=1):
    if not isinstance(row, list) or len(row) != 6:
        errors.append(f"row {index}: expected six fields")
        continue
    category, subcategory, name, description, url, icon = row
    if not all(isinstance(value, str) and value.strip() for value in row):
        errors.append(f"row {index}: empty or non-text field")
        continue
    categories.add(category.strip())
    key = (category.strip().casefold(), name.strip().casefold())
    if key in seen:
        errors.append(f"row {index}: duplicate service name in category: {category} / {name}")
    seen.add(key)
    parsed = urlsplit(url.strip())
    if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
        errors.append(f"row {index}: provider URL must be secure HTTPS: {name} ({url})")

if len(rows) < 200:
    errors.append(f"catalogue has only {len(rows)} services (minimum 200)")
if len(categories) < 35:
    errors.append(f"catalogue covers only {len(categories)} categories (minimum 35)")
if errors:
    print("\\n".join("FAIL: " + error for error in errors))
    sys.exit(1)
print(f"PASS: {len(rows)} services across {len(categories)} categories; fields complete, HTTPS links, no category duplicates.")
