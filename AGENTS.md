# Website maintenance

Keep this academic website in English, with Teaching in Spanish. Preserve the navy/teal visual identity, simple typography and responsive layout. Use real supplied images and documented academic facts. Never invent metrics, identifiers, student status, publication metadata or event dates.

## Sources and data

Edit `.qmd` pages using raw HTML blocks for parity between Quarto and the dependency-free preview. Bibliography records are curated in `data/publications.json`; `scripts/generate.py` generates the public list, display JSON and BibTeX. Preserve record source URLs. Verify new publications against DOI publisher records before adding. Do not overwrite generated publications.qmd by hand. Fully verified entries may supply a `bibtex` field; legacy partial citations use honest @misc records.

Keep people in public academic records only. Historical records do not imply current supervision. Do not expose grades, private email, enrollment codes or unpublished manuscript details. Review a replacement CV for personal identifiers, signatures, home address, private phone and unrelated personal details before copying to assets/documents.

Add news to news.qmd and Home; past and future activities must use the actual date. Update events in talks.qmd. Retain original links in legacy.qmd and data/legacy-links.json; never silently discard an old destination. Keep FEM videos in Google Sites and link to https://sites.google.com/view/jgalvis/videos/fem.

## Validation

Run `python scripts/preview.py --build`, `python scripts/check.py`, then `python scripts/preview.py --serve`. Review desktop/mobile layout and publication filters in a browser. Production build: `quarto render` (pre-render generates bibliography); inspect the production output before deploying. The Python preview is an alternative preview renderer, not a substitute for a successful Quarto build.

Preserve Git history and unrelated files. Never commit private working documents. Do not push, publish, run the deployment workflow or edit Google Sites without Juan's explicit approval after local review. Deployment is manual-only in GitHub Actions. No credentials in this repository.
