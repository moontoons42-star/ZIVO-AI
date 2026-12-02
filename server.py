import os
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

load_dotenv()
app = FastAPI(title="ZIVO AI", version="0.1.0")


class InsightRequest(BaseModel):
    prompt: str = Field(default="Summarize this dataset and suggest useful dashboard metrics.", max_length=1000)
    columns: list[str] = Field(default_factory=list, max_length=100)
    sample_rows: list[dict[str, Any]] = Field(default_factory=list, max_length=20)
    row_count: int = Field(default=0, ge=0)


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "ZIVO AI"}


@app.post("/api/ai/generate")
def generate_insights(body: InsightRequest):
    provider = os.getenv("AI_PROVIDER", "openai").lower()
    prompt = (
        "You are ZIVO AI, a careful data analyst. Analyze only the supplied dataset sample. "
        "Never invent totals, averages, or facts that cannot be calculated from the supplied data. "
        "If the sample is insufficient, say so. Give concise insights and recommend chart types.\n\n"
        f"User request: {body.prompt}\nTotal rows: {body.row_count}\n"
        f"Columns: {body.columns}\nSample rows: {body.sample_rows}\n"
        "Return plain text with headings: Overview, Interesting patterns, Suggested charts, Caveats."
    )
    try:
        if provider == "gemini":
            from google import genai
            key = os.getenv("GEMINI_API_KEY")
            if not key:
                raise HTTPException(status_code=400, detail="Add GEMINI_API_KEY to your .env file.")
            client = genai.Client(api_key=key)
            response = client.models.generate_content(
                model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"), contents=prompt
            )
            return {"provider": "gemini", "insights": response.text or "No response returned."}

        key = os.getenv("OPENAI_API_KEY")
        if not key:
            raise HTTPException(status_code=400, detail="Add OPENAI_API_KEY to your .env file.")
        from openai import OpenAI
        client = OpenAI(api_key=key)
        response = client.responses.create(
            model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"), input=prompt
        )
        return {"provider": "openai", "insights": response.output_text}
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"AI request failed: {str(exc)}")


@app.get("/")
def home():
    return FileResponse("static/index.html")


app.mount("/static", StaticFiles(directory="static"), name="static")
