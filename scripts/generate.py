"""Generate publication markup and BibTeX from the curated bibliography."""
import json, html, re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def run():
    source=ROOT/'data/publications.json'
    if not source.exists(): return
    data=json.loads(source.read_text(encoding='utf-8-sig'))
    if isinstance(data,dict): data=data.get('publications',[])
    entries=[]
    for i,p in enumerate(data):
        if not p.get('id'): p['id']=f'galvis{i+1}'
        p.setdefault('type','Article')
        p.setdefault('topics',[])
        if not p.get('bibtex'):
            title=re.sub(r'[{}]','',p.get('title',''))
            citation=re.sub(r'[{}]','',p.get('citation',''))
            year=str(p.get('year') or '')
            yearfield=('\n  year = {'+year+'},') if year else ''
            p['bibtex']='@misc{'+str(p['id'])+',\n  title = {'+title+'},'+yearfield+'\n  url = {'+p.get('url','')+'},\n  note = {'+citation+'}\n}'
        entries.append(p['bibtex'])
    (ROOT/'data/publications.bib').write_text('\n\n'.join(entries)+'\n',encoding='utf-8')
    (ROOT/'data/publications-display.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
    # Accessible full list is present without JavaScript; JS only filters it.
    rows=[]
    for p in sorted(data,key=lambda x:str(x.get('year') or 0),reverse=True):
        title=html.escape(p.get('title',''))
        url=html.escape(p.get('url',''),quote=True)
        heading=f'<a href="{url}">{title}</a>' if url else title
        citation=html.escape(p.get('citation',''))
        citation=re.sub(r'\b(Juan Galvis|J\. Galvis|J Galvis)\b',r'<strong>\1</strong>',citation)
        attrs=' '.join(f'data-{k}="{html.escape(str(v),quote=True)}"' for k,v in [('year',p.get('year') or ''),('topic','|'.join(p.get('topics',[]))),('type',p.get('type',''))])
        rows.append(f'<article class="pub" {attrs}><h3>{heading}</h3><p>{citation}</p><p class="muted">{html.escape(str(p.get("status","")))}</p><details><summary>BibTeX</summary><pre>{html.escape(p["bibtex"])}</pre><button type="button" class="copy-bib">Copy BibTeX</button></details></article>')
    page='''---
title: Publications
description: Publications by Juan Galvis in multiscale methods, domain decomposition and numerical analysis.
---

```{=html}
<p class="eyebrow">Research output</p><h1>Publications</h1>
<p class="lead">Numerical analysis, multiscale approximation, robust solvers and mathematical modeling.</p>
<p><a href="data/publications.bib" download>Download bibliography</a> · <a href="https://scholar.google.com/citations?hl=en&amp;user=lbfc2joAAAAJ">Google Scholar</a> · <a href="https://orcid.org/0000-0001-8904-1877">ORCID</a></p>
<div class="filters"><label>Search title or author<input id="pub-search" type="search" placeholder="e.g. Galvis, multiscale, Darcy"></label><label>Year<select id="pub-year"><option value="">All years</option></select></label><label>Topic<select id="pub-topic"><option value="">All topics</option></select></label><label>Type<select id="pub-type"><option value="">All types</option></select></label></div>
<p id="pub-count" role="status" aria-live="polite"></p>
<div id="publications">'''+''.join(rows)+'''</div><p id="pub-empty" class="empty" hidden>No publications match these filters.</p>
<p class="muted">Bibliographic records migrated from the previous academic website; source links are retained. Entries without independently verified publisher metadata retain their original citation. See the <a href="legacy.html">links archive</a> for the historical list.</p>
```
'''
    (ROOT/'publications.qmd').write_text(page,encoding='utf-8')
    from update_home import update
    update()
    from generate_people import update as update_people
    update_people()
    print(f'Generated {len(data)} publication records.')
if __name__=='__main__':run()
