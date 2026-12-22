import time
from ddgs import DDGS
from fastapi import APIRouter, HTTPException
from backend.chat import client

router = APIRouter()

AGENTS = {
    "question": {
        "name": "Question Agent",
        "instruction": "Answer questions clearly and accurately. Explain concepts in simple language."
    },
    "document": {
        "name": "Document Agent",
        "instruction": "Help users understand, summarize, and analyze document-related content they provide."
    },
    "research": {
        "name": "Research Agent",
        "instruction": "Help users explore topics, organize findings, and explain research concepts using the provided web results. Do not invent sources or facts."
    },
    "automation": {
        "name": "Automation Agent",
        "instruction": (
    "Help users plan safe, ordinary tasks and create "
    "clear step-by-step workflows. You may recommend "
    "manual actions for the user to perform. Never claim "
    "to execute external actions, access other applications, "
    "set alarms, or modify calendars. Do not imply that "
    "these integrations are available."
    )
    }
}


def fetch_web_results(query: str, max_results: int = 5) -> str:
    """Fetches free web search snippets for the Research Agent."""
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=max_results))
        if not results:
            return "No live web results found."
        formatted = []
        for idx, r in enumerate(results, 1):
            formatted.append(
                f"{idx}. {r.get('title', 'No Title')}\n"
                f"   Source: {r.get('href', 'N/A')}\n"
                f"   Summary: {r.get('body', '')}"
            )
        return "\n\n".join(formatted)
    except Exception as e:
        print("Agent search warning:", e)
        return "Web search unavailable; relying on general knowledge."


def generate_with_retry(prompt: str, retries: int = 3):
    """Retries on temporary 503 overload and falls back to backup Free Tier models."""
    models_to_try = [
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite",
        "gemini-3.6-flash"
    ]
    last_error = None

    for model_name in models_to_try:
        for attempt in range(retries):
            try:
                return client.models.generate_content(
                    model=model_name,
                    contents=prompt
                )
            except Exception as e:
                last_error = e
                err_str = str(e)
                # Retry if server is temporarily overloaded (503) or rate-limited (429)
                if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
                     raise e
                if "503" in err_str or "UNAVAILABLE" in err_str:
                    time.sleep(2 ** attempt)  # Wait 1s, 2s, 4s
                    continue
                # Try next model if this model ID isn't found (404)
                if "404" in err_str or "NOT_FOUND" in err_str:
                    break
                raise e

    raise last_error


@router.post("/agent")
def run_agent(data: dict):
    message = data.get("message", "").strip()
    agent_type = data.get("agent", "question").strip().lower()

    if not message:
        raise HTTPException(
            status_code=400,
            detail="Please enter an instruction."
        )

    if agent_type not in AGENTS:
        raise HTTPException(
            status_code=400,
            detail="Invalid agent type."
        )

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured."
        )

    agent = AGENTS[agent_type]

    # Add free live web context if the user selected the research agent
    extra_context = ""
    if agent_type == "research":
        web_results = fetch_web_results(message)
        extra_context = f"\nRecent web search results:\n---\n{web_results}\n---\n"

    prompt = f"""
You are the {agent['name']} in an AI Personal Assistant application.

Your role:
{agent['instruction']}

{extra_context}

User instruction:
{message}

Formatting rules:
- Respond using valid Markdown.
- Use proper Markdown headings and bullet points.
- For tables, use standard Markdown table syntax.
- Put each table row on a separate line.
- Never use HTML tags such as <br>, <div>, or <table>.
- Never put the entire table on one line.
- Do not escape Markdown characters.
- Keep responses clear and professional.

Be honest about your capabilities.
"""

    try:
        response = generate_with_retry(prompt)

        return {
            "agent": agent["name"],
            "result": response.text or "No response generated.",
            "status": "success"
        }

    except Exception as error:
        print("Agent error:", error)
        err_str = str(error)

        if "503" in err_str or "UNAVAILABLE" in err_str:
            raise HTTPException(
                status_code=503,
                detail="AI model is temporarily overloaded. Please try again in a few seconds."
            )

        if "429" in err_str or "RESOURCE_EXHAUSTED" in err_str:
            raise HTTPException(
                status_code=429,
                detail="Free tier rate limit reached. Please wait a minute and try again."
            )

        raise HTTPException(
            status_code=502,
            detail="Unable to process the request."
        )
