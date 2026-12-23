"""Dependency-free local preview for this website's Quarto source.

Production is rendered by Quarto. This deliberately small renderer supports
our raw HTML sections and basic Markdown so previewing requires only Python.
"""
from pathlib import Path
import argparse
import functools
import html
import http.server
import json
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"
BASE = "https://jcgalvisa.github.io"
NAV = [("index", "Home"), ("research", "Research"), ("publications", "Publications"),
       ("people", "People"), ("teaching", "Teaching"), ("talks", "Talks & Events"),
       ("software", "Software"), ("cv", "CV")]


def inline(text):
    # Preserve authored HTML; QMD sources are trusted project files.
    text = re.sub(r"!\[([^\]]*)\]\(([^)]+)\)", r'<img src="\2" alt="\1" loading="lazy">', text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r'<a href="\2">\1</a>', text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    return text


def markdown(text):
    parts, paragraph, listing = [], [], False
    def flush():
        if paragraph:
            parts.append("<p>" + inline(" ".join(paragraph)) + "</p>")
            paragraph.clear()
    for line in text.splitlines():
        line = line.strip()
        if not line:
            flush()
            if listing:
                parts.append("</ul>")
                listing = False
        elif line.startswith("#"):
            flush()
            level = len(line) - len(line.lstrip("#"))
            parts.append(f"<h{level}>" + inline(line[level:].strip()) + f"</h{level}>")
        elif re.match(r"^[-*] ", line):
            flush()
            if not listing:
                parts.append("<ul>")
                listing = True
            parts.append("<li>" + inline(line[2:]) + "</li>")
        elif line.startswith("<"):
            flush()
            parts.append(line)
        else:
            paragraph.append(line)
    flush()
    if listing:
        parts.append("</ul>")
    return "\n".join(parts)


def source(path):
    text = path.read_text(encoding="utf-8-sig")
    meta = {}
    if text.startswith("---"):
        _, front, text = text.split("---", 2)
        for key, val in re.findall(r"^([\w-]+):\s*(.+)$", front, re.M):
            meta[key] = val.strip().strip("\"'")
    sections = re.split(r"(```\{=html\}\s*\n.*?\n```)", text, flags=re.S)
    body = []
    for section in sections:
        if section.startswith("```{=html}"):
            body.append(re.sub(r"^```\{=html\}\s*\n|\n```$", "", section))
        else:
            body.append(markdown(section))
    return meta, "\n".join(body)


def document(slug, meta, body):
    title = meta.get("title", slug.replace("-", " ").title())
    description = meta.get("description", "Juan Galvis — numerical analysis, multiscale methods and domain decomposition at Universidad Nacional de Colombia.")
    canonical = BASE + ("/" if slug == "index" else f"/{slug}.html")
    nav = "".join(f'<a href="{key}.html"' + (' aria-current="page"' if key == slug else '') + f'>{label}</a>' for key, label in NAV)
    person = {"@context": "https://schema.org", "@type": "Person", "name": "Juan Carlos Galvis Arrieta", "alternateName": "Juan Galvis", "url": BASE + "/", "jobTitle": "Professor of Mathematics", "affiliation": {"@type": "CollegeOrUniversity", "name": "Universidad Nacional de Colombia"}}
    return f'''<!doctype html>
<html lang="{'es' if slug == 'teaching' else 'en'}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} | Juan Galvis</title>
<meta name="description" content="{html.escape(description, quote=True)}">
<link rel="canonical" href="{canonical}">
<meta property="og:title" content="{html.escape(title, quote=True)} | Juan Galvis">
<meta property="og:description" content="{html.escape(description, quote=True)}">
<meta property="og:type" content="website"><meta property="og:url" content="{canonical}">
<link rel="stylesheet" href="assets/css/site.css">
<script type="application/ld+json">{json.dumps(person, ensure_ascii=False)}</script>
<script src="assets/js/site.js" defer></script>
</head><body>
<a class="skip-link" href="#main">Skip to content</a>
<header class="site-header"><div class="nav-wrap"><a class="brand" href="index.html">Juan Galvis</a>
<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">Menu</button>
<nav id="site-nav" class="site-nav" aria-label="Main navigation">{nav}</nav></div></header>
<main id="main">{body}</main>
<footer class="site-footer"><p>Juan Carlos Galvis Arrieta · Universidad Nacional de Colombia · Bogotá</p>
<p><a href="mailto:jcgalvisa@unal.edu.co">jcgalvisa@unal.edu.co</a> · <a href="legacy.html">Links &amp; resources</a> · <a href="https://sites.google.com/view/jgalvis/videos/fem">FEM videos</a></p></footer>
</body></html>'''


def build():
    if (ROOT / "scripts" / "generate.py").exists():
        subprocess.run([sys.executable, str(ROOT / "scripts" / "generate.py")], cwd=ROOT, check=True)
    OUT.mkdir(exist_ok=True)
    pages = sorted(ROOT.glob("*.qmd"))
    for path in pages:
        meta, body = source(path)
        (OUT / (path.stem + ".html")).write_text(document(path.stem, meta, body), encoding="utf-8")
    for folder in ("assets", "data"):
        if (ROOT / folder).is_dir():
            shutil.copytree(ROOT / folder, OUT / folder, dirs_exist_ok=True)
    sitemap = ET.Element("urlset", xmlns="http://www.sitemaps.org/schemas/sitemap/0.9")
    for path in pages:
        node = ET.SubElement(sitemap, "url")
        ET.SubElement(node, "loc").text = BASE + ("/" if path.stem == "index" else f"/{path.stem}.html")
    ET.ElementTree(sitemap).write(OUT / "sitemap.xml", encoding="utf-8", xml_declaration=True)
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {BASE}/sitemap.xml\n", encoding="utf-8")
    (OUT / ".nojekyll").touch()
    print(f"Built {len(pages)} pages in {OUT}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--serve", action="store_true")
    parser.add_argument("--build", action="store_true", help="Build only (default)")
    parser.add_argument("--port", type=int, default=8000)
    args = parser.parse_args()
    build()
    if args.serve:
        handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(OUT))
        server = http.server.ThreadingHTTPServer(("127.0.0.1", args.port), handler)
        print(f"Preview: http://127.0.0.1:{args.port}", flush=True)
        server.serve_forever()
