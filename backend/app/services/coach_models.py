"""Server-side model adapters for the career coach."""
import requests

from ..config import settings


class CoachModelError(Exception):
    pass


def configured_models():
    return {
        name: {"key": key, "model": model}
        for name, key, model in (
            ("openai", settings.OPENAI_API_KEY, settings.COACH_OPENAI_MODEL),
            ("gemini", settings.GEMINI_API_KEY, settings.COACH_GEMINI_MODEL),
            ("anthropic", settings.ANTHROPIC_API_KEY, settings.COACH_ANTHROPIC_MODEL),
        ) if key and model
    }


def ask_model(provider, messages, context):
    models = configured_models()
    if provider == "auto":
        provider = next(iter(models), "")
    if provider not in models:
        raise CoachModelError("The selected AI provider is not configured on the server.")
    key, model = models[provider]["key"], models[provider]["model"]
    system = (
        "You are PrepVerse's practical career coach. Answer the student's actual question, "
        "explain clearly, and offer specific achievable next steps. Ask clarifying questions "
        "when useful. Use the supplied profile metrics when relevant. Do not invent scores, "
        "experience, or guarantees. Keep responses concise and readable. "
        "Student profile data: " + context
    )
    if provider == "openai":
        url = "https://api.openai.com/v1/responses"
        headers = {"Authorization": f"Bearer {key}"}
        body = {"model": model, "instructions": system, "input": messages,
                "max_output_tokens": 1600, "store": False}
    elif provider == "gemini":
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"
        headers = {"x-goog-api-key": key}
        body = {"systemInstruction": {"parts": [{"text": system}]},
                "contents": [{"role": "model" if m["role"] == "assistant" else "user",
                              "parts": [{"text": m["content"]}]} for m in messages],
                "generationConfig": {"maxOutputTokens": 2048}}
    else:
        url = "https://api.anthropic.com/v1/messages"
        headers = {"x-api-key": key, "anthropic-version": "2023-06-01"}
        body = {"model": model, "system": system, "messages": messages, "max_tokens": 1600}
    try:
        response = requests.post(url, headers=headers, json=body, timeout=45)
        if response.status_code == 429:
            raise CoachModelError("The AI provider rate limit was reached. Please try again later.")
        if response.status_code >= 400:
            raise CoachModelError(f"The AI provider returned HTTP {response.status_code}. Check its model, key and billing settings.")
        data = response.json()
        if provider == "openai":
            reply = "\n".join(part["text"] for item in data["output"] if item.get("type") == "message"
                              for part in item.get("content", []) if part.get("type") == "output_text")
        elif provider == "gemini":
            reply = "\n".join(p["text"] for p in data["candidates"][0]["content"]["parts"] if "text" in p and not p.get("thought"))
        else:
            reply = "\n".join(p["text"] for p in data["content"] if p.get("type") == "text")
        if not isinstance(reply, str) or not reply.strip():
            raise ValueError("Empty response")
        return reply.strip(), provider, model
    except CoachModelError:
        raise
    except (requests.RequestException, ValueError, KeyError, IndexError, TypeError):
        raise CoachModelError("The AI provider did not return a usable response. Please try again.") from None
