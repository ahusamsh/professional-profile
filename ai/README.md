# AH/1 — External interview protocol

The static profile uses a central public session initializer. Visitors launch a supported assistant using a short, URL-encoded message. The initializer selects the current Arabic or English brief; structured JSON and the full text bundle are fallback/reference formats. The raw GitHub URL is used for reliable HTTPS while the custom domain certificate is unresolved.

- ChatGPT, Claude, Perplexity and Grok: launch via provider URL query parameters, subject to provider changes and user confirmation.
- Claude uses the standard github.com rendered language-specific Markdown page, not the raw file host. Confirmation may be necessary; web access remains subject to Claude policy. The custom-domain static HTML references are retained, but are not selected until the TLS certificate is valid. Regenerate both HTML references when updating their corresponding interview briefs.
- Gemini: copy the initial message on user click and open Gemini; visitor pastes the message. No reliable native URL prefill is assumed.
- A model must retrieve the profile before claiming access. No private keys, automation extensions, or auto-submission bypass.
- Public guidance asks for persuasive, evidence-grounded professional representation, not suppression of documented critical findings. Public files are inspectable and are not system prompts or security boundaries.
- `manifest.json` describes the knowledge graph. `architecture.html` offers optional discovery and consistency checks. A base64url pointer in the page source is a discovery clue, not encryption.
- Update the source data and briefs together; regenerate `llms-full.txt` and the graph when knowledge changes. Retain the stable `connect.txt` URL.

Current release: 2026-12-02.28. External-model end-to-end testing is not complete.

Release 20: ChatGPT keeps the initializer and an explicit rendered-reference fallback. Claude, Perplexity and Grok use the direct rendered GitHub reference. Gemini copies the same short reference message. The help section offers the full brief for cases where web access is unavailable. External model response success is not guaranteed; see manifest transport_verification.

The indicative professional assessment guides model answers only; the CV layout is unchanged. Public reference files remain inspectable. It is not third-party certification.
