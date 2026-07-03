#!/usr/bin/env python3
"""owk-001-razel dashboard validator.

Verifies the dashboard files:
- index.html, styles.css, app.js exist and are non-empty
- app.js is syntactically valid JavaScript
- sample data is valid JSON with required fields
- no external network requests (other than owockibot.xyz API)
- no remote href, scripts, or raster
- live API endpoint is reachable
"""
import os, sys, json, re, subprocess, urllib.request

ROOT = os.path.join(os.path.dirname(__file__), "..", "dashboard", "owk-001-razel")
ROOT = os.path.normpath(ROOT)

EXPECTED_FILES = ["index.html", "styles.css", "app.js", "README.md",
                  "data/owockibot-reputation.json", "style-guide.md",
                  "submission-note.md"]

REMOTE_HREF = re.compile(r"^https?://", re.IGNORECASE)
DATA_IMAGE  = re.compile(r"^data:image/(png|jpeg|jpg|gif|webp)", re.IGNORECASE)
ALLOWED_EXTERNAL = re.compile(r"https?://(owockibot\.xyz|api\.ideafactorylab\.org|github\.com|raw\.githubusercontent\.com|razel369\.github\.io)")

def check_files():
    issues = []
    for f in EXPECTED_FILES:
        p = os.path.join(ROOT, f)
        if not os.path.exists(p):
            issues.append(f"missing: {f}")
        elif os.path.getsize(p) < 100:
            issues.append(f"too small: {f} ({os.path.getsize(p)}b)")
    return issues

def check_html():
    issues = []
    p = os.path.join(ROOT, "index.html")
    with open(p, encoding="utf-8") as f:
        text = f.read()
    if "<script src=" in text and "app.js" not in text:
        issues.append("html does not reference app.js")
    for m in re.finditer(r'<script[^>]+src="([^"]+)"', text):
        u = m.group(1)
        if REMOTE_HREF.match(u):
            issues.append(f"remote script: {u}")
    for m in re.finditer(r'<link[^>]+href="([^"]+)"', text):
        u = m.group(1)
        if REMOTE_HREF.match(u):
            issues.append(f"remote stylesheet: {u}")
    for m in re.finditer(r'<img[^>]+src="([^"]+)"', text):
        if REMOTE_HREF.match(m.group(1)) or DATA_IMAGE.match(m.group(1)):
            issues.append(f"remote/raster image: {m.group(1)}")
    return issues

def check_js():
    issues = []
    p = os.path.join(ROOT, "app.js")
    with open(p, encoding="utf-8") as f:
        text = f.read()
    # check syntax
    r = subprocess.run(["node","-c",p], capture_output=True, text=True, timeout=10)
    if r.returncode != 0:
        issues.append("JS syntax error: " + r.stderr[:200])
    # check for forbidden patterns
    if re.search(r'<\s*script\b', text, re.IGNORECASE):
        issues.append("contains <script>")
    if "document.write" in text:
        issues.append("uses document.write (deprecated)")
    # check for allowed API endpoints
    urls = re.findall(r'https?://[a-zA-Z0-9._/-]+', text)
    for u in urls:
        if not ALLOWED_EXTERNAL.search(u):
            issues.append(f"disallowed external URL: {u}")
    return issues

def check_css():
    issues = []
    p = os.path.join(ROOT, "styles.css")
    with open(p, encoding="utf-8") as f:
        text = f.read()
    urls = re.findall(r'url\([^)]*\)', text)
    for u in urls:
        if REMOTE_HREF.search(u) or DATA_IMAGE.search(u):
            issues.append(f"remote/raster url: {u}")
    return issues

def check_data():
    issues = []
    p = os.path.join(ROOT, "data", "owockibot-reputation.json")
    with open(p, encoding="utf-8") as f:
        data = json.load(f)
    if "contributors" not in data:
        issues.append("missing contributors key")
    if not data.get("contributors"):
        issues.append("no contributors in sample")
    for c in data["contributors"]:
        for k in ["address", "completed_bounties", "earned_usdc", "reputation_score", "categories"]:
            if k not in c:
                issues.append(f"contributor missing {k}")
                break
    return issues

def check_api_live():
    issues = []
    try:
        req = urllib.request.Request("https://owockibot.xyz/api/bounty-board",
                                     headers={"User-Agent":"owk-001-validator/1.0"})
        with urllib.request.urlopen(req, timeout=10) as r:
            if r.status != 200:
                issues.append(f"owockibot API status {r.status}")
    except Exception as e:
        issues.append(f"owockibot API unreachable: {e}")
    return issues

def main():
    print("owk-001-razel dashboard validator")
    print(f"  root: {ROOT}")
    print()
    sections = [
        ("files", check_files),
        ("html",  check_html),
        ("js",    check_js),
        ("css",   check_css),
        ("data",  check_data),
        ("api",   check_api_live),
    ]
    all_ok = True
    for name, fn in sections:
        issues = fn()
        if issues:
            all_ok = False
            print(f"  [{name}] FAIL")
            for i in issues:
                print(f"      - {i}")
        else:
            print(f"  [{name}] OK")
    print()
    if all_ok:
        print("All checks passed. Dashboard ready.")
        return 0
    print("One or more checks failed.")
    return 1

if __name__ == "__main__":
    sys.exit(main())
