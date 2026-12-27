let tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
const notesInput = document.getElementById('notesInput');
const taskList = document.getElementById('taskList');
const summaryBox = document.getElementById('summaryBox');
notesInput.oninput = () => { document.getElementById('charCount').textContent = notesInput.value.length + ' / 2000'; };
document.getElementById('sampleBtn').onclick = () => { notesInput.value = "Tomorrow update my CV urgently. Friday practice interview. Study JavaScript notes today. Pay electricity before month end. Call mom tomorrow."; notesInput.oninput(); };
document.getElementById('analyseBtn').onclick = async () => {
  const text = notesInput.value.trim(); if (!text) return alert('Paste notes first');
  const key = document.getElementById('apiKey').value.trim();
  if (!key) { const sentences = text.split('.').map(s => s.trim()).filter(Boolean); summaryBox.innerHTML = `<p><b>Summary:</b> You have ${sentences.length} action items. (Simple mode)</p>`; sentences.forEach(s => tasks.push({id:Date.now()+Math.random(),title:s,category:getCategory(s),priority:getPriority(s),due:getDate(s),done:false})); return saveAndRender(); }
  summaryBox.innerHTML = '<p>AI is thinking...</p>';
  try {
    const today = new Date().toISOString().slice(0,10);
    const prompt = `Today is ${today}. Return ONLY JSON {"summary":"...","tasks":[{"title":"...","category":"Jobs","priority":"High","due":"YYYY-MM-DD"}]} Categories Jobs Study Personal Money. Priorities High Medium Low. Notes: ${text}`;
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent`,{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
    const data = await res.json(); if (!data.candidates) throw new Error(JSON.stringify(data));
    const result = JSON.parse(data.candidates[0].content.parts[0].text.replace(/```json|```/g,'').trim());
    summaryBox.innerHTML = `<p><b>AI Summary:</b> ${result.summary}</p>`;
    result.tasks.forEach(t => tasks.push({id:Date.now()+Math.random(),...t,done:false})); saveAndRender();
  } catch(e) { console.log(e); summaryBox.innerHTML = '<p>AI failed, check API key. Press F12 Console to see error.</p>'; }
};
function getCategory(t){t=t.toLowerCase();if(t.includes('cv')||t.includes('job')||t.includes('interview'))return'Jobs';if(t.includes('study')||t.includes('class')||t.includes('assignment'))return'Study';if(t.includes('pay')||t.includes('money')||t.includes('electricity'))return'Money';return'Personal';}
function getPriority(t){t=t.toLowerCase();if(t.includes('urgent')||t.includes('today')||t.includes('tomorrow'))return'High';if(t.includes('friday'))return'Medium';return'Low';}
function getDate(t){const d=new Date();if(t.toLowerCase().includes('tomorrow'))d.setDate(d.getDate()+1);return d.toISOString().slice(0,10);}
function saveAndRender(){localStorage.setItem('tasks',JSON.stringify(tasks));render();}
function render(){
  const filter=document.getElementById('filterCategory').value; const search=document.getElementById('searchInput').value.toLowerCase(); const today=new Date().toISOString().slice(0,10);
  document.getElementById('overdueCount').textContent=tasks.filter(t=>!t.done&&t.due<today).length;
  document.getElementById('todayCount').textContent=tasks.filter(t=>!t.done&&t.due===today).length;
  document.getElementById('upcomingCount').textContent=tasks.filter(t=>!t.done&&t.due>today).length;
  document.getElementById('doneCount').textContent=tasks.filter(t=>t.done).length;
  document.getElementById('taskCount').textContent=tasks.length+' tasks'; taskList.innerHTML='';
  tasks.filter(t=>(filter==='All'||t.category===filter)&&t.title.toLowerCase().includes(search)).forEach(t=>{
    const li=document.createElement('li');
    li.innerHTML=`<input type="checkbox" ${t.done?'checked':''}><div><div class="task-title">${t.title}</div><span class="badge ${t.category}">${t.category}</span><span class="badge ${t.priority}">${t.priority}</span><span class="due">📅 ${t.due}</span></div><div class="actions"><button class="editBtn">✎</button><button class="deleteBtn">🗑</button></div>`;
    li.querySelector('input').onchange=e=>{t.done=e.target.checked;saveAndRender();};
    li.querySelector('.deleteBtn').onclick=()=>{tasks=tasks.filter(x=>x.id!==t.id);saveAndRender();};
    li.querySelector('.editBtn').onclick=()=>{const n=prompt('Edit task:',t.title);if(n){t.title=n;saveAndRender();}};
    taskList.appendChild(li);
  });
}
document.getElementById('filterCategory').onchange=render;
document.getElementById('searchInput').oninput=render;
document.getElementById('clearBtn').onclick=()=>{if(confirm('Delete all tasks?')){tasks=[];saveAndRender();}};
render();
const savedName = localStorage.getItem('userName');
if (savedName) document.getElementById('guestName').textContent = savedName;
function changeName(){ const name = prompt('Your name:', localStorage.getItem('userName') || ''); if (name) { localStorage.setItem('userName', name); document.getElementById('guestName').textContent = name; } }
document.getElementById('settingsBtn').onclick = changeName;
document.getElementById('guestBtn').onclick = changeName;