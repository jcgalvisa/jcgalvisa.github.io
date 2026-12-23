# jcgalvisa.github.io

Personal academic website of Juan Carlos Galvis Arrieta. Source: Quarto `.qmd` pages. Production destination: https://jcgalvisa.github.io/.

## Local review

Run `python scripts/preview.py --serve`, then open http://127.0.0.1:8000/. This dependency-free preview is available before Quarto is installed. Run `python scripts/check.py` to validate rendered internal links, anchors and image descriptions.

For the native production build, install Quarto from https://quarto.org/docs/get-started/ and run `quarto render` or `quarto preview`. The Quarto build has not yet been validated on this computer. The Python preview and Quarto use the same content and stylesheet but different navigation shells.

## Content maintenance

See `AGENTS.md` for maintenance instructions and `PLAN.md` for release status. Add bibliography entries to `data/publications.json` with source URLs and verified metadata; `python scripts/generate.py` regenerates the publication page and BibTeX. `data/legacy-links.json` and `legacy.qmd` preserve the outgoing links from Google Sites. Historical student records are clearly labeled.

## Deployment

The GitHub Actions workflow is manual-only. Do not run it until Juan has reviewed and authorized publication. Configure repository Settings → Pages → Source → GitHub Actions, then run the Publish website workflow after approval. No push or Google Sites modification has been performed during development.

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

