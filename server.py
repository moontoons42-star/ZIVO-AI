import json
import os
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

load_dotenv()
app = FastAPI(title="ZIVO AI", version="0.2.0")


class InsightRequest(BaseModel):
    prompt: str = Field(default="Summarize this dataset and suggest useful dashboard metrics.", max_length=1000)
    columns: list[str] = Field(default_factory=list, max_length=100)
    sample_rows: list[dict[str, Any]] = Field(default_factory=list, max_length=20)
    row_count: int = Field(default=0, ge=0)


class ChatMessage(BaseModel):
    role: str = Field(pattern="^(user|assistant)$")
    content: str = Field(min_length=1, max_length=12000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)
    system_instruction: str = Field(default="You are ZIVO AI, a helpful, accurate general-purpose AI assistant.", max_length=2000)


class DashboardRequest(BaseModel):
    prompt: str = Field(min_length=5, max_length=3000)
    columns: list[str] = Field(default_factory=list, max_length=100)
    sample_rows: list[dict[str, Any]] = Field(default_factory=list, max_length=20)
    theme: str = Field(default="dark", pattern="^(dark|light)$")


def configured_provider():
    provider = os.getenv("AI_PROVIDER", "gemini").lower()
    if provider not in ("openai", "gemini"):
        raise HTTPException(status_code=400, detail="AI_PROVIDER must be openai or gemini.")
    if provider == "gemini" and not os.getenv("GEMINI_API_KEY"):
        raise HTTPException(status_code=503, detail="Gemini is selected but GEMINI_API_KEY is not configured on the server.")
    if provider == "openai" and not os.getenv("OPENAI_API_KEY"):
        raise HTTPException(status_code=503, detail="OpenAI is selected but OPENAI_API_KEY is not configured on the server.")
    return provider


def ask_model(prompt: str, system_instruction: str = ""):
    provider = configured_provider()
    full_prompt = (system_instruction.strip() + "\n\n" + prompt).strip()
    try:
        if provider == "gemini":
            from google import genai
            client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
            response = client.models.generate_content(
                model=os.getenv("GEMINI_MODEL", "gemini-2.5-flash"),
                contents=full_prompt,
            )
            answer = response.text or ""
        else:
            from openai import OpenAI
            client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
            response = client.responses.create(
                model=os.getenv("OPENAI_MODEL", "gpt-4.1-mini"),
                input=full_prompt,
            )
            answer = response.output_text or ""
        if not answer.strip():
            raise HTTPException(status_code=502, detail="The AI provider returned an empty response.")
        return provider, answer
    except HTTPException:
        raise
    except Exception as exc:
        # Do not return provider request details or credentials to the browser.
        raise HTTPException(status_code=502, detail=f"AI provider request failed ({type(exc).__name__}). Check server logs and provider configuration.")


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "ZIVO AI", "version": "0.2.0"}


@app.get("/api/capabilities")
def capabilities():
    provider = os.getenv("AI_PROVIDER", "gemini").lower()
    key_name = "GEMINI_API_KEY" if provider == "gemini" else "OPENAI_API_KEY"
    return {
        "chat": True,
        "dashboard_spec_generation": True,
        "data_insights": True,
        "provider": provider,
        "provider_configured": bool(os.getenv(key_name)),
        "file_formats_currently_parsed_in_browser": ["csv", "json", "xls", "xlsx", "txt"],
        "audio_video_uploads": False,
        "note": "Chat and dashboard generation require a configured server-side AI provider. Browser-parsed file support is limited to the formats listed."
    }


@app.post("/api/chat")
def chat(body: ChatRequest):
    transcript = "\n".join(
        f"{message.role.upper()}: {message.content}" for message in body.messages
    )
    provider, answer = ask_model(
        "Continue this conversation. Answer the latest user message, using earlier turns as context.\n\n" + transcript,
        body.system_instruction,
    )
    return {"provider": provider, "message": answer}


@app.post("/api/dashboard/generate")
def generate_dashboard(body: DashboardRequest):
    data_context = (
        f"\nAvailable data columns: {body.columns}\nSample data rows: {body.sample_rows}"
        if body.columns else "\nNo dataset was supplied; use clearly labelled illustrative sample data only."
    )
    instruction = (
        "You are ZIVO AI's dashboard specification generator. Return ONLY valid JSON, no Markdown. "
        "Create a useful editable dashboard specification. Schema: "
        '{"title":"string","description":"string","theme":"dark or light",'
        '"layout":"grid","kpis":[{"label":"string","value":"string","change":"string"}],'
        '"charts":[{"title":"string","type":"bar|line|pie|doughnut|area","labels":["string"],'
        '"datasets":[{"label":"string","data":[number]}]}],'
        '"table":{"title":"string","columns":["string"],"rows":[["string"]]}}. '
        "Use only values supported by supplied data. If no data is supplied, label all generated values as illustrative."
    )
    provider, answer = ask_model(
        f"User dashboard request: {body.prompt}\nPreferred theme: {body.theme}{data_context}",
        instruction,
    )
    try:
        cleaned = answer.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[1].rsplit("```", 1)[0].strip()
        spec = json.loads(cleaned)
        if not isinstance(spec, dict) or not isinstance(spec.get("charts", []), list):
            raise ValueError("Unexpected dashboard schema")
    except (ValueError, TypeError):
        raise HTTPException(status_code=502, detail="The AI returned an invalid dashboard specification. Please retry with a simpler request.")
    return {"provider": provider, "dashboard": spec}


@app.post("/api/ai/generate")
def generate_insights(body: InsightRequest):
    prompt = (
        "Analyze only the supplied dataset sample. Never invent totals, averages, or facts "
        "that cannot be calculated from the supplied data. If the sample is insufficient, say so. "
        "Give concise insights and recommend chart types.\n\n"
        f"User request: {body.prompt}\nTotal rows: {body.row_count}\n"
        f"Columns: {body.columns}\nSample rows: {body.sample_rows}\n"
        "Use headings: Overview, Interesting patterns, Suggested charts, Caveats."
    )
    provider, answer = ask_model(prompt, "You are ZIVO AI, a careful data analyst.")
    return {"provider": provider, "insights": answer}


@app.get("/")
def home():
    return FileResponse("static/index.html")


app.mount("/static", StaticFiles(directory="static"), name="static")
