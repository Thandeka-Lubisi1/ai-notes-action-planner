const $ = id => document.getElementById(id);
let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let view = "All"; // All, Overdue, Today, Upcoming, Done

$("notesInput").addEventListener("input", e => {
  $("charCount").textContent = e.target.value.length + " / 2000";
});
$("sampleBtn").onclick = () => {
  $("notesInput").value = "Thandeka must send CV to Dr Govender by Friday, urgent. Prepare for interview tomorrow. Pay rent on 1 February. Study JavaScript assignment due 15 January.";
  $("notesInput").dispatchEvent(new Event("input"));
};
$("voiceBtn").onclick = () => {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) { $("voiceStatus").textContent = "Voice not supported. Use Chrome."; return; }
  const rec = new Speech(); rec.lang = "en-ZA";
  $("voiceStatus").textContent = "Listening... speak now";
  rec.onresult = e => {
    $("notesInput").value = ($("notesInput").value + " " + e.results[0][0].transcript).trim();
    $("notesInput").dispatchEvent(new Event("input"));
    $("voiceStatus").textContent = "Voice added. Tap Analyse Notes.";
  };
  rec.onerror = () => $("voiceStatus").textContent = "Could not hear. Allow microphone.";
  rec.start();
};

function groupOf(t){
  t=t.toLowerCase();
  if(/cv|job|interview|application|apply/.test(t)) return "Jobs";
  if(/exam|assignment|study|lecturer|class/.test(t)) return "Study";
  if(/pay|rent|money|invoice|buy/.test(t)) return "Money";
  return "Personal";
}
function parseDue(due){
  if(!due) return null;
  due = due.toLowerCase().trim();
  const now = new Date(); now.setHours(0,0,0,0);
  if(due.includes("today")) return now;
  if(due.includes("tomorrow")){ const d=new Date(now); d.setDate(d.getDate()+1); return d; }
  const days=["sunday","monday","tuesday","wednesday","thursday","friday","saturday"];
  for(let i=0;i<7;i++) if(due.includes(days[i])){
    const d=new Date(now); let diff=(i-now.getDay()+7)%7; if(diff===0) diff=7; d.setDate(d.getDate()+diff); return d;
  }
  const m = due.match(/(\d{1,2}) (january|february|march|april|may|june|july|august|september|october|november|december)( (\d{4}))?/);
  if(m){
    const months=["january","february","march","april","may","june","july","august","september","october","november","december"];
    let year = m[4] ? +m[4] : now.getFullYear();
    let d = new Date(year, months.indexOf(m[2]), +m[1]);
    if(!m[4] && d < now) d.setFullYear(year+1);
    return d;
  }
  const d = new Date(due);
  return isNaN(d) ? null : d;
}
function bucket(t){
  if(t.done) return "Done";
  const d = parseDue(t.due); if(!d) return "Upcoming";
  const now=new Date(); now.setHours(0,0,0,0);
  if(d < now) return "Overdue";
  if(d.getTime()===now.getTime()) return "Today";
  return "Upcoming";
}

function fallbackAnalyse(text){
  const sentences=text.split(/[.!?]+/).map(s=>s.trim()).filter(Boolean);
  const verbs=/send|call|submit|pay|apply|prepare|follow up|buy|ask|must|need to|study/i;
  return {summary:sentences.slice(0,2).join(". ")+".",
    tasks:sentences.filter(s=>verbs.test(s)).map(s=>({
      title:s, owner:"Me", category:groupOf(s),
      due:(s.match(/tomorrow|today|monday|tuesday|wednesday|thursday|friday|saturday|sunday|\d{1,2} (january|february|march|april|may|june|july|august|september|october|november|december)/i)||["No date"])[0],
      priority:/urgent|deadline|interview/i.test(s)?"High":"Normal", done:false}))};
}
async function geminiAnalyse(text,key){
  const prompt=`Turn these notes into JSON only, no markdown: {"summary":"short summary","tasks":[{"title":"task","owner":"name or Me","due":"date or No date","priority":"High or Normal","category":"Jobs or Study or Personal or Money"}]} Notes: ${text}`;
  const res=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${key}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
  const data=await res.json();
  return JSON.parse(data.candidates[0].content.parts[0].text.replace(/```json|```/g,"").trim());
}
$("analyseBtn").onclick=async()=>{
  const text=$("notesInput").value.trim();
  if(!text) return alert("Paste notes or speak first");
  $("summaryBox").innerHTML="Analysing..."; let result;
  try{ result=$("apiKey").value.trim()?await geminiAnalyse(text,$("apiKey").value.trim()):fallbackAnalyse(text); }
  catch(e){ result=fallbackAnalyse(text); }
  $("summaryBox").innerHTML="<b>Summary:</b> "+result.summary;
  tasks=[...result.tasks.map(t=>({...t,done:false})),...tasks];
  view="All"; save(); render();
};

function save(){ localStorage.setItem("tasks",JSON.stringify(tasks)); }
function render(){
  const q=$("searchInput").value.toLowerCase(), f=$("filterCategory").value;
  const shown=tasks.map((t,i)=>({...t,i})).filter(t=>
    (view==="All"||bucket(t)===view) &&
    (f==="All"||t.category===f) &&
    t.title.toLowerCase().includes(q));
  $("taskList").innerHTML=shown.map(t=>
    `<li><label><input type="checkbox" ${t.done?"checked":""} onchange="toggleTask(${t.i})">
     <span style="${t.done?'text-decoration:line-through':''}">${t.title}</span></label>
     <button onclick="deleteTask(${t.i})" title="Delete" style="float:right;background:none;border:none;cursor:pointer">🗑 Delete</button>
     <br><small>${t.category} | Owner: ${t.owner||"Me"} | Due: ${t.due||"No date"} | ${t.priority||"Normal"} | ${bucket(t)}</small></li>`
  ).join("")||`<li>No ${view==="All"?"":view+" "}tasks</li>`;
  $("taskCount").textContent=(view==="All"?"All":view)+": "+shown.length+" tasks";
  $("overdueCount").textContent=tasks.filter(t=>bucket(t)==="Overdue").length;
  $("todayCount").textContent=tasks.filter(t=>bucket(t)==="Today").length;
  $("upcomingCount").textContent=tasks.filter(t=>bucket(t)==="Upcoming").length;
  $("doneCount").textContent=tasks.filter(t=>bucket(t)==="Done").length;
}
window.toggleTask=i=>{tasks[i].done=!tasks[i].done;save();render();};
window.deleteTask=i=>{if(confirm("Delete this task?")){tasks.splice(i,1);save();render();}};

// Make the 4 boxes clickable
[["overdueCount","Overdue"],["todayCount","Today"],["upcomingCount","Upcoming"],["doneCount","Done"]].forEach(([id,name])=>{
  const box=$(id).closest(".stat"); box.style.cursor="pointer"; box.title="Show "+name;
  box.onclick=()=>{ view = (view===name ? "All" : name); render(); };
});

$("searchInput").oninput=render;
$("filterCategory").onchange=render;
$("clearBtn").onclick=()=>{if(confirm("Clear all tasks?")){tasks=[];view="All";save();render();}};
$("settingsBtn").onclick=()=>alert("Paste your Gemini key, or leave empty for basic mode.");
$("guestBtn").onclick=()=>alert("Guest mode");
render();
