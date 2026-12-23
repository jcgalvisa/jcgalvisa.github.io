"""Refresh the selected publication block from the curated bibliography."""
import html,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def update():
    data=json.loads((ROOT/'data/publications.json').read_text(encoding='utf-8-sig'))
    selected=[p for p in data if p.get('id','').startswith('verified-')][:3]
    if not selected:
        selected=[p for p in data if p.get('year') in (2025,2026)][:3]
    body='<section class="section"><div class="section-top"><h2>Selected recent publications</h2><a href="publications.html">All publications →</a></div>'
    for p in selected:
        body+='<article class="pub"><p class="date">'+str(p.get('year',''))+'</p><h3><a href="'+html.escape(p.get('url',''),quote=True)+'">'+html.escape(p['title'])+'</a></h3><p>'+html.escape(p.get('citation',''))+'</p></article>'
    body+='</section>'
    path=ROOT/'index.qmd'
    text=path.read_text(encoding='utf-8')
    start='<!-- selected-publications:start -->'
    end='<!-- selected-publications:end -->'
    replacement=start+'\n'+body+'\n'+end
    if start in text:text=re.sub(re.escape(start)+'.*?'+re.escape(end),lambda _:replacement,text,flags=re.S)
    else:text=text.replace('<section class="section two-col">',replacement+'\n<section class="section two-col">')
    path.write_text(text,encoding='utf-8')
if __name__=='__main__':update()
