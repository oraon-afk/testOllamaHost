import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from langchain_ollama import ChatOllama
from langchain_core.messages import SystemMessage, HumanMessage

MODEL_NAME = os.getenv("OLLAMA_MODEL", "llama3.2:latest")

app = FastAPI(
    title="Ask Anything API Node",
    description="Cyberpunk LangChain backend chatbot endpoint communicating with local Ollama Llama 3.2 model.",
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

# Initialize LangChain ChatOllama connection to the hosted Ollama instance via ngrok tunnel
try:
    llm = ChatOllama(
        model=MODEL_NAME,
        base_url="https://catatonic-dividable-random.ngrok-free.dev",
        temperature=0.7
    )
except Exception as e:
    print(f"Error initializing ChatOllama: {e}")
    llm = None

class ChatRequest(BaseModel):
    message: str

class ChatResponse(BaseModel):
    response: str

@app.post("/api/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    if not llm:
        raise HTTPException(
            status_code=500, 
            detail="LLM Service Node not initialized. Ensure local Ollama instance is active."
        )
    
    user_input = request.message.strip()
    if not user_input:
        raise HTTPException(status_code=400, detail="Empty request payload.")
    
    try:
        # Prompt sequence maintaining the cyberpunk grid aesthetic
        messages = [
            SystemMessage(content=(
                "You are the 'Oracle' chatbot assistant. "
                "You run inside a sleek, futuristic, dystopian dark terminal with cyan and purple neon glow accents. "
                "Keep your replies concise, engaging, and in line with a cybernetic, digital grid environment. "
                "Do not use markdown formatting or markdown code blocks unless specifically requested. "
                "Focus on clarity and maintain your cyberpunk persona."
            )),
            HumanMessage(content=user_input)
        ]
        
        # Invoke Ollama LLM model through LangChain
        response = llm.invoke(messages)
        
        return ChatResponse(response=response.content)
        
    except Exception as e:
        print(f"LangChain integration failure: {e}")
        raise HTTPException(
            status_code=500, 
            detail=f"LangChain execution failure on model query: {str(e)}"
        )

@app.get("/api/health")
async def health_check():
    """
    Utility endpoint to verify connection with the hosted Ollama node.
    """
    status = "healthy" if llm is not None else "degraded"
    return {
        "status": status,
        "model": MODEL_NAME,
        "provider": "ollama",
        "url": "https://catatonic-dividable-random.ngrok-free.dev"
    }
