from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from backend.schemas.chat import ChatRequest
from backend.services.llm_service import generate_response


app = FastAPI(
    title="AI LLM Learning API",
    description="API for integrating multiple LLM providers",
    version="1.0.0"
)


# React frontend configuration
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
        "message": "AI LLM Learning API is running!"
    }


@app.post("/api/chat")
def chat(request: ChatRequest):

    result = generate_response(
        prompt=request.prompt,
        provider=request.provider,
        model=request.model
    )

    if not result["success"]:
        raise HTTPException(
            status_code=502,
            detail=result
        )

    return {
        "success": True,
        "provider": request.provider,
        "model": request.model,
        "prompt": request.prompt,
        "response": result["data"]
    }