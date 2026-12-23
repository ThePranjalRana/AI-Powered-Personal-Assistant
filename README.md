# AI-Powered Personal Assistant with Intelligent Agents

This is my internship project, where I developed a personal AI assistant that brings different AI-powered features together in one application.

The main idea behind this project is to make it easier for users to ask questions, understand documents, research topics, and get help with different tasks from a single place.

## Features

### 1. AI Chat
- Ask questions and get AI-generated responses.
- Supports formatted responses, including tables and lists.

### 2. Document Analysis
- Upload PDF, DOCX, and TXT files.
- Get summaries and useful information from uploaded documents.

### 3. AI Research
- Search for information on different topics.
- Generate research-based responses with relevant sources.

### 4. AI Agents
The application includes four specialized agents:

- **Question Agent:** Helps answer user questions.
- **Document Agent:** Helps with document-related tasks.
- **Research Agent:** Assists with researching topics.
- **Automation Agent:** Helps plan tasks and suggests ways to organize work.

## Technologies Used

**Frontend**
- React.js
- Vite
- JavaScript
- HTML and CSS

**Backend**
- Python
- FastAPI
- Google Gemini API
- DDGS for web search

**Other Libraries**
- React Markdown
- Remark GFM
- PyPDF
- Python-docx

## Project Structure

```text
AI-Personal-Assistant/
│
├── backend/
│   ├── main.py
│   ├── chat.py
│   ├── documents.py
│   ├── research.py
│   ├── agents.py
│   ├── check_models.py
│   └── .env
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## How to Run the Project

### 1. Clone the Repository

```bash
git clone https://github.com/ThePranjalRana/AI-Powered-Personal-Assistant.git
cd AI-Personal-Assistant
```

### 2. Backend Setup

Create and activate a Python virtual environment:

```bash
python -m venv .venv
```

On Windows:

```powershell
.venv\Scripts\activate
```

Install the required Python packages:

```bash
pip install fastapi uvicorn python-dotenv google-genai ddgs pypdf python-docx python-multipart
```

Create a `.env` file inside the `backend` folder and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Start the backend:

```bash
python -m uvicorn backend.main:app --reload --port 8000
```

The backend will run at:

`http://127.0.0.1:8000`

You can also visit the API documentation at:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed in the terminal to use the application.

## API Endpoints

| Endpoint | Purpose |
|---|---|
| `/chat` | AI chat |
| `/analyze-document` | Document analysis |
| `/research` | AI research |
| `/agent` | AI agent functionality |

## About the Project

Working on this project helped me gain practical experience with frontend development, backend development, API integration, and working with AI models.

It also gave me an opportunity to understand how different components can work together to build an AI-powered application.

## Developer

**Pranjal Rana**

GitHub: [ThePranjalRana](https://github.com/ThePranjalRana)