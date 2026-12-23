# jcgalvisa.github.io

Personal academic website of Juan Carlos Galvis Arrieta. Source: Quarto `.qmd` pages. Production destination: https://jcgalvisa.github.io/.

## Current publishing workflow: local Quarto build

Quarto 1.11.10 is available locally at `C:\workspace\quarto-1.11.10\bin\quarto.cmd` (official portable distribution). Run `./scripts/build-local.ps1` in PowerShell to compile, validate and stage the generated HTML at the repository root. Commit and push with GitHub Desktop. GitHub Pages serves **main / root** directly; `.nojekyll` prevents Jekyll from replacing the generated pages with the README.

The root `.html` files, `site_libs`, `search.json` and `sitemap.xml` are generated output. Edit the QMD/data sources and rebuild instead of editing those files. The optional server-side Quarto workflow remains manual; it is not required for this publishing route. Publishing the website has now been authorized by Juan.

## Local review

Run `python scripts/preview.py --serve`, then open http://127.0.0.1:8000/. This dependency-free preview is available before Quarto is installed. Run `python scripts/check.py` to validate rendered internal links, anchors and image descriptions.

For the native production build, run `./scripts/build-local.ps1`; to preview with Quarto, run `C:\workspace\quarto-1.11.10\bin\quarto.cmd preview`. The native Quarto build and its internal links have been validated. The Python fallback and Quarto use the same content and stylesheet but different navigation shells.

## Content maintenance

See `AGENTS.md` for maintenance instructions and `PLAN.md` for release status. Add bibliography entries to `data/publications.json` with source URLs and verified metadata; `python scripts/generate.py` regenerates the publication page and BibTeX. `data/legacy-links.json` and `legacy.qmd` preserve the outgoing links from Google Sites. Historical student records are clearly labeled.

Homepage selections are explicitly curated in `data/selected-publications.json`; keep these focused on multiscale methods and domain decomposition. Approved student records and English translations of historical supervision are in `data/people.json`; `scripts/generate_people.py` builds the People page during rendering. Preserve `data/people-legacy.json` unchanged as the original archive. Keep unconfirmed supervision in private working drafts outside the repository.

## Deployment

Use GitHub Pages **Deploy from a branch → main → / (root)** for the local-build route above. The optional GitHub Actions workflow is manual-only and uses a separate server-side build. Google Sites remains unchanged.

## Original repository content

The original README content is retained below.

<a href="https://sites.google.com/view/jgalvis/home" class="button">UNAL web page.</a>


<a href="https://scholar.google.com/citations?user=lbfc2joAAAAJ&hl=en" class="button">Google Scholar profile.</a>

<h1> GMsFEM </h1>
<body>
<p>The Generalized Multiscale Finite Element Method (GMsFEM) is an advanced computational technique designed to efficiently solve complex multiscale problems in various fields such as engineering and applied sciences. GMsFEM enhances the traditional finite element method by incorporating detailed fine-scale information into a coarser-scale model. This is achieved through the construction of local basis functions that capture essential fine-scale features, enabling accurate simulations without the prohibitive computational cost of resolving all scales directly. GMsFEM is particularly useful for applications involving heterogeneous materials and porous media, where accurate representation of multiple scales is essential. By effectively bridging the gap between microscopic and macroscopic phenomena, GMsFEM provides a robust framework for improving the accuracy and efficiency of numerical simulations in multiscale modeling.</p>

Simple GMsFEM examples (under construction):
<html>
<a href="https://jcgalvisa.github.io/GMsFEM/GMsFEM_Julia/gmsfemexplained.html" class="button">GMsFEM from scracth in Julia</a>

