from pydantic import BaseModel, Field


class ChatRequest(BaseModel): # This defines the data React will send to FastAPI.
    prompt: str = Field(min_length=1)
    provider: str = "gemini"
    model: str = "gemini-3.5-flash-lite"