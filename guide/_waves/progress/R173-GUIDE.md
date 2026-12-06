
- 2026-12-06T14:42:12+01:00 — Finished `guide/src/content/docs/integrate/signing-in-and-tokens.md`. The Assistant connections passage now applies the issue-age window to every refresh token except the newest, used or not; the refusal and recovery advice is preserved. Checked against renewal and cleanup code; no uncertainty. No steering file was present.

- 2026-12-06T14:42:24+01:00 — Finished `guide/src/content/docs/guide/integrate/connect-an-assistant.md`. The connection sequence now explains the window for every refresh token except the newest, used or not, while preserving the newest-token advice, `invalid_grant` and the open session. No uncertainty; no steering file was present.

- 2026-12-06T14:42:35+01:00 — Finished `guide/src/content/docs/run/sign-in-and-mail-setup.md`. The assistant-session exception now bounds every refresh token except the newest, used or not, by its issue age; browser rules, session limits and recovery advice remain as written. No uncertainty; no steering file was present.

- 2026-12-06T14:42:50+01:00 — Validation finished. Reviewed the three-page diff: only the requested token-window clauses changed, with all pictures preserved. `GUIDE_OUT=_build/R173-GUIDE npm run build` passed (259 pages, 3.77 seconds); Astro warned of a `/404` route conflict. No new screenshots needed, no unresolved factual questions, and no product defects found in the inspected code.
