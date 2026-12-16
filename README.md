# AHUSAM

Bilingual digital transformation and applied AI profile and evidence catalogue for Abdulrahman Husamuddin Al-Sheikh. The published site is served from this repository on GitHub Pages at https://ahusam.me.

## Build and verify

Requires Node.js and Python 3. No npm dependencies or build-time network access.

```sh
node scripts/build.mjs
python3 scripts/verify.py
```

Commit the generated HTML with its sources. The home page and detailed record are available in Arabic and English. Older language query URLs continue to work. The print view uses the current language. JavaScript adds local search, deep-link expansion and assistant handoffs.

## Content

- `knowledge.json` contains bilingual cases, qualifications, source descriptions, indicators and their limits.
- `scripts/experience.json` contains the bilingual career record. The build script generates the detailed CV, reference pages, text bundle and professional-advisor package. It runs `scripts/build_chat.py` for both home pages. Chat answers are selected locally by `assets/chat-shell.js`.
- `connect.txt`, the language-specific Markdown briefs, the complete text bundle and the professional-advisor reference are public interview entry points. Update them together when evidence changes. Keep private records outside the repository.
- `ai/manifest.json` maps claims and indicators to evidence. `ai/evaluation.json` contains expected behaviour for interview questions. The checks validate structure and exercise the local question matcher in both languages. Model responses depend on the external provider.
- The Arabic typography uses locally hosted subsets of Noto Sans Arabic. See `assets/font-license.txt`.
