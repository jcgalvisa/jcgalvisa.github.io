# DD30 proceedings page

Direct URL: https://jcgalvisa.github.io/dd30-proceedings/

Edit `data/dd30-proceedings.json` for the status, introductory text, milestones, photographs, and contact details. Dates are display strings; replace `To be announced` only with confirmed dates.

For each future section, fill `paragraphs` and/or `links` (objects with `label` and `url`), then set `enabled` to true. Disabled sections are omitted from the HTML. Use the Submission Portal section for the confirmed submission link; do not add a publisher or publishing agreement without confirmation.

Photograph paths are relative to `/dd30-proceedings/`. Existing web-sized conference JPEGs are reused. Replace a photograph by updating `src`, `alt`, and its caption where applicable; maintain accurate descriptions and reasonably sized web images. `dd30-proceedings/style.css` contains only page-specific styles.

Run `python scripts/build_dd30_proceedings.py` for a quick content refresh. Run `./scripts/build-local.ps1` for the production Quarto build, link checks and static staging. Preview the built site with `python -m http.server 8000 --directory _site`, then visit http://127.0.0.1:8000/dd30-proceedings/.

Do not add this page to QMD navigation or the homepage. It is a static Quarto resource, omitted from Quarto's page search and sitemap. The HTML includes `noindex`; this discourages indexing but does not restrict public access. Keep this tag until indexing is approved.
