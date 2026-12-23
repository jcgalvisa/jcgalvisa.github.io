"""List DOI candidates for manual review; never modifies the bibliography.

Usage: python scripts/review_publications.py path/to/candidate-records.json
Candidates use the same schema as data/publications.json. Export them from an
authorized public source, verify publisher metadata, then merge approved items.
"""
import json,sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
known=json.loads((ROOT/'data/publications.json').read_text(encoding='utf-8-sig'))
def identity(p):
    return (p.get('doi') or p.get('title','')).strip().lower().removeprefix('https://doi.org/')
if len(sys.argv)!=2:
    print(__doc__)
    raise SystemExit(0)
seen={identity(p) for p in known}
for p in json.loads(Path(sys.argv[1]).read_text(encoding='utf-8-sig')):
    if identity(p) not in seen:
        print(json.dumps({'title':p.get('title'),'doi':p.get('doi'),'year':p.get('year'),'source':p.get('source'),'review':'Check authorship, publication status, date and publisher metadata before adding.'},ensure_ascii=False))
