const APP_NAME = "ZIVO AI API";
const MAX_ROWS = 20000;
const MAX_COLUMNS = 100;
const HOME_HTML = "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\">\n<meta name=\"theme-color\" content=\"#111318\">\n<title>ZIVO AI — Your AI workspace</title>\n<script src=\"https://cdn.jsdelivr.net/npm/chart.js\"></script>\n<script src=\"https://cdn.jsdelivr.net/npm/xlsx/dist/xlsx.full.min.js\"></script>\n<script src=\"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js\"></script>\n<script src=\"https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.8.0/mammoth.browser.min.js\"></script>\n<style>\n:root{color-scheme:dark;--bg:#111318;--side:#17191f;--panel:#1d2028;--panel2:#252934;--line:#303541;--text:#f4f5f7;--muted:#a2a7b2;--accent:#8b7cff;--accent2:#6d5dfc;--green:#48c9a2}\n*{box-sizing:border-box}html,body{margin:0;min-height:100%;background:var(--bg);color:var(--text);font-family:Inter,ui-sans-serif,system-ui,-apple-system,\"Segoe UI\",sans-serif}body{min-height:100vh}button,input,textarea,select{font:inherit}button{cursor:pointer;color:inherit}.shell{min-height:100vh;display:flex}.sidebar{width:264px;flex:0 0 264px;background:var(--side);border-right:1px solid #252832;padding:16px 12px;display:flex;flex-direction:column;gap:18px;transition:transform .25s}.brandrow{display:flex;align-items:center;justify-content:space-between;padding:3px 7px 10px}.brand{font-weight:850;font-size:23px;letter-spacing:2px}.brand span{color:var(--accent)}.iconbtn{width:38px;height:38px;border:0;border-radius:11px;background:transparent;color:#c7cad2;display:grid;place-items:center;font-size:19px}.iconbtn:hover,.side-action:hover,.history-item:hover{background:#282c36}.side-action{width:100%;display:flex;align-items:center;gap:12px;padding:12px 13px;border:1px solid transparent;border-radius:12px;background:transparent;text-align:left;color:#e7e8ed;font-size:14px}.side-action.primary-side{background:#292c37;border-color:#363a47}.side-action .ico{font-size:18px;width:20px;text-align:center}.side-label{font-size:11px;color:#858b98;font-weight:700;letter-spacing:.09em;padding:9px 12px 3px;text-transform:uppercase}.history{display:flex;flex-direction:column;gap:3px;overflow:auto}.history-item{border:0;background:transparent;text-align:left;border-radius:9px;padding:9px 12px;color:#c7cad2;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.side-bottom{margin-top:auto;border-top:1px solid #2b2e37;padding-top:12px}.profile{display:flex;align-items:center;gap:10px;padding:10px;border-radius:12px}.avatar{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#9b8cff,#5c4dd8);font-weight:800}.profile small{display:block;color:var(--muted);margin-top:2px}.main{min-width:0;flex:1;display:flex;flex-direction:column;min-height:100vh}.topbar{height:64px;flex:0 0 64px;display:flex;align-items:center;justify-content:space-between;padding:0 24px;border-bottom:1px solid #242832;background:rgba(17,19,24,.92);position:sticky;top:0;z-index:5}.top-left{display:flex;align-items:center;gap:12px}.model-select{border:0;background:transparent;color:var(--text);font-weight:650;font-size:15px;padding:8px;border-radius:9px}.model-select:hover{background:var(--panel)}.top-actions{display:flex;align-items:center;gap:8px}.upgrade{border:1px solid #38344f;background:#28243b;color:#c8beff;padding:8px 13px;border-radius:999px;font-size:12px;font-weight:700}.content{flex:1;display:flex;flex-direction:column;min-height:0}.welcome{width:min(780px,calc(100% - 36px));margin:auto;display:flex;flex-direction:column;align-items:center;padding:42px 0 28px}.orb{width:48px;height:48px;border-radius:16px;background:linear-gradient(145deg,#9b8cff,#6353e8);display:grid;place-items:center;font-size:24px;box-shadow:0 8px 35px #6756ed44;margin-bottom:20px}.welcome h1{font-size:clamp(25px,4vw,34px);letter-spacing:-.04em;margin:0 0 10px;text-align:center}.welcome p{color:var(--muted);font-size:14px;margin:0 0 30px;text-align:center}.suggestions{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.suggestion{background:#191c23;border:1px solid #303541;border-radius:15px;padding:16px;text-align:left;min-height:91px;transition:.15s}.suggestion:hover{border-color:#7770cb;background:#20232c;transform:translateY(-1px)}.suggestion .sicon{font-size:19px;margin-bottom:9px}.suggestion strong{display:block;font-size:13px;font-weight:650}.suggestion small{display:block;color:var(--muted);font-size:12px;margin-top:4px}.composer-wrap{width:min(790px,calc(100% - 32px));margin:0 auto;padding:12px 0 max(18px,env(safe-area-inset-bottom));}.composer{background:#22252e;border:1px solid #3a3e49;border-radius:23px;padding:12px 13px 10px;box-shadow:0 8px 30px #0002}.composer textarea{width:100%;resize:none;min-height:28px;max-height:160px;border:0;outline:0;background:transparent;color:var(--text);font-size:15px;line-height:1.5;padding:3px 5px}.composer textarea::placeholder{color:#969ba7}.compose-tools{display:flex;align-items:center;justify-content:space-between;padding-top:5px}.tool-left,.tool-right{display:flex;align-items:center;gap:8px}.toolbtn{width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:#c7cad2;font-size:18px}.toolbtn:hover{background:#363a46}.send{width:36px;height:36px;border:0;border-radius:50%;background:#f1f2f5;color:#17191f;font-size:18px;font-weight:800}.send:disabled{opacity:.45;cursor:not-allowed}.hint{text-align:center;color:#818793;font-size:11px;padding:7px 0 0}.chat-area{width:min(790px,calc(100% - 32px));margin:0 auto;flex:1;padding:26px 0 10px;display:none;overflow-y:auto}.message{display:flex;gap:12px;margin:0 0 25px;align-items:flex-start}.message.user{justify-content:flex-end}.message .bubble{max-width:min(86%,680px);font-size:15px;line-height:1.7;white-space:pre-wrap;overflow-wrap:anywhere}.message.user .bubble{background:#2b2e38;border:1px solid #383d49;border-radius:20px;padding:12px 16px}.message.assistant .bubble{padding:3px 0}.message .mini-avatar{width:30px;height:30px;flex:0 0 30px;border-radius:11px;background:linear-gradient(145deg,#9b8cff,#6353e8);display:grid;place-items:center;font-weight:800;font-size:13px}.typing{color:var(--muted);font-size:13px}.mobile-overlay{display:none}.dashboard-view{display:none;padding:22px;overflow:auto}.dash-card{background:var(--panel);border:1px solid var(--line);border-radius:15px;padding:18px;margin-bottom:16px}.dash-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.metric{background:#151820;border:1px solid var(--line);padding:15px;border-radius:12px}.metric label{display:block;color:var(--muted);font-size:12px}.metric strong{display:block;font-size:23px;margin-top:9px}.charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.charts[data-layout=one]{grid-template-columns:1fr}.charts[data-layout=three]{grid-template-columns:repeat(3,minmax(0,1fr))}.studio-controls,.template-grid,.collection-list{display:grid;gap:10px}.studio-controls{grid-template-columns:repeat(3,minmax(0,1fr))}.template-grid{grid-template-columns:repeat(4,minmax(0,1fr))}.collection-list{grid-template-columns:repeat(2,minmax(0,1fr))}.studio-controls label{display:block;font-size:12px;color:var(--muted);margin-bottom:6px}.studio-controls select{width:100%;padding:10px;border-radius:9px;background:#151820;color:var(--text);border:1px solid var(--line)}.template-btn,.saved-item{background:#151820;border:1px solid var(--line);border-radius:10px;padding:12px;color:var(--text);text-align:left}.template-btn b{display:block;margin-bottom:4px}.saved-item{display:flex;align-items:center;justify-content:space-between;gap:10px}.saved-item small{display:block;color:var(--muted);margin-top:4px}:root[data-theme=light]{color-scheme:light;--bg:#f4f6fb;--side:#fff;--panel:#fff;--panel2:#eef1f7;--line:#dce1eb;--text:#202838;--muted:#657084}:root[data-theme=midnight]{--bg:#080f20;--side:#101b31;--panel:#15243d;--panel2:#1c304e;--line:#2d4265;--accent:#58b9ff;--accent2:#267bd1}:root[data-theme=emerald]{--bg:#071812;--side:#0d241b;--panel:#112c21;--panel2:#183a2c;--line:#28533e;--accent:#59d6a0;--accent2:#16875e}:root[data-theme=sunset]{--bg:#1c1119;--side:#291622;--panel:#351e2d;--panel2:#432438;--line:#63384d;--accent:#ff9d77;--accent2:#d85d79}.chartbox{background:#151820;border:1px solid var(--line);border-radius:12px;padding:15px;min-width:0}.chartbox canvas{max-height:260px}.upload{border:1px dashed #555d70;border-radius:12px;padding:22px;text-align:center;color:var(--muted)}.prompt-row{display:flex;gap:10px;flex-wrap:wrap}.prompt-row input{flex:1;min-width:180px;background:#151820;border:1px solid var(--line);color:white;border-radius:10px;padding:12px}.primary{background:var(--accent2);color:white;border:0;border-radius:10px;padding:12px 17px;font-weight:700}.secondary{background:#292e39;border:1px solid #3b414e;border-radius:10px;padding:10px 14px}.table-wrap{overflow:auto}table{width:100%;border-collapse:collapse;font-size:12px}th,td{text-align:left;padding:10px;border-bottom:1px solid var(--line);white-space:nowrap}th{color:#a99fff}#status{color:var(--green);font-size:13px;margin-top:10px}.hidden{display:none!important}.mobile-menu{display:none}\n@media(max-width:760px){.sidebar{position:fixed;z-index:20;left:0;top:0;bottom:0;transform:translateX(-105%);box-shadow:15px 0 45px #0008}.sidebar.open{transform:translateX(0)}.mobile-overlay.show{display:block;position:fixed;inset:0;background:#0008;z-index:15}.mobile-menu{display:grid}.topbar{padding:0 12px;height:58px;flex-basis:58px}.upgrade{padding:7px 10px}.welcome{padding-top:35px}.suggestions{gap:9px}.suggestion{padding:13px;min-height:88px}.dash-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.dashboard-view{padding:13px}.charts{grid-template-columns:1fr}.chat-area{padding-top:18px}.message .bubble{max-width:90%;font-size:14px}}\n@media(max-width:390px){.suggestions{grid-template-columns:1fr}.welcome{padding-top:24px}.welcome p{margin-bottom:20px}}\n</style></head>\n<body>\n<div class=\"shell\">\n<aside class=\"sidebar\" id=\"sidebar\">\n <div class=\"brandrow\"><div class=\"brand\">ZI<span>VO</span></div><button class=\"iconbtn\" onclick=\"toggleSidebar()\" aria-label=\"Close menu\">×</button></div>\n <button class=\"side-action primary-side\" onclick=\"newChat()\"><span class=\"ico\">＋</span> New chat</button>\n <button class=\"side-action\" onclick=\"showDashboard()\"><span class=\"ico\">▦</span> Dashboard studio</button>\n <button class=\"side-action\" onclick=\"showFiles()\"><span class=\"ico\">▤</span> Upload files</button>\n <div><div class=\"side-label\">Recent</div><div class=\"history\" id=\"history\"><div class=\"history-item\">Your conversations will appear here</div></div></div>\n <div class=\"side-bottom\"><button class=\"side-action\" onclick=\"showSettings()\"><span class=\"ico\">⚙</span> Settings</button><div class=\"profile\"><div class=\"avatar\">Z</div><div><b>ZIVO AI</b><small>Personal workspace</small></div></div></div>\n</aside>\n<div class=\"mobile-overlay\" id=\"overlay\" onclick=\"toggleSidebar()\"></div>\n<main class=\"main\">\n <header class=\"topbar\"><div class=\"top-left\"><button class=\"iconbtn mobile-menu\" onclick=\"toggleSidebar()\" aria-label=\"Open menu\">☰</button><button class=\"model-select\" onclick=\"showChat()\">ZIVO AI <span style=\"color:#9b9eaa\">⌄</span></button></div><div class=\"top-actions\"><button class=\"upgrade\" onclick=\"showSettings()\">✦ ZIVO workspace</button><button class=\"iconbtn\" onclick=\"newChat()\" aria-label=\"New chat\">▢</button></div></header>\n <div class=\"content\" id=\"chatView\">\n  <section class=\"welcome\" id=\"welcome\"><div class=\"orb\">✦</div><h1>What can I help with?</h1><p>Your AI workspace for thinking, creating, coding and analyzing.</p>\n   <div class=\"suggestions\">\n    <button class=\"suggestion\" onclick=\"usePrompt('Help me brainstorm and develop a new idea')\"><div class=\"sicon\">✧</div><strong>Explore ideas</strong><small>Brainstorm, plan and create</small></button>\n    <button class=\"suggestion\" onclick=\"usePrompt('Help me write and debug some code')\"><div class=\"sicon\">⌘</div><strong>Write code</strong><small>Build, explain and debug</small></button>\n    <button class=\"suggestion\" onclick=\"showDashboard()\"><div class=\"sicon\">▥</div><strong>Create a dashboard</strong><small>Turn data into insights</small></button>\n    <button class=\"suggestion\" onclick=\"showFiles()\"><div class=\"sicon\">▧</div><strong>Analyze files</strong><small>Work with CSV, Excel and JSON</small></button>\n   </div>\n  </section>\n  <section class=\"chat-area\" id=\"chatArea\" aria-live=\"polite\"></section>\n  <div class=\"composer-wrap\"><div class=\"composer\"><textarea id=\"messageInput\" rows=\"1\" placeholder=\"Message ZIVO AI...\" oninput=\"resizeInput(this)\" onkeydown=\"inputKey(event)\"></textarea><input id=\"chatFile\" type=\"file\" multiple hidden accept=\"image/*,.pdf,.docx,.xlsx,.xls,.csv,.json,.txt,.md,.html,.xml,.js,.ts,.jsx,.tsx,.css,.py,.java,.c,.cpp,.h,.sql,.log,.yaml,.yml,.toml,.ini\"><div id=\"attachmentList\" style=\"display:none;gap:6px;flex-wrap:wrap;padding:5px 4px;color:#c7cad2;font-size:12px\"></div><div class=\"compose-tools\"><div class=\"tool-left\"><button class=\"toolbtn\" onclick=\"document.getElementById('chatFile').click()\" title=\"Attach files and images\">＋</button><button class=\"toolbtn\" onclick=\"showDashboard()\" title=\"Dashboard tools\">▦</button><span style=\"font-size:11px;color:#9298a4\">Tools</span></div><div class=\"tool-right\"><button class=\"toolbtn\" title=\"Voice input\" onclick=\"voiceNotice()\">♩</button><button class=\"send\" id=\"sendBtn\" onclick=\"sendMessage()\" aria-label=\"Send message\">↑</button></div></div></div><div class=\"hint\">ZIVO can make mistakes. Check important information.</div></div>\n </div>\n <section class=\"dashboard-view\" id=\"dashboardView\">\n  <div style=\"display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:18px\"><div><h2 style=\"margin:0 0 5px\">Dashboard studio</h2><div style=\"color:var(--muted);font-size:13px\">Upload a dataset and ask ZIVO to analyze it.</div></div><button class=\"secondary\" onclick=\"showChat()\">← Back to chat</button></div>\n  <div class=\"dash-card\"><h3>Upload your data</h3><div class=\"upload\">CSV, Excel or JSON <br><input id=\"file\" type=\"file\" accept=\".csv,.xlsx,.xls,.json\" style=\"margin-top:12px;max-width:100%\"></div><div id=\"status\">Waiting for a data file...</div></div>\n  <div class=\"dash-card\"><h3>Professional dashboard templates</h3><div class=\"template-grid\">\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('sales')\"><b>📈 Sales</b>Revenue, products, regions</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('finance')\"><b>💰 Finance</b>Income, costs, profit</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('marketing')\"><b>🎯 Marketing</b>Campaigns, leads, ROI</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('hr')\"><b>👥 HR</b>People, teams, hiring</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('ecommerce')\"><b>🛍 E-commerce</b>Orders, customers</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('education')\"><b>🎓 Education</b>Scores, attendance</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('inventory')\"><b>📦 Inventory</b>Stock, supply</button>\n<button class=\"template-btn\" onclick=\"useDashboardTemplate('executive')\"><b>🏢 Executive</b>Business overview</button>\n</div></div>\n<div class=\"dash-card\"><h3>Customize your dashboard</h3><div class=\"studio-controls\">\n<div><label for=\"dashTheme\">Theme</label><select id=\"dashTheme\" onchange=\"applyDashboardTheme(this.value)\"><option value=\"dark\">ZIVO Dark</option><option value=\"light\">Clean Light</option><option value=\"midnight\">Midnight Blue</option><option value=\"emerald\">Emerald</option><option value=\"sunset\">Sunset</option></select></div>\n<div><label for=\"dashLayout\">Chart layout</label><select id=\"dashLayout\" onchange=\"applyDashboardLayout(this.value)\"><option value=\"two\">Two columns</option><option value=\"one\">One column</option><option value=\"three\">Three columns</option></select></div>\n<div><label for=\"collection\">Collection</label><select id=\"collection\"><option>Business</option><option>Finance</option><option>Marketing</option><option>Personal</option><option>Projects</option><option>Reports</option></select></div>\n</div></div>\n<div class=\"dash-card\"><h3>Describe your dashboard</h3><div class=\"prompt-row\"><input id=\"prompt\" placeholder=\"Compare monthly revenue, top products and regional profit\"><button class=\"primary\" onclick=\"generate()\">Generate dashboard ↗</button></div></div>\n  <div style=\"display:flex;justify-content:space-between;align-items:center;margin:15px 0\"><h3>Your interactive dashboard</h3><button class=\"secondary\" onclick=\"saveDashboard()\">Save dashboard</button></div>\n  <div class=\"dash-grid\" id=\"metrics\"><div class=\"metric\"><label>Records</label><strong>—</strong></div><div class=\"metric\"><label>Columns</label><strong>—</strong></div><div class=\"metric\"><label>Numeric fields</label><strong>—</strong></div><div class=\"metric\"><label>Missing values</label><strong>—</strong></div></div>\n  <h3 style=\"margin:22px 0 12px\">Visual analytics</h3><div class=\"charts\" id=\"chartGrid\" data-layout=\"two\">\n<div class=\"chartbox\"><h3 id=\"chartTitle1\">Category distribution</h3><canvas id=\"chart1\"></canvas></div>\n<div class=\"chartbox\"><h3 id=\"chartTitle2\">Numeric analysis</h3><canvas id=\"chart2\"></canvas></div>\n<div class=\"chartbox\"><h3 id=\"chartTitle3\">Trend analysis</h3><canvas id=\"chart3\"></canvas></div>\n<div class=\"chartbox\"><h3 id=\"chartTitle4\">Performance breakdown</h3><canvas id=\"chart4\"></canvas></div></div>\n<div class=\"dash-card\"><h3>My dashboard collections</h3><div id=\"savedDashboards\" class=\"collection-list\"></div></div>\n  <h3 style=\"margin:22px 0 12px\">Data preview</h3><div class=\"dash-card table-wrap\"><table id=\"preview\"></table></div>\n </section>\n <section class=\"dashboard-view hidden\" id=\"settingsView\"><h2>Settings</h2><div class=\"dash-card\"><h3>AI connection</h3><p style=\"color:var(--muted)\">ZIVO AI uses its secure server connection. API keys are never stored in this browser.</p><button class=\"secondary\" onclick=\"testApi()\">Test connection</button><p id=\"apiStatus\" style=\"color:var(--green)\"></p></div><button class=\"secondary\" onclick=\"showChat()\">← Back to chat</button></section>\n</main></div>\n<script>\nlet messages=[],rows=[],headers=[],filtered=[],charts={},pendingAttachments=[],backendUrl=localStorage.getItem(\"zivoApiUrl\")||location.origin;\nif(window.pdfjsLib)pdfjsLib.GlobalWorkerOptions.workerSrc=\"https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js\";\nlet conversations=loadConversations(),activeConversationId=null;\nconst $=id=>document.getElementById(id);\nfunction loadConversations(){try{const saved=JSON.parse(localStorage.getItem(\"zivoConversations\")||\"[]\");return Array.isArray(saved)?saved.filter(c=>c&&typeof c.id===\"string\"&&Array.isArray(c.messages)).slice(0,15):[]}catch(error){console.warn(\"ZIVO chat history could not be read:\",error);return []}}\nfunction saveConversations(){try{const compact=conversations.slice(0,15).map(c=>({...c,messages:(c.messages||[]).slice(-30).map(m=>({role:m.role,content:String(m.content||\"\").slice(0,3000)}))}));localStorage.setItem(\"zivoConversations\",JSON.stringify(compact));conversations=compact;return true}catch(error){console.warn(\"ZIVO could not save chat history:\",error);return false}}\nfunction persistConversation(){if(!messages.length)return;let chat=conversations.find(c=>c.id===activeConversationId);if(!chat){chat={id:activeConversationId||(\"chat-\"+Date.now()+\"-\"+Math.random().toString(36).slice(2,7)),title:\"New conversation\",updatedAt:Date.now(),messages:[]};activeConversationId=chat.id}chat.messages=messages.slice(-30).map(m=>({role:m.role,content:typeof m.content===\"string\"?m.content:(m.displayContent||\"[Image attachment]\").slice(0,3000)}));chat.title=(messages.find(m=>m.role===\"user\")?.content||\"New conversation\").slice(0,55);chat.updatedAt=Date.now();conversations=conversations.filter(c=>c.id!==chat.id);conversations.unshift(chat);conversations=conversations.slice(0,15);saveConversations();renderHistory()}\nfunction openConversation(id){const chat=conversations.find(c=>c.id===id);if(!chat)return;activeConversationId=id;messages=chat.messages.map(m=>({...m}));$(\"welcome\").style.display=\"none\";$(\"chatArea\").style.display=\"block\";$(\"chatArea\").innerHTML=\"\";messages.forEach(m=>addMessage(m.role,m.content));showChat()}\nfunction toggleSidebar(){$(\"sidebar\").classList.toggle(\"open\");$(\"overlay\").classList.toggle(\"show\")}\nfunction showChat(){$(\"chatView\").style.display=\"flex\";$(\"dashboardView\").style.display=\"none\";$(\"dashboardView\").classList.add(\"hidden\");$(\"settingsView\").classList.add(\"hidden\");toggleSidebarIfMobile()}\nfunction showDashboard(){$(\"chatView\").style.display=\"none\";$(\"dashboardView\").classList.remove(\"hidden\");$(\"dashboardView\").style.display=\"block\";$(\"settingsView\").classList.add(\"hidden\");toggleSidebarIfMobile()}\nfunction showSettings(){$(\"chatView\").style.display=\"none\";$(\"dashboardView\").classList.add(\"hidden\");$(\"settingsView\").classList.remove(\"hidden\");toggleSidebarIfMobile()}\nfunction toggleSidebarIfMobile(){if(innerWidth<=760){$(\"sidebar\").classList.remove(\"open\");$(\"overlay\").classList.remove(\"show\")}}\nfunction newChat(){persistConversation();messages=[];activeConversationId=null;$(\"chatArea\").innerHTML=\"\";$(\"chatArea\").style.display=\"none\";$(\"welcome\").style.display=\"flex\";$(\"messageInput\").value=\"\";showChat();renderHistory()}\nfunction usePrompt(text){$(\"messageInput\").value=text;sendMessage()}\nfunction resizeInput(el){el.style.height=\"auto\";el.style.height=Math.min(el.scrollHeight,160)+\"px\"}\nfunction inputKey(e){if(e.key===\"Enter\"&&!e.shiftKey){e.preventDefault();sendMessage()}}\nfunction addMessage(role,text){const item=document.createElement(\"div\");item.className=\"message \"+role;if(role===\"assistant\"){const av=document.createElement(\"div\");av.className=\"mini-avatar\";av.textContent=\"Z\";item.appendChild(av)}const bubble=document.createElement(\"div\");bubble.className=\"bubble\";bubble.textContent=text;item.appendChild(bubble);$(\"chatArea\").appendChild(item);$(\"chatArea\").scrollTop=$(\"chatArea\").scrollHeight;return bubble}\nasync function readAttachment(file){\n const name=file.name.toLowerCase();\n if(file.size>8*1024*1024)throw Error(file.name+\" is larger than the 8 MB per-file limit.\");\n if(file.type.startsWith(\"image/\")){\n  if(![\"image/png\",\"image/jpeg\",\"image/webp\",\"image/gif\"].includes(file.type))throw Error(\"Use PNG, JPG, WEBP or GIF images.\");\n  if(file.size>4*1024*1024)throw Error(\"Images must be 4 MB or smaller.\");\n  return {kind:\"image\",name:file.name,dataUrl:await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error(\"Could not read image\"));r.readAsDataURL(file);})};\n }\n const buffer=await file.arrayBuffer();let extracted=\"\";\n if(name.endsWith(\".pdf\")){\n  if(!window.pdfjsLib)throw Error(\"PDF reader did not load. Refresh and try again.\");\n  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(buffer)}).promise;const pages=[];\n  for(let p=1;p<=Math.min(pdf.numPages,35);p++){const page=await pdf.getPage(p);const t=await page.getTextContent();pages.push(t.items.map(x=>x.str).join(\" \"))}\n  extracted=pages.join(\"\\n\");\n }else if(name.endsWith(\".docx\")){\n  if(!window.mammoth)throw Error(\"DOCX reader did not load. Refresh and try again.\");\n  extracted=(await mammoth.extractRawText({arrayBuffer:buffer})).value;\n }else if(/\\.(xlsx|xls|csv)$/.test(name)){\n  const wb=XLSX.read(buffer,{type:\"array\"});extracted=wb.SheetNames.slice(0,8).map(sheet=>\"SHEET: \"+sheet+\"\\n\"+XLSX.utils.sheet_to_csv(wb.Sheets[sheet])).join(\"\\n\\n\");\n }else if(/\\.(txt|md|json|html|xml|js|ts|jsx|tsx|css|py|java|c|cpp|h|sql|log|yaml|yml|toml|ini)$/.test(name)){\n  extracted=new TextDecoder(\"utf-8\",{fatal:false}).decode(buffer);\n }else throw Error(\"Unsupported format: \"+file.name);\n if(!extracted.trim())throw Error(\"No readable text found in \"+file.name+\". Scanned PDFs may need to be uploaded as images.\");\n return {kind:\"text\",name:file.name,text:extracted.slice(0,24000)};\n}\nfunction renderAttachments(){\n const el=$(\"attachmentList\");el.innerHTML=\"\";\n if(!pendingAttachments.length){el.style.display=\"none\";return}\n el.style.display=\"flex\";\n pendingAttachments.forEach((a,i)=>{const chip=document.createElement(\"span\");chip.style.cssText=\"background:#343846;border:1px solid #464c5c;border-radius:9px;padding:6px 9px;display:flex;gap:7px;align-items:center\";chip.textContent=(a.kind===\"image\"?\"🖼 \":\"📄 \")+a.name+\" ×\";chip.onclick=()=>{pendingAttachments.splice(i,1);renderAttachments()};el.appendChild(chip)});\n}\n$(\"chatFile\").addEventListener(\"change\",async e=>{\n const files=[...e.target.files];e.target.value=\"\";\n for(const file of files){try{if(pendingAttachments.length>=4)throw Error(\"Attach up to 4 files per message.\");pendingAttachments.push(await readAttachment(file))}catch(err){alert(err.message)}}\n renderAttachments();\n});\nasync function sendMessage(){\n const input=$(\"messageInput\"),text=input.value.trim();\n if(!text&&!pendingAttachments.length)return;\n const attachments=pendingAttachments.splice(0);renderAttachments();input.value=\"\";resizeInput(input);\n const textFiles=attachments.filter(a=>a.kind===\"text\"),images=attachments.filter(a=>a.kind===\"image\");\n const prompt=(text||\"Please analyze the attached file(s).\")+(textFiles.length?\"\\n\\nATTACHED FILE CONTENT:\\n\"+textFiles.map(a=>\"FILE: \"+a.name+\"\\n\"+a.text).join(\"\\n\\n---\\n\\n\"):\"\");\n const content=images.length?[{type:\"text\",text:prompt},...images.map(a=>({type:\"image_url\",image_url:{url:a.dataUrl}}))]:prompt;\n const displayText=(text||\"Please analyze the attached file(s).\")+(attachments.length?\"\\n\\n📎 \"+attachments.map(a=>a.name).join(\", \"):\"\");\n $(\"welcome\").style.display=\"none\";$(\"chatArea\").style.display=\"block\";\n messages.push({role:\"user\",content,displayContent:displayText});persistConversation();addMessage(\"user\",displayText);\n const pending=addMessage(\"assistant\",\"Thinking…\");pending.classList.add(\"typing\");$(\"sendBtn\").disabled=true;\n try{\n  const apiMessages=messages.slice(-12).map(m=>({role:m.role,content:m.content}));\n  const response=await fetch(backendUrl+\"/api/chat\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({messages:apiMessages,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||\"UTC\"})});\n  const data=await response.json();if(!response.ok)throw Error(data.error||\"HTTP \"+response.status);\n  const reply=data.reply||data.response||\"I couldn't create a response. Please try again.\";\n  pending.classList.remove(\"typing\");pending.textContent=reply;messages.push({role:\"assistant\",content:reply,displayContent:reply});persistConversation();\n }catch(err){pending.classList.remove(\"typing\");pending.textContent=\"I couldn't connect to the AI service: \"+err.message;messages.push({role:\"assistant\",content:pending.textContent,displayContent:pending.textContent});persistConversation()}\n finally{$(\"sendBtn\").disabled=false;$(\"chatArea\").scrollTop=$(\"chatArea\").scrollHeight}\n}\nfunction renderHistory(){const el=$(\"history\");el.innerHTML=\"\";if(!conversations.length){el.innerHTML='<div class=\"history-item\">Your conversations will appear here</div>';return}conversations.forEach(chat=>{const b=document.createElement(\"button\");b.className=\"history-item\";b.textContent=chat.title||\"New conversation\";b.title=chat.title||\"New conversation\";b.setAttribute(\"aria-current\",chat.id===activeConversationId?\"true\":\"false\");b.style.background=chat.id===activeConversationId?\"#282c36\":\"transparent\";b.onclick=()=>openConversation(chat.id);el.appendChild(b)})}\nfunction voiceNotice(){if(!(\"webkitSpeechRecognition\"in window||\"SpeechRecognition\"in window)){alert(\"Voice input is not available in this browser yet.\");return}const SR=window.SpeechRecognition||window.webkitSpeechRecognition;const rec=new SR();rec.lang=\"en-IN\";rec.onresult=e=>{$(\"messageInput\").value=e.results[0][0].transcript;resizeInput($(\"messageInput\"))};rec.start()}\nfunction showFiles(){showDashboard();setTimeout(()=>$(\"file\")?.click(),100)}\nfunction escapeHTML(v){return String(v).replace(/[&<>\"']/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]))}\n$(\"file\").addEventListener(\"change\",async e=>{const file=e.target.files[0];if(!file)return;try{const buffer=await file.arrayBuffer();let data;if(file.name.toLowerCase().endsWith(\".json\")){const parsed=JSON.parse(new TextDecoder().decode(buffer));data=Array.isArray(parsed)?parsed:parsed.data||parsed.records}else{const wb=XLSX.read(buffer,{type:\"array\"});data=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:null})}if(!Array.isArray(data)||!data.length)throw Error(\"No tabular records found.\");rows=data;headers=Object.keys(rows[0]);filtered=rows;$(\"status\").textContent=\"Loaded \"+file.name+\": \"+rows.length+\" rows and \"+headers.length+\" columns. Ready to analyze.\";await generate()}catch(err){$(\"status\").textContent=\"Upload error: \"+err.message}});\nfunction numericColumns(data){return headers.filter(h=>data.some(r=>r[h]!==null&&r[h]!==\"\"&&Number.isFinite(Number(r[h]))))}\nfunction categoryColumn(data){return headers.find(h=>!numericColumns(data).includes(h))}\nfunction aggregate(data,col){const result={};data.forEach(r=>{const k=String(r[col]??\"Unknown\");result[k]=(result[k]||0)+1});return Object.entries(result).sort((a,b)=>b[1]-a[1]).slice(0,12)}\nfunction makeChart(id,type,labels,values){if(charts[id])charts[id].destroy();const styles=getComputedStyle(document.documentElement),textColor=styles.getPropertyValue(\"--text\").trim()||\"#aeb8cc\",gridColor=styles.getPropertyValue(\"--line\").trim()||\"#303541\";charts[id]=new Chart($(id),{type,data:{labels,datasets:[{label:\"Value\",data:values,backgroundColor:[\"#8b7cff\",\"#36cdbb\",\"#ffb86c\",\"#ef78a8\",\"#568cff\",\"#a4df81\"],borderRadius:5}]},options:{responsive:true,plugins:{legend:{display:false},tooltip:{enabled:true}},scales:type===\"pie\"||type===\"doughnut\"?{}:{x:{ticks:{color:textColor},grid:{color:gridColor}},y:{ticks:{color:textColor},grid:{color:gridColor}}}}})}\nasync function generate(){if(!rows.length){$(\"status\").textContent=\"Upload a data file first.\";return}const nums=numericColumns(rows),cat=categoryColumn(rows),missing=rows.reduce((n,r)=>n+headers.filter(h=>r[h]===null||r[h]===\"\").length,0);$(\"metrics\").innerHTML=[[\"Records\",rows.length],[\"Columns\",headers.length],[\"Numeric fields\",nums.length],[\"Missing values\",missing]].map(([a,b])=>'<div class=\"metric\"><label>'+a+'</label><strong>'+b.toLocaleString()+'</strong></div>').join(\"\");$(\"status\").textContent=\"Analyzing your data with ZIVO...\";try{const response=await fetch(backendUrl+\"/api/dashboard\",{method:\"POST\",headers:{\"Content-Type\":\"application/json\"},body:JSON.stringify({rows,prompt:$(\"prompt\").value||\"Create a useful overview dashboard\"})});const result=await response.json();if(!response.ok)throw Error(result.error||\"HTTP \"+response.status);$(\"metrics\").innerHTML=result.metrics.map(m=>'<div class=\"metric\"><label>'+escapeHTML(m.label)+'</label><strong>'+escapeHTML(m.value??\"—\")+'</strong></div>').join(\"\");result.charts.slice(0,4).forEach((c,i)=>{const id=\"chart\"+(i+1);makeChart(id,c.type,c.labels,c.values);$(\"chartTitle\"+(i+1)).textContent=c.title});const sample=rows.slice(0,20);$(\"preview\").innerHTML=\"<thead><tr>\"+headers.map(h=>\"<th>\"+escapeHTML(h)+\"</th>\").join(\"\")+\"</tr></thead><tbody>\"+sample.map(r=>\"<tr>\"+headers.map(h=>\"<td>\"+escapeHTML(r[h]??\"\")+\"</td>\").join(\"\")+\"</tr>\").join(\"\")+\"</tbody>\";$(\"status\").textContent=result.ai_generated?\"Dashboard generated by ZIVO AI.\":\"Local analytics ready. \"+(result.ai_error||\"AI chart planning is unavailable.\");}catch(err){$(\"status\").textContent=\"Local analytics fallback: \"+err.message;const vals=aggregate(rows,cat||headers[0]);makeChart(\"chart1\",\"bar\",vals.map(x=>x[0]),vals.map(x=>x[1]));const num=nums[0];if(num){const data=rows.map(r=>Number(r[num])).filter(Number.isFinite);makeChart(\"chart2\",\"bar\",[\"Sum\",\"Average\",\"Minimum\",\"Maximum\"],[data.reduce((a,b)=>a+b,0),data.reduce((a,b)=>a+b,0)/data.length,Math.min(...data),Math.max(...data)])}}}\nconst dashboardTemplates={\nsales:\"Create an executive sales dashboard with total revenue, average order value, monthly revenue trend, top 5 products, regional performance and sales by category.\",\nfinance:\"Create a finance dashboard with total income, total expenses, net profit, monthly cash flow, expense categories and profit trend.\",\nmarketing:\"Create a marketing dashboard with leads, campaign performance, conversion rate, channel comparison, cost per lead and campaign ROI.\",\nhr:\"Create an HR dashboard with employee count, department distribution, hiring trends, attendance and workforce metrics.\",\necommerce:\"Create an e-commerce dashboard with orders, revenue, average order value, top products, customer segments and order trends.\",\neducation:\"Create an education dashboard with average scores, pass rate, attendance, subject performance, class comparison and student progress.\",\ninventory:\"Create an inventory dashboard with stock levels, low-stock items, product categories, stock value and inventory movement.\",\nexecutive:\"Create a professional executive KPI dashboard with key totals, performance trends, category breakdowns and business insights.\"\n};\nfunction useDashboardTemplate(key){$(\"prompt\").value=dashboardTemplates[key]||dashboardTemplates.sales;$(\"status\").textContent=\"Template selected. Upload your data, then generate the dashboard.\"}\nfunction applyDashboardTheme(theme){document.documentElement.dataset.theme=theme||\"dark\";localStorage.setItem(\"zivoDashTheme\",theme||\"dark\")}\nfunction applyDashboardLayout(layout){$(\"chartGrid\").dataset.layout=layout||\"two\";localStorage.setItem(\"zivoDashLayout\",layout||\"two\")}\nfunction renderSavedDashboards(){const el=$(\"savedDashboards\");if(!el)return;const all=JSON.parse(localStorage.getItem(\"zivoDashboards\")||\"[]\");if(!all.length){el.innerHTML='<div style=\"color:var(--muted);font-size:13px\">Your saved dashboards will appear here.</div>';return}el.innerHTML=all.slice().reverse().map((d,i)=>'<div class=\"saved-item\"><div><b>'+escapeHTML(d.name||\"My dashboard\")+'</b><small>'+escapeHTML(d.collection||\"Reports\")+' · '+escapeHTML(d.date||\"\")+'</small></div><button onclick=\"loadSavedDashboard('+(all.length-1-i)+')\">Open</button></div>').join(\"\")}\nfunction loadSavedDashboard(index){const d=JSON.parse(localStorage.getItem(\"zivoDashboards\")||\"[]\")[index];if(!d)return;rows=d.rows||[];headers=d.headers||Object.keys(rows[0]||{});$(\"prompt\").value=d.prompt||d.name||\"My dashboard\";$(\"collection\").value=d.collection||\"Reports\";$(\"status\").textContent=\"Loaded \"+(d.name||\"saved dashboard\")+\". Generating visuals…\";generate()}\nfunction saveDashboard(){if(!rows.length){alert(\"Upload data first.\");return}const all=JSON.parse(localStorage.getItem(\"zivoDashboards\")||\"[]\");const name=($(\"prompt\").value||\"My dashboard\").slice(0,80);all.push({name,collection:$(\"collection\").value||\"Reports\",prompt:$(\"prompt\").value,theme:$(\"dashTheme\").value,date:new Date().toLocaleString(),headers,rows:rows.slice(0,500)});localStorage.setItem(\"zivoDashboards\",JSON.stringify(all));$(\"status\").textContent=\"Dashboard saved to \"+($(\"collection\").value||\"Reports\")+\" collection.\";renderSavedDashboards()}\nif(conversations.length){openConversation(conversations[0].id)}else{renderHistory()}\ntry{$(\"dashTheme\").value=localStorage.getItem(\"zivoDashTheme\")||\"dark\";applyDashboardTheme($(\"dashTheme\").value);$(\"dashLayout\").value=localStorage.getItem(\"zivoDashLayout\")||\"two\";applyDashboardLayout($(\"dashLayout\").value);renderSavedDashboards()}catch(e){}\nasync function testApi(){try{const r=await fetch(backendUrl+\"/health\");const d=await r.json();$(\"apiStatus\").textContent=r.ok?\"Connected: \"+d.service:\"Connection failed\";}catch(e){$(\"apiStatus\").textContent=\"Connection failed: \"+e.message}}\n</script></body></html>"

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
      const result=await env.AI.run("@cf/qwen/qwen3.8-27b",{messages:[{role:"system",content:system},{role:"user",content:user}],max_tokens:900,temperature:0.2});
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
  const timezone=typeof body.timezone==="string"&&body.timezone.length<80?body.timezone:"UTC";
  let nowContext;
  try {
    const now=new Date();
    const date=new Intl.DateTimeFormat("en-IN",{timeZone:timezone,weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(now);
    const time=new Intl.DateTimeFormat("en-IN",{timeZone:timezone,hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true,timeZoneName:"long"}).format(now);
    nowContext="Current date: "+date+". Current local time: "+time+". Time zone: "+timezone+". Generated by the server for this request. Use this for questions about today's date and current time.";
  } catch { nowContext="Current UTC time: "+new Date().toISOString()+". Requested timezone invalid; state UTC clearly."; }
  const incoming=Array.isArray(body.messages)?body.messages:[];
  const messages=incoming.slice(-8).filter(m=>m&&["user","assistant"].includes(m.role)).map(m=>{
    if(typeof m.content==="string")return {role:m.role,content:m.content.slice(0,8000)};
    if(m.role!=="user"||!Array.isArray(m.content))return null;
    const parts=[];
    for(const part of m.content.slice(0,5)){
      if(part?.type==="text"&&typeof part.text==="string")parts.push({type:"text",text:part.text.slice(0,24000)});
      else if(part?.type==="image_url"&&typeof part.image_url?.url==="string"&&/^data:image\/(png|jpeg|webp|gif);base64,/i.test(part.image_url.url)&&part.image_url.url.length<=5600000)parts.push({type:"image_url",image_url:{url:part.image_url.url}});
    }
    return parts.length?{role:"user",content:parts}:null;
  }).filter(Boolean);
  if(!messages.length||messages[messages.length-1].role!=="user")return json({error:"Enter a message or attach a supported file."},400);
  try {
    const hasImage=messages.some(m=>Array.isArray(m.content)&&m.content.some(p=>p?.type==="image_url"));
    const chatModel=hasImage?"@cf/qwen/qwen3.8-27b":"@cf/openai/gpt-oss-20b";
    const result=await env.AI.run(chatModel,{
      messages:[
        {role:"system",content:"You are ZIVO, a capable AI assistant. Answer naturally, accurately and helpfully. Use Markdown when useful. Analyze images in user messages. For attached document text, analyze only the supplied content and mention if it appears incomplete. For date and time, use this live server context: "+nowContext+" If unsure, say so. Do not claim to browse the web or perform actions unless a tool actually did so."},
        ...messages
      ],
      max_tokens:1100,
      temperature:0.55
    });
    const reply=result?.response||result?.choices?.[0]?.message?.content;
    if(typeof reply!=="string"||!reply.trim())return json({error:"The AI model returned an empty response. Please try again."},502);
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
    if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
      return new Response(HOME_HTML, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
    }
    if (url.pathname === "/health" && request.method === "GET") {
      return json({ status: "ok", service: APP_NAME, ai_configured: Boolean(env.AI || env.OPENAI_API_KEY) });
    }
    if (url.pathname === "/api/chat" && request.method === "POST") return chat(request, env);
    if (url.pathname === "/api/dashboard" && request.method === "POST") {
      return dashboard(request, env);
    }
    if (url.pathname.startsWith("/api/")) return json({ error: "API route not found." }, 404);
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response("ZIVO AI is running.", { headers: { "content-type": "text/plain" } });
  }
};
