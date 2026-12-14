# Arcnoids AI preview setup

## AI provider
The chat endpoint is `POST /api/chat`. Gemini uses Google's Interactions API with `gemini-3.5-flash-lite`. Provider keys stay server-side and must never use a `NEXT_PUBLIC_` prefix.

- `AI_PROVIDER`: `gemini` (default) or `openai`; chooses the preferred provider.
- `GEMINI_API_KEY`: Google AI Studio key.
- `GEMINI_MODEL`: optional model override (default `gemini-3.5-flash-lite`).
- `OPENAI_API_KEY`: optional OpenAI key.
- `OPENAI_MODEL`: optional model override (default `gpt-5-mini`).

If both keys exist, Arcnoids tries the preferred provider first and falls back to the other provider. Configure keys in Vercel Project Settings → Environment Variables, then redeploy. Never commit keys or paste them into source code.

## Current preview capabilities
- AI text chat with provider fallback.
- Multiple conversations saved in the current browser.
- User-authored memory notes saved locally and supplied as context to chat.
- Conversation deletion and local-data clearing.

## Not yet implemented
There is no user login, cloud-synced history, server-side memory, team/account management, browser or computer automation, email/calendar/messaging integration, phone calling, booking, purchasing, payments, billing, usage metering, or production abuse protection. Do not present these as available features. The local browser storage is not a secure multi-user database and may be lost when browser data is cleared.

## Before inviting external testers
Add authentication, per-user database storage, rate limiting, usage metering, monitoring, and a privacy policy. Use a separate test key with a small provider-side spend limit. The API key belongs in Vercel environment variables, not in chat or the frontend.
