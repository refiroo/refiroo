# 0.17.3 release fixes: every older assistant refresh token has the window

Read `guide/AGENTS.md`. Readers: integrators who connect an assistant, and operators who set up sign-in.
Plain prose; no package or decision numbers. The code wins over this text wherever they differ.
Change only the sentences named below; keep every other sentence and every picture as it is.

## What changed in the product (check in the code)

- Before, only an **already-used** refresh token of an assistant's session was bound by the window (accepted only
  while it was issued less than the **days without use** ago). Now the window applies to **every refresh token of the
  session that is not its newest, used or not** (`backend/app/engine/identity/sessions.py`, `renew` and
  `prune_refresh_tokens`). The newest refresh token always renews the session while it is open. An older token past
  the window is refused with `invalid_grant`; the session stays open.
- The `invalid_grant` answer's description now reads "This refresh token renews no session; use the newest one or sign
  in again" (`backend/app/management/routers/oauth.py`); it no longer claims the session ended.
- The hourly clean-up now also records a lapsed assistant session as ended (expired) before removing its tokens; nothing
  a reader does changes.

## What to do

- `src/content/docs/integrate/signing-in-and-tokens.md` (Assistant connections), `src/content/docs/guide/integrate/connect-an-assistant.md`
  and `src/content/docs/run/sign-in-and-mail-setup.md`: where they say "an already-used token is accepted only within
  the days without use after it was issued" (or similar), say instead that any refresh token other than the newest,
  used or not, is accepted only within the days without use after it was issued. Keep the rest of each passage
  (invalid_grant, the session stays open, keep the newest token, old copies).

## Files you may edit
- `src/content/docs/integrate/signing-in-and-tokens.md`
- `src/content/docs/guide/integrate/connect-an-assistant.md`
- `src/content/docs/run/sign-in-and-mail-setup.md`
