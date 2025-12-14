# DocuChat AI - Intelligent RAG Bot

A premium, AI-powered conversational agent capable of answering questions from uploaded documents (PDF/TXT) using Retrieval-Augmented Generation (RAG).

## Features
- **RAG Powered**: Upload documents and chat with them.
- **Conversational Memory**: Remembers context within a session.
- **Multi-Platform Ready**: Webhooks for WhatsApp and Telegram integration.
- **Persistent History**: Chat logs are saved to a SQLite database (simulating PostgreSQL).
- **Premium UI**: Modern, glassmorphism-inspired interface.

## Tech Stack
- **Backend**: FastAPI, LangChain, ChromaDB, SQLAlchemy, SQLite.
- **Frontend**: HTML5, CSS3 (Glassmorphism), Vanilla JS.
- **AI**: OpenAI GPT-3.5-turbo, OpenAI Embeddings.

## Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   pip install -r backend/requirements.txt
   ```
3. Set up environment variables:
   - Copy `backend/.env.example` to `backend/.env`
   - Add your `OPENAI_API_KEY`
4. Run the backend:
   ```bash
   cd backend
   uvicorn main:app --reload
   ```
5. Open `frontend/index.html` in your browser.

## API Endpoints
- `POST /api/upload`: Upload PDF/TXT files.
- `POST /api/chat`: Chat with the bot.
- `POST /whatsapp`: Webhook for WhatsApp.
- `POST /telegram`: Webhook for Telegram.
