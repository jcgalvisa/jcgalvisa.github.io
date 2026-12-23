"""Check rendered internal links, assets and duplicate IDs without dependencies."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys
import argparse

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parents[1] / '_site')
ROOT = parser.parse_args().root.resolve()


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.ids, self.errors = [], set(), []
    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if "id" in values:
            if values["id"] in self.ids:
                self.errors.append("duplicate ID: " + values["id"])
            self.ids.add(values["id"])
        for attr in ("href", "src"):
            if attr in values:
                self.links.append(values[attr])
        if tag == "img" and "alt" not in values:
            self.errors.append("image missing alt text")


pages, errors, checked = {}, [], 0
for file in ROOT.rglob("*.html"):
    # HTML resources may be include fragments, not navigable website pages.
    if any(part in {"assets", "site_libs", "_site", ".quarto", ".git"} for part in file.relative_to(ROOT).parts):
        continue
    page = Page()
    page.feed(file.read_text(encoding="utf-8"))
    pages[file.resolve()] = page
    errors.extend(f"{file.name}: {error}" for error in page.errors)
for file, page in pages.items():
    for link in page.links:
        url = urlsplit(link)
        if url.scheme or url.netloc:
            continue
        target = (ROOT / unquote(url.path).lstrip("/") if url.path.startswith("/") else file.parent / unquote(url.path)).resolve() if url.path else file
        if target.is_dir():
            target /= "index.html"
        checked += 1
        if not target.is_relative_to(ROOT.resolve()):
            errors.append(f"{file.name}: link escapes site: {link}")
        elif not target.exists():
            errors.append(f"{file.name}: missing target: {link}")
        elif url.fragment and target in pages and unquote(url.fragment) not in pages[target].ids:
            errors.append(f"{file.name}: missing anchor: {link}")
if not pages:
    errors.append("No HTML pages found; build the site first")
print(f"Checked {len(pages)} pages and {checked} local references.")
for error in errors:
    print("ERROR:", error)
sys.exit(bool(errors))
