"""Generate the searchable presentation catalogue from curated records."""
import json,html
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def build():
 data=json.loads((ROOT/'data/presentations.json').read_text(encoding='utf-8'));e=html.escape;rows=[]
 assert len({x['id'] for x in data})==len(data)
 for x in data:
  attrs=' '.join('data-'+k+'="'+e(str(v),quote=True)+'"' for k,v in [('year',x['year']),('topic','|'.join(x['topics'])),('type',x['type'])])
  links=' · '.join('<a href="'+e(a['url'],quote=True)+'">'+e(a['label'])+'</a>' for a in x.get('links',[]))
  rows.append('<article class="pub presentation" '+attrs+'><p class="date">'+e(x.get('status',''))+(' · ' if x.get('status') else '')+e(x['date']+' · '+x['type'])+'</p><h3>'+e(x['title'])+'</h3>'+('<p>'+e(x['details'])+'</p>' if x['details'] else '')+('<p>'+links+'</p>' if links else '')+'</article>')
 body='<p class="eyebrow">Academic presentations</p><h1>All presentations</h1><p class="lead">Plenary lectures, invited talks, conference contributions, seminars and minicourses.</p><p><a href="talks.html">Selected talks &amp; events</a></p><div class="filters"><label>Search title, event or location<input id="talk-search" type="search" placeholder="e.g. multiscale, MAPI, Bogotá"></label>'
 for key,title in [('year','Year'),('topic','Topic'),('type','Type')]:body+='<label>'+title+'<select id="talk-'+key+'"><option value="">All '+('years' if key=='year' else 'topics' if key=='topic' else 'types')+'</option></select></label>'
 body+='<button type="button" id="talk-reset" class="button">Clear filters</button></div><p id="talk-count" role="status" aria-live="polite"></p><div id="presentations">'+''.join(rows)+'</div><p id="talk-empty" class="empty" hidden>No presentations match these filters.</p><script src="assets/js/presentations.js" defer></script>'
 (ROOT/'presentations.qmd').write_text('---\ntitle: Presentations\ndescription: Complete searchable catalogue of academic presentations by Juan Galvis.\n---\n\n```{=html}\n'+body+'\n```\n',encoding='utf-8')
 print('Generated',len(data),'presentation records.')
if __name__=='__main__':build()
