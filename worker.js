const APP_NAME = "ZIVO AI API";
const MAX_ROWS = 20000;
const MAX_COLUMNS = 100;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,OPTIONS",
      "access-control-allow-headers": "Content-Type"
    }
  });
}

function isNumber(value) {
  return value !== null && value !== "" && Number.isFinite(Number(value));
}

function profile(rows, columns) {
  return columns.map(name => {
    const values = rows.map(row => row[name]);
    const present = values.filter(v => v !== null && v !== "");
    const numeric = present.length > 0 && present.every(isNumber);
    return {
      name,
      type: numeric ? "number" : "category",
      missing: values.filter(v => v === null || v === "").length,
      unique: new Set(values.map(v => String(v))).size
    };
  });
}

function aggregate(rows, x, y, aggregation) {
  const groups = new Map();
  for (const row of rows) {
    const key = String(row[x] ?? "Unknown");
    if (!groups.has(key)) groups.set(key, { count: 0, total: 0 });
    const item = groups.get(key);
    item.count += 1;
    if (y && isNumber(row[y])) item.total += Number(row[y]);
  }
  const entries = [...groups.entries()].map(([label, item]) => [
    label,
    aggregation === "sum" ? item.total :
      aggregation === "mean" ? (item.count ? item.total / item.count : 0) :
      item.count
  ]);
  entries.sort((a, b) => b[1] - a[1]);
  return entries.slice(0, 20);
}

function fallbackSpecs(schema) {
  const category = schema.find(c => c.type === "category")?.name;
  const numeric = schema.find(c => c.type === "number")?.name;
  const specs = [];
  if (category) {
    specs.push({ title: `Records by ${category}`, type: "bar", x: category, y: null, aggregation: "count" });
  }
  if (category && numeric) {
    specs.push({ title: `Total ${numeric} by ${category}`, type: "bar", x: category, y: numeric, aggregation: "sum" });
    specs.push({ title: `Average ${numeric} by ${category}`, type: "line", x: category, y: numeric, aggregation: "mean" });
  } else if (numeric) {
    specs.push({ title: `Distribution of ${numeric}`, type: "bar", x: numeric, y: null, aggregation: "count" });
  }
  return specs.slice(0, 4);
}

async function aiSpecs(prompt, schema, sample, env) {
  const system = "You design useful data dashboards. Return JSON with a charts array. Each chart has title, type, x, y, aggregation. type must be bar, line, pie, or doughnut. x and y must be exact schema column names; y may be null. aggregation must be count, sum, or mean. Return 2 to 4 charts and never invent columns.";
  const user = JSON.stringify({ request: prompt, schema, sample_rows: sample });
  const names = new Set(schema.map(c => c.name));
  function validate(content) {
    if (typeof content !== "string") return null;
    const parsed = JSON.parse(content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim());
    const charts = (parsed.charts || []).filter(c => c && names.has(c.x) && (c.y == null || names.has(c.y))).slice(0,4);
    if (!charts.length) return null;
    return charts.map(c => ({
      title:String(c.title || "Data overview").slice(0,100),
      type:["bar","line","pie","doughnut"].includes(c.type)?c.type:"bar",
      x:c.x, y:c.y || null,
      aggregation:["count","sum","mean"].includes(c.aggregation)?c.aggregation:"count"
    }));
  }
  let openaiError = null;
  if (env.OPENAI_API_KEY) {
    try {
      const response=await fetch("https://api.openai.com/v1/chat/completions",{
        method:"POST",
        headers:{"authorization":`Bearer ${env.OPENAI_API_KEY}`,"content-type":"application/json"},
        body:JSON.stringify({model:env.OPENAI_MODEL||"gpt-4o-mini",response_format:{type:"json_object"},temperature:0.2,messages:[{role:"system",content:system},{role:"user",content:user}]})
      });
      if(response.ok){const body=await response.json();const specs=validate(body.choices?.[0]?.message?.content||"");if(specs)return {specs,error:null,engine:"openai"};openaiError="OpenAI returned no usable chart specifications.";}
      else openaiError=`OpenAI HTTP ${response.status}: ${(await response.text()).slice(0,220)}`;
    } catch(e){openaiError=String(e?.message||e).slice(0,180);}
  }
  if(env.AI){
    try{
      const result=await env.AI.run("@cf/google/gemma-4-26b-a4b-it",{messages:[{role:"system",content:system},{role:"user",content:user}],max_tokens:900,temperature:0.2});
      const specs=validate(result?.response||result?.choices?.[0]?.message?.content||"");
      if(specs)return {specs,error:null,engine:"cloudflare-workers-ai"};
      return {specs:null,error:"Cloudflare Workers AI returned no usable chart plan."+(openaiError?" "+openaiError:"")};
    }catch(e){return {specs:null,error:"Cloudflare Workers AI: "+String(e?.message||e).slice(0,180)+(openaiError?" | "+openaiError:"")};}
  }
  return {specs:null,error:openaiError||"No AI provider is configured."};
}

