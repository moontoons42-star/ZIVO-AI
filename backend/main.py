import io
import json
import os
import uuid
from typing import Any

import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from openai import OpenAI
from pydantic import BaseModel, Field

load_dotenv()

APP_NAME = "ZIVO AI API"
MAX_FILE_BYTES = int(os.getenv("MAX_FILE_BYTES", str(20 * 1024 * 1024)))
OPENAI_MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
datasets: dict[str, pd.DataFrame] = {}

app = FastAPI(title=APP_NAME, version="0.1.0")
allowed_origins = os.getenv("CORS_ORIGINS", "*").split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in allowed_origins],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


class DashboardRequest(BaseModel):
    dataset_id: str
    prompt: str = Field(default="Create a useful overview dashboard", max_length=2000)


def clean_value(value: Any) -> Any:
    if pd.isna(value):
        return None
    if hasattr(value, "item"):
        value = value.item()
    if hasattr(value, "isoformat"):
        return value.isoformat()
    if isinstance(value, (str, int, float, bool)) or value is None:
        return value
    return str(value)


def load_dataframe(filename: str, raw: bytes) -> pd.DataFrame:
    suffix = filename.lower().rsplit(".", 1)[-1] if "." in filename else ""
    try:
        if suffix == "csv":
            frame = pd.read_csv(io.BytesIO(raw))
        elif suffix in {"xlsx", "xls"}:
            frame = pd.read_excel(io.BytesIO(raw))
        elif suffix == "json":
            parsed = json.loads(raw.decode("utf-8-sig"))
            if isinstance(parsed, dict):
                parsed = parsed.get("data", parsed.get("records"))
            if not isinstance(parsed, list):
                raise ValueError("JSON must contain an array of row objects.")
            frame = pd.DataFrame(parsed)
        else:
            raise HTTPException(415, "Supported formats: CSV, XLSX, XLS and JSON.")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(400, f"Could not read this file: {exc}") from exc

    if frame.empty or len(frame.columns) == 0:
        raise HTTPException(400, "The uploaded file has no tabular data.")
    if len(frame) > 250_000 or len(frame.columns) > 150:
        raise HTTPException(413, "This MVP supports up to 250,000 rows and 150 columns.")
    frame.columns = [str(column) for column in frame.columns]
    return frame


def column_profile(frame: pd.DataFrame) -> list[dict[str, Any]]:
    profile = []
    for name in frame.columns:
        series = frame[name]
        numeric = pd.api.types.is_numeric_dtype(series)
        profile.append({
            "name": name,
            "type": "number" if numeric else "category",
            "missing": int(series.isna().sum()),
            "unique": int(series.nunique(dropna=True)),
        })
    return profile


def ask_ai(prompt: str, frame: pd.DataFrame) -> list[dict[str, str]] | None:
    if not OPENAI_API_KEY:
        return None
    profile = column_profile(frame)
    sample = frame.head(5).astype(object).where(pd.notna(frame.head(5)), None).to_dict(orient="records")
    instructions = (
        "You design analytics dashboards. Return only JSON with a 'charts' array. "
        "Each chart must have title, type, x, y, aggregation. "
        "type must be bar, line, pie, doughnut, or scatter. "
        "x and y must be exact column names from the supplied schema. "
        "aggregation must be count, sum, or mean. Use count when y is null or categorical. "
        "Choose 2 to 4 useful charts, do not invent columns, and prioritize the user's request."
    )
    payload = {"user_request": prompt, "schema": profile, "sample_rows": sample}
    try:
        client = OpenAI(api_key=OPENAI_API_KEY)
        response = client.chat.completions.create(
            model=OPENAI_MODEL,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": instructions},
                {"role": "user", "content": json.dumps(payload, default=str)},
            ],
            temperature=0.2,
        )
        result = json.loads(response.choices[0].message.content or "{}")
        charts = result.get("charts", [])
        valid = []
        names = set(frame.columns)
        for chart in charts[:4]:
            if not isinstance(chart, dict):
                continue
            x, y = chart.get("x"), chart.get("y")
            kind = chart.get("type", "bar")
            aggregation = chart.get("aggregation", "count")
            if x not in names or (y is not None and y not in names):
                continue
            if kind not in {"bar", "line", "pie", "doughnut", "scatter"}:
                kind = "bar"
            if aggregation not in {"count", "sum", "mean"}:
                aggregation = "count"
            valid.append({
                "title": str(chart.get("title") or "Data overview")[:100],
                "type": kind, "x": x, "y": y, "aggregation": aggregation,
            })
        return valid or None
    except Exception:
        return None


