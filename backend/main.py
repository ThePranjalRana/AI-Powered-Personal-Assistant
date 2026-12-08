from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.chat import router as chat_router
from backend.documents import router as documents_router
from backend.research import router as research_router
from backend.agents import router as agents_router

app = FastAPI(
    title="AI Personal Assistant",
    description="An AI assistant powered by intelligent agents",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {
        "message": "AI Personal Assistant is running!",
        "status": "success"
    }
app.include_router(chat_router)
app.include_router(documents_router)
app.include_router(research_router)
app.include_router(agents_router)