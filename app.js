// Simple static demo app
const STATE = {
  user:{role:'guest',name:'Қонақ'},
  users:[
    {username:'employee1',pass:'pass',role:'employee',name:'Аслан',dept:'IT',email:'aslan@corp.kz'},
    {username:'hr',pass:'pass',role:'hr',name:'Айжан',dept:'HR',email:'aizhan@corp.kz'},
    {username:'admin',pass:'admin',role:'admin',name:'Админ',dept:'IT',email:'admin@corp.kz'}
  ],
  announcements:[
    {id:1,title:'Корпоратив портал іске қосылды',body:'CorpHub жүйесі тест режимінде.' ,date:'2025-11-20'}
  ],
  employees:[
    {id:1,name:'Аслан',dept:'IT',title:'Developer',email:'aslan@corp.kz',phone:'+77001112233'},
    {id:2,name:'Гүлнар',dept:'Sales',title:'Sales Lead',email:'gulnar@corp.kz',phone:'+77003334455'}
  ],
  documents:[
    {id:1,title:'Компания саясаты',body:'Компания саясаты — мысал мәтіні.',date:'2025-09-01'}
  ],
  leaveRequests:[],
  chat:[],
  timeLog:[]
};

function q(id){return document.getElementById(id)}
function show(view){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));q(view).classList.add('active')}

function setUser(u){
  STATE.user = u || {role:'guest',name:'Қонақ'}
  q('user-name').textContent = STATE.user.name
  q('dash-user').textContent = STATE.user.name
  q('prof-name').textContent = STATE.user.name
  q('prof-role').textContent = STATE.user.role || 'guest'
  q('login-btn').textContent = STATE.user.role==='guest' ? 'Кіру' : 'Шығу'
  if(STATE.user.role==='hr' || STATE.user.role==='admin') q('new-ann-panel')?.classList.remove('hidden')
  else q('new-ann-panel')?.classList.add('hidden')
}

function tryLogin(u,p){
  const user = STATE.users.find(x=>x.username===u && x.pass===p)
  if(!user){ alert('Қате логин немесе құпия сөз'); return }
  setUser(user); q('modal').classList.add('hidden'); renderAll(); alert('Сәлем, '+user.name)
}

function renderAnnouncements(){
  q('ann-short').innerHTML = ''
  STATE.announcements.slice().reverse().slice(0,3).forEach(a=>{
    const li = document.createElement('li'); li.textContent = a.date + ' — ' + a.title; q('ann-short').appendChild(li)
  })
  q('ann-feed').innerHTML = ''
  STATE.announcements.slice().reverse().forEach(a=>{
    const c = document.createElement('div'); c.className='card'; c.innerHTML = `<h3>${a.title}</h3><p>${a.body}</p><small>${a.date}</small>`; q('ann-feed').appendChild(c)
  })
}

function renderEmployees(list){
  const wrap = q('employee-list'); wrap.innerHTML = ''
  const data = list || STATE.employees
  data.forEach(e=>{
    const n = document.createElement('div'); n.className='card'; n.innerHTML = `<strong>${e.name}</strong><div class="muted">${e.title} • ${e.dept}</div><div>${e.email}</div><button onclick="alert('Профиль: ${e.name}')">Профиль</button>`; wrap.appendChild(n)
  })
}

function renderDocs(){
  q('docs-list').innerHTML = ''
  STATE.documents.forEach(d=>{ const c = document.createElement('div'); c.className='card'; c.innerHTML = `<h3>${d.title}</h3><p class="muted">${d.date}</p><p>${d.body}</p><button onclick="downloadDoc(${d.id})">Жүктеу</button>`; q('docs-list').appendChild(c) })
}

function downloadDoc(id){
  const d = STATE.documents.find(x=>x.id===id)
  const blob = new Blob([d.title+'\n\n'+d.body],{type:'text/plain'}); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=d.title.replace(/\s+/g,'_')+'.txt'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}

function renderLeaveRequests(){ q('leave-requests').innerHTML = STATE.leaveRequests.length? STATE.leaveRequests.map(r=>`<div class="card"><strong>${r.user}</strong><p>${r.type} ${r.from}→${r.to}</p><p>${r.reason}</p></div>`).join('') : '<p class="muted">Өтініштер жоқ</p>' }

function init(){
  document.querySelectorAll('.nav-btn').forEach(b=>b.addEventListener('click',()=>show(b.dataset.view)))
  q('login-btn').onclick = ()=> { if(STATE.user.role==='guest') q('modal').classList.remove('hidden'); else setUser(null); renderAll() }
  q('close-modal').onclick = ()=> q('modal').classList.add('hidden')
  q('do-login').onclick = ()=> tryLogin(q('login-user').value.trim(), q('login-pass').value.trim())

  q('export-csv').onclick = ()=>{
    const rows = STATE.employees.map(e=>[e.name,e.dept,e.title,e.email,e.phone].join(','))
    const csv = ['name,dept,title,email,phone'].concat(rows).join('\n'); const blob = new Blob([csv],{type:'text/csv'}); const url = URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='employees.csv'; a.click(); URL.revokeObjectURL(url)
  }

  q('add-doc').onclick = ()=>{ const t=q('doc-title').value.trim(), b=q('doc-body').value.trim(); if(!t||!b){alert('Толтырыңыз');return}; STATE.documents.push({id:STATE.documents.length+1,title:t,body:b,date:new Date().toISOString().slice(0,10)}); q('doc-title').value=''; q('doc-body').value=''; renderDocs() }

  q('submit-leave').onclick = ()=>{ const type=q('leave-type').value, from=q('leave-from').value, to=q('leave-to').value, reason=q('leave-reason').value; if(!type||!from||!to){alert('Толтырыңыз');return}; STATE.leaveRequests.push({id:STATE.leaveRequests.length+1,user:STATE.user.name||'Қызметкер',type,from,to,reason,date:new Date().toISOString().slice(0,10)}); renderLeaveRequests() }

  q('chat-send').onclick = ()=>{ const msg=q('chat-input').value.trim(); if(!msg) return; STATE.chat.push({user:STATE.user.name||'Қолданушы',text:msg}); q('chat-input').value=''; q('chat-box').innerHTML = STATE.chat.map(m=>`<div><strong>${m.user}:</strong> ${m.text}</div>`).join('') }

  q('start-time').onclick = ()=>{ STATE.timeLog.push('Started: '+new Date().toLocaleString()); q('time-log').innerHTML = STATE.timeLog.join('<br/>') }
  q('stop-time').onclick = ()=>{ STATE.timeLog.push('Stopped: '+new Date().toLocaleString()); q('time-log').innerHTML = STATE.timeLog.join('<br/>') }

  q('download-pdf').onclick = ()=>{ const blob = new Blob(['PDF demo report'],{type:'text/plain'}); const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download='report_demo.pdf'; a.click(); URL.revokeObjectURL(url) }

  // shortcuts
  q('go-docs').onclick = ()=> show('docs')

  setUser(null)
  renderAnnouncements(); renderEmployees(); renderDocs(); renderLeaveRequests()
}

window.addEventListener('DOMContentLoaded', init)
