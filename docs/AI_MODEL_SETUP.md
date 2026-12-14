# Arcnoids AI model configuration

The chat endpoint is served by the Next.js app at `POST /api/chat`. Provider credentials stay on the server and must never use a `NEXT_PUBLIC_` prefix.

## Environment variables

- `AI_PROVIDER`: `openai` (default) or `gemini`. This sets the preferred provider.
- `OPENAI_API_KEY`: optional OpenAI API key.
- `OPENAI_MODEL`: optional model override (default: `gpt-4o-mini`).
- `GEMINI_API_KEY`: optional Google AI Studio API key.
- `GEMINI_MODEL`: optional model override (default: `gemini-2.5-flash`).

If both keys are configured, the app tries the preferred provider first and falls back to the other provider if the first fails. If only one key is configured, it uses that provider.

## Deploy

Add the chosen provider key(s) to the Vercel project's Environment Variables for Production, Preview, and Development, then redeploy. Start with one provider key; the second can be added later.

## Current scope

This milestone adds text chat with provider routing and fallback. It does not yet execute browser actions, access personal accounts, persist long-term memory, or send messages/purchases. Those need separate integrations, permissions, durable storage, and approval flows.
