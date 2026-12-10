(() => {
  const API = "/api/dashboard";
  const $ = (id) => document.getElementById(id);
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  async function create(payload) {
    const response = await fetch(API, {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Dashboard generation failed.");
    return data;
  }
  window.ZivoDashboard = {create};
  if (!["/dashboard.html","/dashboard"].includes(location.pathname)) return;
  const id = new URLSearchParams(location.search).get("id");
  let session;
  try { session = JSON.parse(localStorage.getItem("zivoDashboardSession:"+id) || "null"); } catch {}
  if (!session || !session.spec || !Array.isArray(session.rows)) {
    document.body.innerHTML = '<main class="missing"><h1>Dashboard unavailable</h1><p>This dashboard session could not be found on this device.</p><a href="/">Return to ZIVO</a></main>';
    return;
  }
  let rows = session.rows, spec = session.spec, charts = [], activeFilter = "";
  const root = $("dashboard-root");
  const fieldValues = (field) => [...new Set(rows.map(row => String(row[field] ?? "Unknown")))].slice(0,250);
  function filteredRows() { return activeFilter && spec.filters?.[0]?.field ? rows.filter(row => String(row[spec.filters[0].field] ?? "Unknown") === activeFilter) : rows; }
  function aggregate(items, field, method="sum") {
    const values = items.map(row => Number(row[field])).filter(Number.isFinite);
    if (method === "count") return items.length;
    if (!values.length) return 0;
    if (method === "avg") return values.reduce((a,b)=>a+b,0)/values.length;
    if (method === "min") return Math.min(...values);
    if (method === "max") return Math.max(...values);
    return values.reduce((a,b)=>a+b,0);
  }
  function grouped(items, widget) {
    const key = widget.groupBy || spec.dimensions?.[0] || Object.keys(rows[0]||{})[0];
    const groups = new Map();
    items.forEach(row => { const label=String(row[key] ?? "Unknown"); if(!groups.has(label))groups.set(label,[]);groups.get(label).push(row); });
    const entries=[...groups.entries()].map(([label,list])=>({label,value:aggregate(list,widget.field,widget.aggregation||"sum")})).sort((a,b)=>b.value-a.value).slice(0,Number(widget.limit)||16);
    return {key,entries};
  }
  function makeChart(canvas, widget, items) {
    const {entries}=grouped(items,widget);
    const type = ["bar","line","pie","doughnut","radar","polarArea","scatter"].includes(widget.chartType) ? widget.chartType : "bar";
    const plotData=type==="scatter"?items.map(row=>({x:Number(row[widget.groupBy]),y:Number(row[widget.field])})).filter(point=>Number.isFinite(point.x)&&Number.isFinite(point.y)):entries.map(x=>x.value);
    const chart = new Chart(canvas,{type,data:{labels:type==="scatter"?undefined:entries.map(x=>x.label),datasets:[{label:widget.title,data:plotData,backgroundColor:type==="line"?"rgba(133,166,198,.18)":entries.map((_,i)=>["#8da6bd","#b5c3d0","#71879d","#d0d8df","#52677d","#a2b3c3"][i%6]),borderColor:"#91a8bd",borderWidth:1.5,fill:type==="line",tension:.32}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:["pie","doughnut","polarArea"].includes(type),labels:{color:"var(--muted)"}},tooltip:{enabled:true}},scales:["pie","doughnut","polarArea"].includes(type)?{}:{x:{ticks:{color:"var(--muted)"},grid:{color:"rgba(130,145,160,.12)"}},y:{ticks:{color:"var(--muted)"},grid:{color:"rgba(130,145,160,.12)"}}}}});
    charts.push(chart);
  }
  function render() {
    charts.forEach(chart=>chart.destroy());charts=[];
    const data=filteredRows();
    const filters=spec.filters||[];
    const filterMarkup=filters.filter(f=>rows.some(r=>Object.hasOwn(r,f.field))).slice(0,1).map(f=>'<label>'+escape(f.label||f.field)+'<select id="dashboard-filter"><option value="">All</option>'+fieldValues(f.field).map(v=>'<option value="'+escape(v)+'">'+escape(v)+'</option>').join("")+'</select></label>').join("");
    const widgets=Array.isArray(spec.widgets)?spec.widgets:[];
    root.innerHTML='<header class="dash-top"><div class="dash-brand"><span class="brand-symbol">Z</span><div><strong>'+escape(spec.title||"ZIVO Dashboard")+'</strong><small>'+escape(spec.subtitle||"Interactive analysis")+'</small></div></div><nav><button id="dash-save">Save</button><button id="dash-export">Export</button><button id="dash-fullscreen">Full screen</button><a href="/">Close</a></nav></header><main class="dash-main"><div class="dash-intro"><div><div class="eyebrow">ZIVO INTELLIGENCE</div><h1>'+escape(spec.title||"Your dashboard")+'</h1><p>'+escape(spec.description||"")+'</p></div><span class="data-badge">'+(spec.sampleData?'ILLUSTRATIVE SAMPLE DATA':'CONNECTED DATA')+'</span></div>'+(filterMarkup?'<section class="dash-filters">'+filterMarkup+'</section>':"")+'<section class="dash-grid">'+widgets.map((w,i)=>{
      if(w.type==="metric")return '<article class="widget metric-widget"><span>'+escape(w.title||w.field)+'</span><strong>'+escape(aggregate(data,w.field,w.aggregation||"sum").toLocaleString(undefined,{maximumFractionDigits:2}))+'</strong><small>'+escape(w.caption||"")+'</small></article>';
      if(w.type==="table")return '<article class="widget table-widget '+(w.width==="full"?"wide":w.width==="third"?"third":"")+'"><h2>'+escape(w.title||"Data table")+'</h2><div class="table-scroll"><table><thead><tr>'+(w.columns||Object.keys(rows[0]||{})).map(c=>'<th>'+escape(c)+'</th>').join("")+'</tr></thead><tbody>'+data.slice(0,Number(w.limit)||30).map(row=>'<tr>'+(w.columns||Object.keys(rows[0]||{})).map(c=>'<td>'+escape(row[c])+'</td>').join("")+'</tr>').join("")+'</tbody></table></div></article>';
      if(w.type==="text")return '<article class="widget text-widget '+(w.width==="full"?"wide":"")+'"><h2>'+escape(w.title||"Insight")+'</h2><p>'+escape(w.content||"")+'</p></article>';
      if(w.type==="chart")return '<article class="widget chart-widget '+(w.width==="full"?"wide":"")+'"><h2>'+escape(w.title||"Analysis")+'</h2><div class="chart-stage"><canvas id="chart-'+i+'"></canvas></div></article>';
      return "";
    }).join("")+'</section><footer class="dash-footer">'+rows.length.toLocaleString()+' records · '+escape(spec.footer||"Generated by ZIVO AI")+'</footer></main>';
    root.querySelector("#dashboard-filter")?.addEventListener("change",e=>{activeFilter=e.target.value;render()});
    widgets.forEach((w,i)=>{if(w.type==="chart"){const canvas=$("chart-"+i);if(canvas)makeChart(canvas,w,data)}});
    $("dash-save").onclick=()=>{const saved=JSON.parse(localStorage.getItem("zivoSavedDashboards")||"[]");saved.push({id,title:spec.title,sessionId:id,savedAt:Date.now()});localStorage.setItem("zivoSavedDashboards",JSON.stringify(saved));$("dash-save").textContent="Saved"};
    $("dash-export").onclick=()=>{const cols=Object.keys(rows[0]||{});const csv=[cols,...rows.map(r=>cols.map(c=>String(r[c]??"").replace(/"/g,'""')))].map(r=>r.map(v=>'"'+v+'"').join(",")).join("\n");const link=document.createElement("a");link.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));link.download=(spec.title||"zivo-dashboard").replace(/[^a-z0-9-]/gi,"-")+".csv";link.click();URL.revokeObjectURL(link.href)};
    $("dash-fullscreen").onclick=()=>document.documentElement.requestFullscreen?.();
  }
  render();
  if(screen.orientation?.lock)screen.orientation.lock("landscape").catch(()=>{});
})();