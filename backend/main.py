from fastapi import FastAPI, UploadFile, File, HTTPException, Request, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import os
import sys
import uuid
from dotenv import load_dotenv
from sqlalchemy.orm import Session

# Add current directory to sys.path to fix imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from rag import RAGChatbot
from database import init_db, get_db, ChatHistory

load_dotenv()

app = FastAPI(title="DocuChat AI API")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with specific origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Database
init_db()

# Initialize RAG Chatbot
chatbot = RAGChatbot()

class ChatRequest(BaseModel):
    question: str
    session_id: str = None

@app.get("/api/health")
async def root():
    return {"message": "DocuChat AI API is running"}

@app.post("/api/upload")
async def upload_document(file: UploadFile = File(...)):
    if not file.filename.endswith(('.pdf', '.txt')):
        raise HTTPException(status_code=400, detail="Only PDF and TXT files are supported")
    
    try:
        # Save temp file
        file_location = f"temp_{file.filename}"
        with open(file_location, "wb+") as file_object:
            file_object.write(file.file.read())
        
        # Process document
        num_docs = chatbot.ingest_document(file_location)
        
        # Cleanup
        os.remove(file_location)
        
        return {"message": "Document processed successfully", "chunks": num_docs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat(request: ChatRequest, db: Session = Depends(get_db)):
    try:
        session_id = request.session_id or str(uuid.uuid4())
        response = chatbot.ask(request.question)
        
        # Save to DB
        chat_entry = ChatHistory(
            session_id=session_id,
            user_message=request.question,
            bot_response=response
        )
        db.add(chat_entry)
        db.commit()
        
        return {"response": response, "session_id": session_id}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# Webhook for WhatsApp (Simulation)
@app.post("/whatsapp")
async def whatsapp_webhook(request: Request, db: Session = Depends(get_db)):
    # This is a stub for a WhatsApp webhook.
    # In a real scenario, you'd parse the incoming JSON from Twilio/Meta.
    body = await request.json()
    print(f"Received WhatsApp message: {body}")
    # Simulate processing
    user_msg = body.get("message", "")
    sender_id = body.get("sender", "unknown")
    
    if user_msg:
        bot_response = chatbot.ask(user_msg)
        
        # Save to DB
        chat_entry = ChatHistory(
            session_id=f"whatsapp_{sender_id}",
            user_message=user_msg,
            bot_response=bot_response
        )
        db.add(chat_entry)
        db.commit()
        
        return {"status": "success", "reply": bot_response}
    return {"status": "ignored", "reason": "no message found"}

# Webhook for Telegram (Simulation)
@app.post("/telegram")
async def telegram_webhook(request: Request, db: Session = Depends(get_db)):
    # This is a stub for a Telegram webhook.
    body = await request.json()
    print(f"Received Telegram message: {body}")
    
    user_msg = body.get("message", {}).get("text", "")
    chat_id = body.get("message", {}).get("chat", {}).get("id", "unknown")

    if user_msg:
        bot_response = chatbot.ask(user_msg)
        
        # Save to DB
        chat_entry = ChatHistory(
            session_id=f"telegram_{chat_id}",
            user_message=user_msg,
            bot_response=bot_response
        )
        db.add(chat_entry)
        db.commit()

        return {"status": "success", "reply": bot_response}

    return {"status": "success"}

# Mount static files (Frontend)
frontend_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../frontend")
if os.path.exists(frontend_path):
    app.mount("/", StaticFiles(directory=frontend_path, html=True), name="static")
