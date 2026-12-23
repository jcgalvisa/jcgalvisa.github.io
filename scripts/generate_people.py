"""Generate the supervision page from approved public records.

Unconfirmed supervision belongs outside this repository, never in this dataset.
The original historical records remain unchanged in people-legacy.json.
"""
import html,json
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
def esc(value):return html.escape(str(value))

def student_list(records):
    rows=[]
    for person in records:
        details=' '.join(([str(person['year'])+'.'] if person.get('year') else []) + [person[key] for key in ('degree','topic','detail') if person.get(key)])
        if person.get('source'):
            details_html=esc(details)+' <a href="'+esc(person['source'])+'">Record</a>'
        else: details_html=esc(details)
        rows.append('<li><strong>'+esc(person['name'])+'</strong>'+(' — '+details_html if details else '')+'</li>')
    return '<ul class="resource-list">'+''.join(rows)+'</ul>'

def update():
    data=json.loads((ROOT/'data/people.json').read_text(encoding='utf-8'))
    legacy=json.loads((ROOT/'data/people-legacy.json').read_text(encoding='utf-8'))
    history=data['historical_records']
    indexes=[p['legacy_index'] for p in history]
    if sorted(indexes)!=list(range(1,len(legacy)+1)):
        raise ValueError('Every original supervision record must be preserved exactly once in the archive.')
    for record in history:
        if not legacy[record['legacy_index']-1]['record'].startswith(str(record['year'])+':'):
            raise ValueError('Historical year does not match its source record: '+record['name'])
    body='<p class="eyebrow">People & research education</p><h1>Students & supervision</h1>'
    body+='<p class="lead">Research supervision in numerical analysis, applied mathematics and scientific computing.</p>'
    body+='<p>I coordinate the Semillero de Cálculo Científico at Universidad Nacional de Colombia, a student research group in scientific computing.</p>'
    for key,title,anchor in [('phd_students','Current PhD Students','phd-students'),('masters_students',"Current Master’s Students",'masters-students'),('undergraduate_students','Current Undergraduate Students','undergraduate-students')]:
        body+='<section class="section" id="'+anchor+'"><h2>'+title+'</h2>'+student_list(data[key])+'</section>'
    body+='<section class="section" id="former-students"><h2>Former Students</h2>'
    body+='<h3>Former PhD Students</h3>'+student_list(data['former_phd_students'])
    body+='<h3>Former Undergraduate Students</h3>'+student_list(data['former_students']+[record for record in history if record['legacy_index']==9])
    for level in ['Undergraduate',"Master's in Mathematics","Master's in Applied Mathematics"]:
        title='Earlier Undergraduate Supervision' if level=='Undergraduate' else 'Former Students — '+level
        body+='<details><summary>'+esc(title)+'</summary><ul class="resource-list">'
        for record in history:
            if record['level']!=level or record['legacy_index']==9:continue
            detail=' '+record['detail'] if record.get('detail') else ''
            body+='<li><span class="date">'+str(record['year'])+'</span> · <strong>'+esc(record['name'])+'</strong> - '+esc(record['topic']+detail)+'</li>'
        body+='</ul></details>'
    body+='<p><a href="https://sites.google.com/view/jgalvis/research/students">Original supervision archive</a></p></section>'
    body+='<section class="section" id="doctoral-research-collaborations"><h2>Doctoral Research Collaborations</h2>'+student_list(data['doctoral_research_collaborations'])+'</section>'
    body+='<section class="section" id="beyond-research"><h2>Beyond Research Initiatives</h2><p>Research-based educational initiatives that connect students with mathematical modeling and scientific simulation.</p>'
    for initiative in data['beyond_research']:
        body+='<h3>'+esc(initiative['name'])+'</h3><p>In collaboration with '+esc(' and '.join(initiative['collaborators']))+'.</p>'
    body+='</section><p><a href="mailto:jcgalvisa@unal.edu.co">Research enquiries</a></p>'
    page='---\ntitle: People\ndescription: "Students, supervision and research-based educational initiatives of Juan Galvis."\n---\n\n```{=html}\n'+body+'\n```\n'
    (ROOT/'people.qmd').write_text(page,encoding='utf-8')
    print('Generated students page; preserved '+str(len(history))+' historical records.')

if __name__=='__main__':update()
