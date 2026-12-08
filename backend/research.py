from ddgs import DDGS
from fastapi import APIRouter, HTTPException
from backend.chat import client

router = APIRouter()



def fetch_web_results(query: str, max_results: int = 5) -> list:
    """Fetches web search results using DuckDuckGo."""
    try:
        with DDGS() as ddgs:
            results = list(ddgs.text(query, max_results=max_results))

        sources = [
            {
                "title": r.get("title") or "No Title",
                "url": r.get("href") or "",
                "snippet": r.get("body") or ""
            }
            for r in results
            if r.get("href")
        ]

        if not sources:
            raise HTTPException(
                status_code=404,
                detail="No web search results found."
            )

        return sources

    except HTTPException:
        raise

    except Exception as e:
        print("Search fetch warning:", repr(e))
        raise HTTPException(
            status_code=502,
            detail="Web search is temporarily unavailable."
        )




@router.post("/research")
def research(data: dict):
    topic = data.get("topic", "").strip()

    if not topic:
        raise HTTPException(
            status_code=400,
            detail="Please enter a research topic."
        )

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured."
        )

    # 1. Fetch web search results
    sources = fetch_web_results(topic)

    # 2. Prepare research context
    web_context = "\n\n".join(
        f"Title: {source['title']}\n"
        f"URL: {source['url']}\n"
        f"Summary: {source['snippet']}"
        for source in sources
    )

    # 3. Generate research using Gemini
    prompt = (
        f"Research topic: {topic}\n\n"
        "Use the following web search results as your primary sources:\n"
        f"{web_context}\n\n"
        "Write a clear research report containing an overview, "
        "important findings, relevant facts, and a conclusion. "
        "Do not invent facts or sources. Clearly mention uncertainty. "
        "Use source titles when referring to information from them."
    )

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return {
            "topic": topic,
            "result": response.text or "No research result generated.",
            "sources": sources,
            "status": "success"
        }

    except Exception as error:
        print("Research error:", error)
        error_message = str(error)

        if "429" in error_message or "RESOURCE_EXHAUSTED" in error_message:
            raise HTTPException(
                status_code=429,
                detail="Rate limit reached. Please wait and try again."
            )

        raise HTTPException(
            status_code=502,
            detail="Unable to complete the research."
        )
