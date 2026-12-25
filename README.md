# AHUSAM

The Arabic and English professional profile at [ahusam.me](https://ahusam.me/) is a static site. Each language includes a two-page A4 CV, an interactive card, a downloadable vCard and a portrait 53.98 × 85.6 mm card PDF with one side per page. Print at actual size.

## Authoring

| Source | Responsibility |
| --- | --- |
| `knowledge.json` | Bilingual employment, skills, achievements, project status, education, training, public contact details, metric units and scope, evidence summaries, provider URLs and QR prompts |
| `scripts/build_chat.py` | Interview answers assembled from the same record, including the limits on what an interviewer can infer |
| `assets/match.mjs` and `assets/chat-shell.js` | Local question routing, topic-aware follow-ups, reply controls and rendering using text nodes |
| `scripts/chat_view.py` and `assets/chat-shell.css` | Full-screen Arabic and English chat, sidebar, mobile drawer and no-script fallback |
| `scripts/generate.py` | Home, detailed CV, card and QR pages, search and print markup, structured metadata, public references, evidence graph, advisor package and gateway context |
| `scripts/card-art.mjs`, `assets/card.css` and `assets/card.js` | Two-sided print layout and the digital card with QR presentation, sharing and contact controls |
| `scripts/questions.json` | Bilingual regression scenarios, built into `ai/evaluation.json` |
| `scripts/print.py` and `assets/*css` | Print layout in Chrome, PDF generation and comparison with the checked-in files |

Edit the sources, update the release version and regenerate the derived files. Keep individual records, credentials and internal links private. Attach an evidence ID and the measurement scope to each new claim. The source catalogue contains descriptions, not copies of restricted records.

## Build and review

Node.js 20 or later and Python 3.12 are sufficient to rebuild the static text, test the local interview and verify the committed files. The site needs an HTTP origin for modules and the evidence guide.

```sh
node scripts/build.mjs
python3 -B scripts/verify.py
python3 -m http.server 8000 --bind 127.0.0.1
```

The PDF and browser checks use Chrome, Playwright and PyMuPDF. Set `CHROMIUM_BIN` to an installed browser or install the matching Playwright Chromium. The QR decoder requires the ZBar system library, available as `libzbar0` on Linux.

```sh
python3 -m pip install playwright==1.56.0 pymupdf==1.26.6
node scripts/build.mjs --pdf
python3 -B scripts/verify.py --pdf
python3 -B scripts/test_layout.py --screens review
```

Use `python3 -B scripts/print.py --check` in the same browser and font environment to compare the committed PDFs against the rendered pages without overwriting them. This checks page text, links and pixels while ignoring timestamps. The same command checks both link previews, which use the print artwork and `scripts/card-preview.css` to show both sides on a single image. The layout test accepts `--axe PATH_TO_AXE_MIN_JS`. It intercepts external navigation to test the exact handoff URLs without sending a message.

An optional `python3 -B scripts/check_links.py` requests the public landing documents separately. It performs anonymous GET requests with page scripts disabled. A sign-in challenge or denied request leaves the provider session unverified.

## Delivery

The review workflow runs on the review branch or on manual dispatch. The `ahusam-me` artifact is a complete static release for the site root. The `professional-profile` artifact contains print proofs and browser screenshots. GitHub Pages publishes the main branch. A separate job runs `scripts/verify_pages.py` after a push to main and compares the public files with the merged tree. The Arabic [review notes](scripts/review-ar.md) describe the evidence limits.

The home page opens a local chat. Answers and short versions come from the bilingual record. The current conversation lives in memory until a reload or a new chat. The visitor can skip progressive display or use reduced motion. Questions are never sent to a model by this page. An external assistant receives a question only after a visitor follows its link. The optional server gateway in `backend/` is outside the static bundle. It requires a configured `CV_WORKER_HASH` or the deployment-time hash substitution for worker operations. It uses `OPENAI_API_KEY` for the model. Access to the platform-wide provider registry requires an explicit `CV_ALLOW_PROVIDER_REGISTRY=true` setting. Gateway tests use isolated doubles.

Arabic type uses the existing local Noto Sans Arabic subsets. See [font-license.txt](assets/font-license.txt).
