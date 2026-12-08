
from pathlib import Path
from dotenv import load_dotenv
from google import genai
import os

env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(env_path)

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("API key not found. Check your backend/.env file.")
else:
    client = genai.Client(api_key=api_key)

    print("\nAvailable Gemini models:\n")

    for model in client.models.list():
        print(model.name)
