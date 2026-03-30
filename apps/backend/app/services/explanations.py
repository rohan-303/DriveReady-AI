from __future__ import annotations

from typing import Any

from app.core.config import settings

try:
    from openai import OpenAI
except Exception:  # pragma: no cover
    OpenAI = None  # type: ignore


SYSTEM_PROMPT = """
You write concise, careful, non-diagnostic explanations for a consumer app that estimates attention-related driving readiness indicators.
Never claim diagnosis, legal fitness to drive, or medical advice.
Use only the structured signals provided.
Explain what was measured, what most influenced the result, and how it compared with baseline when baseline data exists.
Keep the tone calm, supportive, and brief.
""".strip()


def _fallback_explanation(payload: dict[str, Any]) -> str:
    interpretation = payload.get("interpretation", {})
    evidence = interpretation.get("evidence", [])
    if evidence:
        evidence_text = " ".join(evidence[:2])
    else:
        contributors = payload.get("contributors", [])
        evidence_text = " ".join(item.get("narrative", item.get("label", "")) for item in contributors[:2]).strip()

    score = payload["readiness_score"]
    band = payload["risk_band"]
    summary = interpretation.get("summary")
    if summary:
        return (
            f"{summary} "
            f"{evidence_text} "
            "This reflects structured attention-task signals only and is not a diagnosis or legal determination."
        ).strip()

    return (
        f"This session scored {score} and fell in the {band} readiness band. "
        f"{evidence_text} "
        "This reflects structured attention-task signals only and is not a diagnosis or legal determination."
    ).strip()


def generate_explanation(payload: dict[str, Any]) -> str:
    if not settings.openai_api_key or OpenAI is None:
        return _fallback_explanation(payload)

    client = OpenAI(api_key=settings.openai_api_key)
    response = client.responses.create(
        model=settings.openai_model,
        input=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    "Summarize this structured readiness payload safely. "
                    "Do not add any claim that is not present in the payload. "
                    f"Payload: {payload}"
                ),
            },
        ],
    )
    return response.output_text
