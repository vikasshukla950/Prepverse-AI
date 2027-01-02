# AI Career Coach setup

The coach calls a model on demand. Configure one or more providers in the
backend environment or in `backend/.env` alongside the existing `DATABASE_URL`.
Restart the backend after changing these values.

```dotenv
OPENAI_API_KEY=
GEMINI_API_KEY=
ANTHROPIC_API_KEY=
COACH_OPENAI_MODEL=gpt-4.1-mini
COACH_GEMINI_MODEL=gemini-3.5-flash-lite
COACH_ANTHROPIC_MODEL=claude-sonnet-4-5-20250929
```

Create a key with the provider you want to use:

- [OpenAI API keys](https://platform.openai.com/api-keys)
- [Google AI Studio](https://aistudio.google.com/apikey)
- [Claude Console](https://console.anthropic.com/settings/keys)

Keep keys on the server and out of Git. Set them as secret environment variables
in your hosting provider for the deployed backend. API usage may incur charges
and is subject to provider quotas. A chat subscription does not supply an API key.
Model IDs are configurable; use a model available to your account.

Auto select uses the first configured provider in OpenAI, Gemini, Claude order.
The selector can choose any configured provider. Failed requests are reported to
the user without silently sending data to another provider. Each request sends
the current question, up to 12 prior messages, and relevant profile metrics to
the selected provider. Conversations are stored in the configured database.
The backend must be running and reachable for the coach to be available 24/7.
