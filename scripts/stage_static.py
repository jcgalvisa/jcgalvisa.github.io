"""Stage locally rendered Quarto HTML at the repository root for GitHub Pages.

Keep editable QMD sources. GitHub serves the committed HTML directly from main.
Run only after a successful `quarto render` and `python scripts/check.py`.
"""
from pathlib import Path
import shutil
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'_site'
index=OUT/'index.html'
if not index.exists() or 'name="generator" content="quarto-' not in index.read_text(encoding='utf-8'):
    raise SystemExit('Run quarto render first; the Python fallback preview cannot be published with this script.')
for entry in OUT.iterdir():
    if entry.name in {'assets','data'}:
        # Already present as tracked source resources at the same public path.
        continue
    if entry.is_dir():
        if entry.name not in {'site_libs','dd30-proceedings'}:
            raise SystemExit(f'Unexpected output folder: {entry.name}; review before staging.')
        shutil.copytree(entry,ROOT/entry.name,dirs_exist_ok=True)
    elif entry.suffix in {'.html','.json','.xml','.txt'} or entry.name=='.nojekyll':
        shutil.copy2(entry,ROOT/entry.name)
    else:
        raise SystemExit(f'Unexpected output file: {entry.name}; review before staging.')
(ROOT/'.nojekyll').touch()
print('Quarto HTML staged at the repository root. Commit and push to publish through main / root.')
