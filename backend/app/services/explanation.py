from app.core.config import Settings


async def build_explanation(
    settings: Settings,
    risk_factors: list[str],
    fraud_score: float,
    decision: str,
) -> str:
    """Template explanation; optional LLM when API keys are configured."""
    top = "; ".join(risk_factors[:3]) if risk_factors else "General risk model elevation"
    base = (
        f"Transaction flagged with fraud_score={fraud_score:.2f} → {decision}. "
        f"Top risk signals: {top}. "
        "Recommended action follows policy matrix (auto-approve / step-up / soft-block / hard-block)."
    )

    provider = (settings.llm_provider or "none").strip().lower()
    if provider == "groq" and settings.groq_api_key:
        return await _groq_explain(
            settings.groq_api_key,
            settings.groq_model,
            base,
            risk_factors,
        )
    if provider == "anthropic" and settings.anthropic_api_key:
        return await _anthropic_explain(settings.anthropic_api_key, base, risk_factors)
    if provider == "openai" and settings.openai_api_key:
        return await _openai_explain(settings.openai_api_key, base, risk_factors)
    return base


async def _groq_explain(api_key: str, model: str, summary: str, factors: list[str]) -> str:
    import httpx

    prompt = (
        "You are a fraud analyst assistant. In 2-3 short sentences, explain to a bank analyst why this "
        f"transaction was scored. Ground your answer ONLY in these factors: {factors}. Summary: {summary}"
    )
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            r = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "content-type": "application/json",
                },
                json={
                    "model": model,
                    "messages": [{"role": "user", "content": prompt}],
                    "max_tokens": 256,
                    "temperature": 0.3,
                },
            )
            r.raise_for_status()
            data = r.json()
            return data["choices"][0]["message"]["content"].strip()
    except Exception:
        return summary


async def _anthropic_explain(api_key: str, summary: str, factors: list[str]) -> str:
    import httpx

    prompt = (
        "You are a fraud analyst assistant. In 2-3 short sentences, explain to a bank analyst why this "
        f"transaction was scored. Ground your answer ONLY in these factors: {factors}. Summary: {summary}"
    )
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            r = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": "claude-sonnet-4-20250514",
                    "max_tokens": 256,
                    "messages": [{"role": "user", "content": prompt}],
                },
            )
            r.raise_for_status()
            data = r.json()
            text = data["content"][0]["text"]
            return text.strip()
    except Exception:
        return summary


async def _openai_explain(api_key: str, summary: str, factors: list[str]) -> str:
    import httpx

    prompt = (
        "In 2-3 short sentences explain to a fraud analyst. Use ONLY these factors: "
        f"{factors}. Context: {summary}"
    )
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            r = await client.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "content-type": "application/json"},
                json={
                    "model": "gpt-4o-mini",
                    "messages": [{"role": "user", "content": prompt}],
                    "max_tokens": 256,
                },
            )
            r.raise_for_status()
            data = r.json()
            return data["choices"][0]["message"]["content"].strip()
    except Exception:
        return summary
