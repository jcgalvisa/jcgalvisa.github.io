"""Build the unlisted proceedings landing page from a single content file."""
import html,json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def esc(s): return html.escape(str(s),quote=True)
def build():
    c=json.loads((ROOT/'data/dd30-proceedings.json').read_text(encoding='utf-8'))
    rows=''.join('<tr><th scope="row">'+esc(d['milestone'])+'</th><td>'+esc(d['date'])+'</td></tr>' for d in c['dates'])
    gallery=''.join('<figure><img src="'+esc(p['src'])+'" alt="'+esc(p['alt'])+'" width="1800" height="1012" loading="lazy" decoding="async"><figcaption>'+esc(p['caption'])+'</figcaption></figure>' for p in c['gallery'])
    future=''
    for section in c['future_sections']:
        if not section['enabled']: continue
        if not section['paragraphs'] and not section['links']: raise ValueError('Enabled sections must have content: '+section['title'])
        future+='<section class="section"><h2>'+esc(section['title'])+'</h2>'+''.join('<p>'+esc(p)+'</p>' for p in section['paragraphs'])+''.join('<p><a href="'+esc(link['url'])+'">'+esc(link['label'])+'</a></p>' for link in section['links'])+'</section>'
    contact=c['contact']; b=c['banner']
    page='''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><meta name="description" content="Preliminary information for contributors to the DD30 conference proceedings."><title>DD30 Proceedings</title><link rel="stylesheet" href="../assets/css/site.css"><link rel="stylesheet" href="style.css"></head><body><a class="skip-link" href="#main">Skip to main content</a><header class="proceedings-masthead"><span class="conference-mark">DD<span>30</span></span><span>Conference proceedings · Bogotá 2026</span></header><main id="main"><header class="proceedings-heading"><p class="eyebrow">'''+esc(c['conference'])+'''</p><h1>'''+esc(c['title'])+'''</h1><p class="proceedings-subtitle">'''+esc(c['subtitle'])+'''</p><p class="status">'''+esc(c['status'])+'''</p></header><figure class="proceedings-banner"><img src="'''+esc(b['src'])+'" alt="'+esc(b['alt'])+'''" width="1800" height="1012" fetchpriority="high"><figcaption>DD30 · Bogotá, Colombia. Conference photographs supplied by Juan Galvis.</figcaption></figure><div class="proceedings-body"><section class="introduction" aria-label="About the proceedings">'''+''.join('<p>'+esc(p)+'</p>' for p in c['intro'])+'''</section><aside class="notice"><span class="eyebrow">For contributors</span><p>Author information and submission details will be announced here soon.</p></aside></div><section class="section" id="important-dates"><p class="eyebrow">Planning ahead</p><h2>Important Dates</h2><p class="muted">All milestones are preliminary. Dates will be announced when available.</p><table><caption class="visually-hidden">Preliminary proceedings milestones</caption><thead><tr><th scope="col">Milestone</th><th scope="col">Date</th></tr></thead><tbody>'''+rows+'''</tbody></table></section>'''+future+'''<section class="section" aria-labelledby="gallery-title"><h2 id="gallery-title">From DD30 in Bogotá</h2><div class="gallery">'''+gallery+'''</div></section><section class="section contact"><div><p class="eyebrow">Stay in touch</p><h2>Contact Information</h2><p><strong>'''+esc(contact['name'])+'</strong><br><a href="mailto:'+esc(contact['email'])+'">'+esc(contact['email'])+'''</a></p></div><div><p class="eyebrow">Conference</p><p>Official conference website<br><a href="'''+esc(contact['website'])+'">'+esc(contact['website'])+'''</a></p></div></section></main><footer class="proceedings-footer">DD30 · 30th International Conference on Domain Decomposition Methods<br>Bogotá, Colombia · December 7–11, 2026</footer></body></html>'''
    dest=ROOT/'dd30-proceedings'; dest.mkdir(exist_ok=True)
    (dest/'index.html').write_text(page,encoding='utf-8')
    print('Generated unlisted DD30 proceedings page.')
if __name__=='__main__':build()
