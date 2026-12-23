# Website implementation plan

Updated: 22 December 2026. Target: https://jcgalvisa.github.io/

## Scope

English academic website; Spanish teaching page. Keep the existing repository history and Google Sites pages. Preserve outgoing links in a searchable-by-browser archive. FEM videos remain hosted on the original site.

## Implementation

- [x] Inspect the cloned repository and preserve existing README content.
- [x] Recover academic profile links, bibliography and historical student information from Google Sites.
- [x] Create Home, Research, Publications, People, Teaching, Talks & Events, Software, CV and News pages.
- [x] Use the supplied portrait, research recognition photograph and three DD30 photographs; optimize copies for web use.
- [x] Build an organized archive of 258 outgoing links.
- [x] Centralize bibliography records and generate the publication page, downloadable BibTeX and filters.
- [x] Provide a Python preview requiring no extra packages.
- [x] Prepare Quarto configuration and manual GitHub Pages workflow.
- [x] Document maintenance instructions for future edits.
- [x] Read the updated CV; prepare a public 20-page PDF without birth information.
- [x] Incorporate recent CV publications and verify available publisher metadata; 94 bibliography records.
- [x] Build 10 local pages and check internal links, anchors and image descriptions.

## Validation and release

- [ ] Reconcile all historical bibliography entries against the updated CV and publisher records.
- [x] Compile with local Quarto 1.11.10 and validate 10 pages and 339 internal references.
- [ ] Complete desktop/mobile browser review and check navigation, filters, images and downloads.
- [ ] Juan reviews the local website and approves publication.
- [x] Publish locally rendered HTML through main / root and verify https://jcgalvisa.github.io/.
- [ ] After successful publication, add the new address to Google Sites while preserving FEM videos.

## Editorial choices

Use the familiar portrait on Home. Place the recognition photo in News and all three conference photographs in the DD30 gallery. Preserve historic people records as historic; do not infer current student status. New publication metadata comes from publisher pages. Keep uncertain bibliography details visibly traceable and never invent missing facts.

Native Quarto rendering now succeeds. Generated HTML is staged at the repository root with `.nojekyll` for direct main / root publishing. Juan has authorized publication. Local browser access still times out. The published homepage and publication search/year filters have now been checked in the browser. Full mobile and cross-browser checks remain pending.
