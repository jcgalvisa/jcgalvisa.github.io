"""Refresh the selected publication block from the curated bibliography."""
import html,json,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def update():
    data=json.loads((ROOT/'data/publications.json').read_text(encoding='utf-8-sig'))
    selected_ids=json.loads((ROOT/'data/selected-publications.json').read_text(encoding='utf-8'))
    records={p['id']:p for p in data}
    if len(selected_ids)!=len(set(selected_ids)):
        raise ValueError('Selected publications contain duplicate IDs.')
    selected=[records[key] for key in selected_ids]
    for p in selected:
        if not set(p.get('topics',[])) & {'Multiscale methods','Domain decomposition'}:
            raise ValueError('Homepage selections must concern multiscale methods or domain decomposition: '+p['id'])
    body='<section class="section"><div class="section-top"><h2>Selected recent publications</h2><a href="publications.html">All publications →</a></div>'
    for p in selected:
        note='<p class="muted">'+html.escape(p['note'])+'</p>' if p.get('note') else ''
        body+='<article class="pub"><p class="date">'+str(p.get('year',''))+'</p><h3><a href="'+html.escape(p.get('url',''),quote=True)+'">'+html.escape(p['title'])+'</a></h3><p>'+html.escape(p.get('citation',''))+'</p>'+note+'</article>'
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
