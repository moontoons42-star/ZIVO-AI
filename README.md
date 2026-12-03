# ZIVO AI

AI-assisted interactive analytics dashboard builder, deployed as a Cloudflare Worker with static assets.

## Deploy to Cloudflare Workers

The repository includes `worker.js` and `wrangler.jsonc`. Connect this GitHub repository to Cloudflare Workers & Pages and use:

- Build command: leave empty
- Deploy command: `npx wrangler deploy`
- Root directory: `/`

The Worker serves the frontend assets and handles `/health` and `/api/dashboard` on the same origin.

## Configure the OpenAI key securely

In Cloudflare, open **Workers & Pages → zivo-ai → Settings → Variables and Secrets → Add**. Create a secret:

- Name: `OPENAI_API_KEY`
- Value: your newly created OpenAI API key

Optionally add a text variable named `OPENAI_MODEL` with value `gpt-4o-mini`.

Never put the API key in GitHub, frontend code, or chat messages. If a key has been exposed, revoke it and create a replacement before using it.

## Current features

- Browser-side CSV, XLSX, XLS and JSON parsing.
- Interactive KPI cards, charts, filters and table preview.
- Cloudflare Worker dashboard API with local analytics fallback.
- Optional OpenAI-powered chart planning.
- Browser-local saved dashboards.

## API

- `GET /health` — reports service and whether an OpenAI secret is configured.
- `POST /api/dashboard` — accepts JSON with `rows` (array of objects) and `prompt`; returns metrics and chart data.

Example request:

```json
{
  "prompt": "Show total revenue by region",
  "rows": [
    {"region": "North", "revenue": 120},
    {"region": "South", "revenue": 95}
  ]
}
```

## MVP limits and privacy

- Dashboard requests are limited to 20,000 rows and 100 columns.
- The browser parses the uploaded file and sends the row data to this Worker for analysis.
- When OpenAI is configured, only the column schema and up to five sample rows are sent to OpenAI for chart planning; the full dataset is not sent to OpenAI.
- Do not upload confidential or sensitive data unless you have verified that your deployment, access controls and data-handling requirements are suitable.
- Saved dashboards remain in the current browser's local storage; they are not shared across devices.
- This MVP has no login, team permissions, persistent server database or production-grade abuse controls.
- OpenAI API usage is billed separately by OpenAI; Cloudflare's free plan does not make model usage free.

## Legacy Python prototype

`backend/main.py` is retained as an optional local FastAPI prototype. The deployed Cloudflare Worker does not run Python.
