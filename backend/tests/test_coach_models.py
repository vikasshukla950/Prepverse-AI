import pytest

from app.services import coach_models


@pytest.mark.parametrize("provider, payload", [
    ("openai", {"output": [{"type": "message", "content": [{"type": "output_text", "text": "Practice plan"}]}]}),
    ("gemini", {"candidates": [{"content": {"parts": [{"text": "Practice plan"}]}}]}),
    ("anthropic", {"content": [{"type": "text", "text": "Practice plan"}]}),
])
def test_provider_adapter(monkeypatch, provider, payload):
    monkeypatch.setattr(coach_models, "configured_models", lambda: {provider: {"key": "test-key", "model": "test-model"}})
    class Response:
        status_code = 200
        def json(self):
            return payload
    calls = []
    def post(url, **kwargs):
        calls.append((url, kwargs))
        return Response()
    monkeypatch.setattr(coach_models.requests, "post", post)
    reply, selected, model = coach_models.ask_model("auto", [{"role": "user", "content": "Help me study"}], '{"coding_score": 70}')
    assert (reply, selected, model) == ("Practice plan", provider, "test-model")
    assert len(calls) == 1
    assert "70" in str(calls[0][1]["json"])


def test_unconfigured_provider_does_not_call_network(monkeypatch):
    monkeypatch.setattr(coach_models, "configured_models", lambda: {})
    with pytest.raises(coach_models.CoachModelError):
        coach_models.ask_model("auto", [], "{}")