def fallback_charts(frame: pd.DataFrame) -> list[dict[str, str]]:
    profile = column_profile(frame)
    categorical = next((c["name"] for c in profile if c["type"] == "category"), None)
    numeric = next((c["name"] for c in profile if c["type"] == "number"), None)
    charts = []
    if categorical:
        charts.append({"title": f"Records by {categorical}", "type": "bar",
                       "x": categorical, "y": None, "aggregation": "count"})
    if categorical and numeric:
        charts.append({"title": f"{numeric} by {categorical}", "type": "bar",
                       "x": categorical, "y": numeric, "aggregation": "sum"})
        charts.append({"title": f"{numeric} trend by {categorical}", "type": "line",
                       "x": categorical, "y": numeric, "aggregation": "mean"})
    elif numeric:
        charts.append({"title": f"Distribution of {numeric}", "type": "bar",
                       "x": numeric, "y": None, "aggregation": "count"})
    return charts[:4]


def build_chart(frame: pd.DataFrame, chart: dict[str, Any]) -> dict[str, Any]:
    x, y, aggregation = chart["x"], chart["y"], chart["aggregation"]
    working = frame[[x] + ([y] if y and y != x else [])].copy()
    working = working.dropna(subset=[x])
    if y and aggregation in {"sum", "mean"}:
        working[y] = pd.to_numeric(working[y], errors="coerce")
        working = working.dropna(subset=[y])
        grouped = working.groupby(x, dropna=False)[y]
        values = grouped.sum() if aggregation == "sum" else grouped.mean()
    elif pd.api.types.is_numeric_dtype(working[x]) and chart["type"] == "bar":
        bins = min(10, max(3, int(working[x].nunique())))
        bucket = pd.cut(working[x], bins=bins, duplicates="drop")
        values = bucket.value_counts().sort_index()
        return {"title": chart["title"], "type": chart["type"],
                "labels": [str(v) for v in values.index],
                "values": [int(v) for v in values.values]}
    else:
        values = working.groupby(x, dropna=False).size()
    values = values.sort_values(ascending=False).head(20)
    return {
        "title": chart["title"], "type": chart["type"],
        "labels": [str(clean_value(v)) for v in values.index],
        "values": [round(float(v), 3) if isinstance(v, (int, float)) else int(v) for v in values.values],
    }


@app.get("/health")
def health():
    return {"status": "ok", "service": APP_NAME, "ai_configured": bool(OPENAI_API_KEY)}


@app.post("/api/upload")
async def upload_data(file: UploadFile = File(...)):
    raw = await file.read(MAX_FILE_BYTES + 1)
    if len(raw) > MAX_FILE_BYTES:
        raise HTTPException(413, f"File exceeds the {MAX_FILE_BYTES // (1024 * 1024)} MB limit.")
    frame = load_dataframe(file.filename or "upload.csv", raw)
    dataset_id = str(uuid.uuid4())
    datasets[dataset_id] = frame
    preview = frame.head(10).astype(object).where(pd.notna(frame.head(10)), None)
    return {
        "dataset_id": dataset_id,
        "filename": file.filename,
        "rows": len(frame),
        "columns": len(frame.columns),
        "schema": column_profile(frame),
        "preview": preview.to_dict(orient="records"),
    }


@app.post("/api/dashboard")
def create_dashboard(request: DashboardRequest):
    frame = datasets.get(request.dataset_id)
    if frame is None:
        raise HTTPException(404, "Dataset not found. Upload the file again.")
    charts = ask_ai(request.prompt, frame)
    ai_used = charts is not None
    if not charts:
        charts = fallback_charts(frame)
    rendered = [build_chart(frame, chart) for chart in charts]
    numeric = frame.select_dtypes(include="number")
    metrics = [
        {"label": "Records", "value": int(len(frame))},
        {"label": "Columns", "value": int(len(frame.columns))},
        {"label": "Missing values", "value": int(frame.isna().sum().sum())},
        {"label": "Numeric fields", "value": int(len(numeric.columns))},
    ]
    for name in list(numeric.columns)[:3]:
        metrics.append({"label": f"Total {name}", "value": clean_value(numeric[name].sum())})
    return {
        "dataset_id": request.dataset_id,
        "title": request.prompt[:100] or "Your dashboard",
        "ai_generated": ai_used,
        "engine": "openai" if ai_used else "local-fallback",
        "metrics": metrics,
        "charts": rendered,
        "row_count": len(frame),
    }


@app.delete("/api/datasets/{dataset_id}")
def delete_dataset(dataset_id: str):
    if datasets.pop(dataset_id, None) is None:
        raise HTTPException(404, "Dataset not found.")
    return {"deleted": True}
