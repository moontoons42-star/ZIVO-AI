# ZIVO AI

ZIVO AI is a chat-first AI workspace with a FastAPI backend.

## Current implementation

- Responsive chat-first interface.
- General multi-turn AI conversations through POST /api/chat.
- AI provider selection: Gemini (default) or OpenAI.
- Dataset insights through POST /api/ai/generate.
- Health and capability endpoints.
- Browser-side file parsing currently supports CSV, XLS/XLSX, JSON and plain text.
- Browser-local conversation history.

## Run locally

1. Install Python 3.10 or newer.
2. Install dependencies with: pip install -r requirements.txt
3. Copy .env.example to .env and add a Gemini or OpenAI API key.
4. Start the backend with: uvicorn server:app --reload
5. Open http://127.0.0.1:8000.

## API routes

- GET /api/health
- GET /api/capabilities
- POST /api/chat — body: {"messages":[{"role":"user","content":"Hello"}]}
- POST /api/ai/generate — dataset analysis.

## Important limitations

GitHub Pages serves static files only; it cannot run FastAPI. For live AI, deploy server.py to a Python-capable host and enter that backend URL in ZIVO Settings. Keep API keys in backend environment variables only; never put them in frontend code or GitHub.

This is an incremental implementation, not the complete product specification. Authentication, cloud-synced chat history, PDF/Word/PowerPoint/image extraction, a fully editable dashboard builder, secure user-managed API integrations, scheduled automation and admin management are not implemented yet. Browser-side parsing is limited to CSV, XLS/XLSX, JSON and text. Free API and hosting quotas can change.
