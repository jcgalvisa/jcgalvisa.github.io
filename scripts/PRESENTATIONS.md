# Presentation catalogue

Edit `data/presentations.json` to maintain records, dates, topics, types and individual slide/event links. `scripts/generate_presentations.py` regenerates `presentations.qmd` during every Quarto build. Keep distinct talks at the same event as separate records. Preserve stable IDs; omit unavailable information rather than adding notices.

`talks.qmd` is the short selection and links to `presentations.html`. The catalogue has search plus combined year, topic and type filters, and remains readable without JavaScript. Original historical titles and citations are preserved in `data/presentations-archive.json`; curated recent entries replace their historical duplicates. Retain original-language titles where applicable.

Build with `./scripts/build-local.ps1`. The proceedings landing page remains unlisted.
