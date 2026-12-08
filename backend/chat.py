
import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import APIRouter, HTTPException
from google import genai

# Load API key from backend/.env
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

api_key = os.getenv("GEMINI_API_KEY")

client = genai.Client(api_key=api_key) if api_key else None

router = APIRouter()

# Store conversation history for each chat session
chat_sessions = {}


@router.post("/chat")
def chat(data: dict):
    message = data.get("message", "")
    session_id = data.get("session_id", "default")

    if not isinstance(message, str) or not message.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a message."
        )

    if not isinstance(session_id, str) or not session_id.strip():
        raise HTTPException(
            status_code=400,
            detail="Invalid session ID."
        )

    if client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is not configured."
        )

    try:
        if session_id not in chat_sessions:
            chat_sessions[session_id] = []

        history = chat_sessions[session_id]

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=history + [
                {"role": "user", "parts": [{"text": message}]}
            ]
        )

        reply = response.text or "I couldn't generate a response."

        history.append({
            "role": "user",
            "parts": [{"text": message}]
        })

        history.append({
            "role": "model",
            "parts": [{"text": reply}]
        })

        return {
            "reply": reply,
            "status": "success"
        }

    except Exception as error:
        print("Gemini API error:", error)

        raise HTTPException(
            status_code=502,
            detail="Unable to get a response from Gemini."
        )
