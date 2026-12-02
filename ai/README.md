# AH/1 professional interview

The public profile is maintained by its owner. It distinguishes completed work, work in development, owner statements, historical operational records and institution-wide statistics.

1. The visitor selects an opening question and an assistant. ChatGPT receives the stable initializer and the language-specific GitHub reference. Claude, Perplexity and Grok receive the language-specific reference directly.
2. Gemini opens with a clipboard handoff. Manual fallback and full-brief copying are available from the interview panel. Full briefs load only on request.
3. The assistant retrieves the source and answers the selected question. The reference asks for evidence IDs when discussing figures or qualifications. Provider login, retrieval and prefill depend on the visitor’s assistant.
4. Readers can inspect the same material in the HTML reference. The bilingual guide connects cases to source descriptions and runs seven consistency checks.

The initializer is `../connect.txt`. The language briefs are `interview-ar.md` and `interview-en.md`. Synchronise both with the complete bundle and the professional-advisor reference. Run `node scripts/build.mjs` followed by `python3 scripts/verify.py` in the repository root.

`manifest.json` describes the evidence graph and known transport verification. `evaluation.json` contains 36 bilingual interview scenarios and expected behaviour. Structural checks and provider handoff tests do not certify external model responses.
