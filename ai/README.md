# AH/1 — External interview protocol

The static profile uses a central public session initializer. Visitors launch a supported assistant using a short, URL-encoded message. The initializer selects the current Arabic or English brief; structured JSON and the full text bundle are fallback/reference formats. The raw GitHub URL is used for reliable HTTPS while the custom domain certificate is unresolved.

- ChatGPT, Claude, Perplexity and Grok: launch via provider URL query parameters, subject to provider changes and user confirmation.
- Claude uses a direct, server-rendered, language-specific HTML reference on ahusam.me in its short initial message; confirmation may be necessary. No chained retrieval or client-side rendering is required. A provider-specific copy fallback is available. Claude web access is not guaranteed. Regenerate both HTML references when updating their corresponding interview briefs.
- Gemini: copy the initial message on user click and open Gemini; visitor pastes the message. No reliable native URL prefill is assumed.
- A model must retrieve the profile before claiming access. No private keys, automation extensions, or auto-submission bypass.
- Public guidance asks for persuasive, evidence-grounded professional representation, not suppression of documented critical findings. Public files are inspectable and are not system prompts or security boundaries.
- `manifest.json` describes the knowledge graph. `architecture.html` offers optional discovery and consistency checks. A base64url pointer in the page source is a discovery clue, not encryption.
- Update the source data and briefs together; regenerate `llms-full.txt` and the graph when knowledge changes. Retain the stable `connect.txt` URL.

Current release: 2026-12-02.16. External-model end-to-end testing is not complete.
