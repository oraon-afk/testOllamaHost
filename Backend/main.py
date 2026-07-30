import os
import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

MODEL_NAME = os.getenv("OLLAMA_MODEL", "llama3.2")
OLLAMA_URL = "https://trifle-pointer-unplug.ngrok-free.dev/api/generate"

app = FastAPI(
    title="Ask Anything API Node",
    description="Cyberpunk backend chatbot endpoint communicating with hosted Ollama model.",
    version="1.0.0"
)

# Enable CORS (Cross-Origin Resource Sharing) for the Angular Frontend application
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:4200",
        "https://chatter-wheat-two.vercel.app"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    user_input = request.message.strip()
    if not user_input:
        raise HTTPException(status_code=400, detail="Empty request payload.")
    
    try:
        # Request body formatted exactly as specified:
        # { "model": "llama3.2", "prompt": "...", "stream": false }
        payload = {
            "model": MODEL_NAME,
            "prompt": user_input,
            "stream": False
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(OLLAMA_URL, json=payload)
            response.raise_for_status()
            response_json = response.json()
            
        bot_response = response_json.get("response", "")
        return ChatResponse(response=bot_response)
        
    except httpx.HTTPStatusError as e:
        print(f"Ollama integration failure (HTTP status error): {e}")
        raise HTTPException(
            status_code=e.response.status_code, 
            detail=f"Ollama service error: {e.response.text}"
        )
    except Exception as e:
        print(f"Ollama integration failure: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"Ollama execution failure on model query: {str(e)}"
        )

@app.get("/api/health")
async def health_check():
    """
    Utility endpoint to verify connection with the hosted Ollama node.
    """
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            # Simple check to see if the host answers
            response = await client.get("https://trifle-pointer-unplug.ngrok-free.dev/")
            status = "healthy" if response.status_code < 500 else "degraded"
    except Exception:
        status = "degraded"
        
    return {
        "status": status,
        "model": MODEL_NAME,
        "provider": "ollama",
        "url": OLLAMA_URL
    }