async function chat(request, env) {
  if (!env.AI) return json({error:"ZIVO AI chat is not configured on the server yet."},503);
  let body;
  try { body=await request.json(); } catch { return json({error:"Send a valid JSON request."},400); }
  const incoming=Array.isArray(body.messages)?body.messages:[];
  const messages=incoming.slice(-16).filter(m=>
    m && ["user","assistant"].includes(m.role) && typeof m.content==="string"
  ).map(m=>({role:m.role,content:m.content.slice(0,6000)}));
  if (!messages.length || messages[messages.length-1].role!=="user") return json({error:"Enter a message first."},400);
  try {
    const result=await env.AI.run("@cf/google/gemma-4-26b-a4b-it",{
      messages:[
        {role:"system",content:"You are ZIVO, a helpful, clear, capable AI assistant. Answer naturally and accurately. Use Markdown when useful. If you are unsure, say so. Do not claim to have performed actions you have not performed."},
        ...messages
      ],
      max_tokens:1200,
      temperature:0.65
    });
    const reply=result?.response||result?.choices?.[0]?.message?.content;
    if(typeof reply!=="string"||!reply.trim()) return json({error:"The AI model returned an empty response. Please try again."},502);
    return json({reply:reply.trim(),engine:"cloudflare-workers-ai"});
  } catch(error) {
    return json({error:"ZIVO AI could not complete this request: "+String(error?.message||error).slice(0,240)},502);
  }
}
async function dashboard(request, env) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Send a valid JSON request." }, 400);
  }

  const rows = body.rows;
  if (!Array.isArray(rows) || rows.length === 0) {
    return json({ error: "Upload a data file with at least one row first." }, 400);
  }
  if (rows.length > MAX_ROWS) {
    return json({ error: `This free MVP supports up to ${MAX_ROWS.toLocaleString()} rows per dashboard request.` }, 413);
  }

  const columns = Object.keys(rows[0] || {});
  if (!columns.length || columns.length > MAX_COLUMNS) {
    return json({ error: `Use between 1 and ${MAX_COLUMNS} columns.` }, 400);
  }

  const safeRows = rows.map(row => {
    const clean = {};
    for (const col of columns) clean[col] = row?.[col] ?? null;
    return clean;
  });
  const schema = profile(safeRows, columns);
  const prompt = String(body.prompt || "Create a useful overview dashboard").slice(0, 2000);
  const aiResult = await aiSpecs(prompt, schema, safeRows.slice(0, 5), env);
  const aiCharts = aiResult.specs;
  const specs = aiCharts || fallbackSpecs(schema);

  const charts = specs.map(spec => {
    let entries;
    if (spec.y && ["sum", "mean"].includes(spec.aggregation)) {
      const usable = safeRows.filter(row => row[spec.x] != null && isNumber(row[spec.y]));
      entries = aggregate(usable, spec.x, spec.y, spec.aggregation);
    } else if (schema.find(c => c.name === spec.x)?.type === "number") {
      const bins = new Map();
      for (const row of safeRows) {
        const value = Number(row[spec.x]);
        if (!Number.isFinite(value)) continue;
        const label = String(Math.round(value * 100) / 100);
        bins.set(label, (bins.get(label) || 0) + 1);
      }
      entries = [...bins.entries()].sort((a, b) => b[1] - a[1]).slice(0, 20);
    } else {
      entries = aggregate(safeRows, spec.x, null, "count");
    }

    return {
      title: spec.title,
      type: spec.type,
      labels: entries.map(entry => entry[0]),
      values: entries.map(entry => Number(entry[1].toFixed(3)))
    };
  });

  const numeric = schema.filter(c => c.type === "number");
  const metrics = [
    { label: "Records", value: safeRows.length },
    { label: "Columns", value: columns.length },
    { label: "Missing values", value: schema.reduce((n, c) => n + c.missing, 0) },
    { label: "Numeric fields", value: numeric.length }
  ];

  for (const col of numeric.slice(0, 3)) {
    const total = safeRows.reduce((sum, row) =>
      sum + (isNumber(row[col.name]) ? Number(row[col.name]) : 0), 0);
    metrics.push({ label: `Total ${col.name}`, value: Number(total.toFixed(2)) });
  }

  return json({
    title: prompt.slice(0, 100),
    ai_generated: Boolean(aiCharts),
    ai_configured: Boolean(env.OPENAI_API_KEY || env.AI),
    ai_error: aiResult.error,
    engine: aiCharts ? (aiResult.engine || "ai") : "local-fallback",
    metrics,
    charts,
    row_count: safeRows.length,
    schema
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET,POST,OPTIONS",
          "access-control-allow-headers": "Content-Type"
        }
      });
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", service: APP_NAME, ai_configured: Boolean(env.OPENAI_API_KEY) });
    }
    if (url.pathname === "/api/chat" && request.method === "POST") return chat(request, env);\n    if (url.pathname === "/api/dashboard" && request.method === "POST") {
      return dashboard(request, env);
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "API route not found." }, 404);
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("ZIVO AI is running.", { headers: { "content-type": "text/plain" } });
  }
};
