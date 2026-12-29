export function install({$,safe,openPanel,workbench,agenda,detail,card,sync,board,member,dispatch,metrics,minutes,meetingPanel}){
const request=async payload=>{
 const r=await fetch('/caio',payload?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}:{})
 if(!r.ok)throw Error((await r.text()).slice(0,220)||'Não foi possível salvar')
 return r.json()
}
const guard=fn=>async e=>{e?.preventDefault();const b=e?.currentTarget;if(b?.dataset.lock)return
 if(b)b.dataset.lock='1'
 try{await fn(e)}catch(err){alert(err.message)}finally{if(b)delete b.dataset.lock}}
const btn=(id,t,cl='')=>'<button type="button" class="'+cl+'" id="'+id+'">'+t+'</button>'
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')}
const clock=d=>d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})
const show=d=>d?d.slice(0,10).split('-').reverse().join('/')+' '+d.slice(11):'Sem data'
const pre=s=>'<pre class="paper">'+safe(s)+'</pre>'
const panel=(title,body)=>openPanel(title,'<div class="ops">'+body+'</div>')
const chooseDate=(input,allowEmpty=true)=>{
 if(input.dataset.quick)return
 input.dataset.quick='yes'
 const wrap=document.createElement('div');wrap.className='quickDates'
 const label=document.createElement('small');wrap.append(label)
 const set=d=>{input.value=d;input.dispatchEvent(new Event('change'));refresh()}
 const refresh=()=>{label.textContent=show(input.value);wrap.querySelectorAll('button').forEach(b=>b.classList.toggle('picked',b.dataset.date===input.value))}
 function add(parent,date,title){
 const b=document.createElement('button');b.type='button';b.dataset.date=date;b.textContent=title;b.title=show(date)
 b.onclick=e=>{e.preventDefault();set(date);grid.open=false};parent.append(b)
 }
 for(const [n,name] of [[0,'Hoje'],[1,'Amanhã'],[3,'+3 dias'],[7,'+1 semana'],[15,'+15 dias']])add(wrap,day(n),name)
 if(allowEmpty)add(wrap,'','Sem data')
 const grid=document.createElement('details');grid.innerHTML='<summary>Próximos 30 dias</summary><div class="dates"></div>'
 for(let i=1;i<=30;i++){const d=day(i);add(grid.lastChild,d,new Date(d+'T12:00').toLocaleDateString('pt-BR',{weekday:'short'}).slice(0,3)+' '+d.slice(8))}
 wrap.append(grid);input.after(wrap);input.addEventListener('change',refresh);refresh()
}
let recognition
function enhance(){
 workbench.querySelectorAll('input[type=date]').forEach(i=>chooseDate(i))
 workbench.querySelectorAll('textarea,input[type=text],input:not([type])').forEach(el=>{
 if(el.dataset.mic||el.readOnly||el.hidden)return
 el.dataset.mic='yes'
 const b=document.createElement('button');b.className='dictate';b.type='button';b.textContent='🎙 Ditar';b.title='Ditado do navegador. O áudio pode ser processado pelo serviço de voz do navegador.'
 el.after(b)
 b.onclick=()=>{
 if(recognition){recognition.stop();return}
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
 if(!Speech)return alert('Ditado indisponível neste navegador. No Windows, use Win + H no campo.')
 const r=new Speech();recognition=r;r.lang='pt-BR';r.continuous=true;r.interimResults=false
 r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){el.value=(el.value+' '+e.results[i][0].transcript).trim();el.dispatchEvent(new Event('input',{bubbles:true}))}}
 r.onend=()=>{recognition=null;b.textContent='🎙 Ditar'}
 r.onerror=e=>{if(e.error!=='aborted')alert('Ditado indisponível ('+e.error+'). Confira a permissão ou use Win + H.')}
 try{r.start();b.textContent='■ Parar ditado'}catch{recognition=null}
 }
 })
}
workbench.addEventListener('close',()=>recognition?.stop())
new MutationObserver(changes=>{if(changes.some(x=>x.target===workbench))recognition?.stop();enhance()}).observe(workbench,{subtree:true,childList:true})
function reminder(r={}){
 panel('Lia · compromisso pessoal','<form id="personal"><label>O que devo lembrar?<textarea required maxlength="500" placeholder="Ex. Revisar as capas com a Rita">'+safe(r.title)+'</textarea></label><p>Data</p><input id="dueDate" type="date" value="'+(r.id?r.when.slice(0,10):day())+'"><p id="hourline">Horário <input type="time" id="hh" value="'+(r.when?.slice(11)||'09:00')+'"> Avisar <select id="lead">'+[0,5,15,30,60,1440].map(n=>'<option value="'+n+'" '+(r.minutes===n?'selected':'')+'>'+(n===0?'na hora':n===1440?'1 dia antes':n+' min antes')+'</option>').join('')+'</select></p>'+btn('inHour','Lembrar daqui a 1 hora')+' <button class="call">Salvar com a Lia</button><p>Sem data fica na lista de pendências. Avisos aparecem no Studio aberto. Não convoca a equipe.</p></form>')
 const date=$('dueDate');date.onchange=()=>{$('hourline').hidden=!date.value};date.onchange()
 $('inHour').onclick=()=>{const d=new Date(Date.now()+3600000);date.value=d.toLocaleDateString('sv-SE');date.dispatchEvent(new Event('change'));$('hh').value=clock(d);$('lead').value='0'}
 $('personal').onsubmit=guard(async e=>{await request({op:'remind',id:r.id,title:e.target.querySelector('textarea').value,when:date.value?date.value+'T'+$('hh').value:'',minutes:+$('lead').value});await sync();agenda()})
}
function calendar(){
 const box=document.createElement('section');box.className='ops'
 const list=board().reminders||[]
 box.innerHTML='<h3>Meus compromissos</h3>'+btn('newPersonal','＋ Lembrete pessoal','call')+' '+btn('calendar','Calendário editorial')+' '+btn('liaDay','Abrir expediente')+'<div id="ranges"></div><div id="todo"></div>'
 workbench.querySelector('.sheet').prepend(box)
 $('newPersonal').onclick=()=>reminder();$('calendar').onclick=()=>weekly();$('liaDay').onclick=()=>startDay()
 for(const [n,t] of [[-1,'Pendentes'],[0,'Hoje'],[1,'Amanhã'],[3,'3 dias'],[7,'Semana'],[15,'15 dias'],[30,'30 dias'],[-2,'Sem data'],[-3,'Feitos']]){
 const b=document.createElement('button');b.textContent=t;$('ranges').append(b)
 b.onclick=()=>{
 $('ranges').querySelectorAll('button').forEach(x=>x.classList.toggle('picked',x===b))
 const visible=list.filter(r=>n===-3?r.done:!r.done&&(n===-1||n===-2&&!r.when||n>=0&&r.when&&r.when.slice(0,10)>=day(n===1?1:0)&&r.when.slice(0,10)<=day(n>1?n-1:n)))
 $('todo').innerHTML=visible.map(r=>'<section class="job"><small>'+show(r.when)+'</small><p>'+safe(r.title)+'</p>'+btn('edit'+r.id,'Editar')+btn('finish'+r.id,r.done?'Reabrir':'Concluir')+(r.done?'':btn('later'+r.id,'Adiar 1 hora'))+'</section>').join('')||'<p>Nenhum compromisso neste período.</p>'
 for(const r of visible){
 $('edit'+r.id).onclick=()=>reminder(r)
 $('finish'+r.id).onclick=guard(async()=>{await request({op:'done',id:r.id,done:!r.done});await sync();agenda()})
 if(!r.done)$('later'+r.id).onclick=guard(async()=>{await later(r);agenda()})
 }
 }
 }
 $('ranges').firstChild.click()
}
async function later(r){const d=new Date(Math.max(Date.now(),Date.parse(r.when)||0)+3600000);await request({...r,op:'remind',when:d.toLocaleDateString('sv-SE')+'T'+clock(d),minutes:0});await sync()}
const notice=document.createElement('aside');notice.id='liaNotice';notice.hidden=true;document.body.append(notice)
function notify(){
 const due=(board().reminders||[]).find(r=>!r.done&&r.when&&Date.parse(r.when)-r.minutes*60000<=Date.now()&&!localStorage.getItem('lia-'+r.id+r.when+r.minutes))
 if(!due){notice.hidden=true;return}
 notice.hidden=false;notice.innerHTML='<b>Lia · '+show(due.when)+'</b><p>'+safe(due.title)+'</p>'+btn('snooze','Adiar 1 hora')+btn('ack','Ciente')+btn('goAgenda','Agenda')
 $('snooze').onclick=guard(async()=>{await later(due);notify()})
 $('ack').onclick=()=>{localStorage.setItem('lia-'+due.id+due.when+due.minutes,'1');notify()}
 $('goAgenda').onclick=agenda
}
setInterval(notify,15000);notify()
function weekly(offset=0){
 const jobs=[...board().work,...board().pending].filter(w=>w.status!=='Concluído')
 panel('Calendário editorial',btn('prevWeek','← 7 dias')+btn('nextWeek','7 dias →')+Array.from({length:7},(_,i)=>{
 const d=day(offset+i)
 return '<section class="job"><b>'+show(d)+'</b>'+jobs.filter(w=>w.date===d).map(w=>'<p>'+safe(w.title)+' · '+safe(w.status)+'</p>').join('')+btn('book'+i,'＋ Pauta')+'</section>'
 }).join('')+'<h3>Sem prazo</h3>'+jobs.filter(w=>!w.date).map(w=>'<p>'+safe(w.title)+'</p>').join(''))
 $('prevWeek').onclick=()=>weekly(offset-7);$('nextWeek').onclick=()=>weekly(offset+7)
 for(let i=0;i<7;i++)$('book'+i).onclick=()=>compose('',null,day(i+offset))
}
function compose(body='',owner=null,date=''){
 panel('Pedido ao Caio','<form id="order"><textarea required maxlength="1800" placeholder="Caio, faça um carrossel sobre a trajetória de uma pessoa…">'+safe(body)+'</textarea><div id="suggest"></div><label>Responsável <select id="owner"><option value="">Caio decide</option>'+member.map(x=>'<option value="'+x.id+'" '+(owner===x.id?'selected':'')+'>'+safe(x.name)+' · '+safe(x.role)+'</option>').join('')+'</select></label><p>Prazo da entrega</p><input id="jobDate" type="date" value="'+date+'"><p>Como trabalhar</p><select id="engine"><option value="local">Neste PC · modelo local e dados do Studio</option><option value="manual">Preparar mensagens para os chats vinculados</option><option value="codex">Codex CLI · usa a assinatura</option><option value="claude">Claude Code · exige login e usa a assinatura</option></select><p id="explain"></p><div id="route"></div><button class="call" id="runOrder">Executar no PC</button> '+btn('preview','Ver equipe e mensagens')+'</form>')
 const field=$('order').querySelector('textarea'),engine=$('engine');if(owner===19&&!body)field.value='Lara, crie um carrossel sobre a trajetória de '
 const args=()=>({body:field.value,owner:$('owner').value?+$('owner').value:null,engine:engine.value,date:$('jobDate').value})
 for(const [label,t] of [['Lara','Carrossel sobre a pessoa '],['Métricas','Analise as métricas do Instagram'],['Tendências','Pesquisar tendências do dia'],['Stories','Criar uma sequência de Stories sobre '],['Carrossel X','Criar carrossel Twitter sobre '],['Reels','Criar roteiro de Reels sobre ']]){
 const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{field.value=t;$('owner').value='';$('route').innerHTML='';field.focus()};$('suggest').append(b)}
 engine.onchange=()=>{
 $('runOrder').textContent=engine.value==='manual'?'Preparar mensagens':engine.value==='local'?'Executar no PC':'Executar na assinatura'
 $('explain').textContent=engine.value==='local'?'A produção usa o Qwen no PC. Métricas, agenda e tendências usam dados e regras. “Tarefas do dia” roda os três relatórios. Não envia mensagens aos chats.':engine.value==='manual'?'Cada especialista recebe um texto para você copiar e enviar no chat indicado. Cole o retorno para aprovação.':'O pedido, trechos recentes e referências serão enviados ao aplicativo selecionado. Verifique o limite da sua assinatura. Não retoma a conversa original. Relatórios e agenda permanecem locais.'
 };engine.onchange()
 $('order').oninput=()=>{$('route').innerHTML=''}
 $('preview').onclick=guard(async()=>{const a=await request({...args(),op:'preview'});$('route').innerHTML='<h3>'+safe(a.kind)+' · '+safe(a.name)+'</h3>'+a.prompts.map(x=>pre(x.prompt)).join('')})
 $('order').onsubmit=guard(async()=>{const a=args();if(!a.owner&&a.engine==='local'&&/tarefas do dia|iniciar (o )?expediente|abrir (o )?expediente/i.test(a.body)){await dailyRun();return}const w=await request({...a,op:'start'});await sync();delivery(w)})
}
function delivery(w){
 const a=w.auto,run=['Convocado','Em andamento'].includes(w.status)
 const output=a.result||a.draft
 panel('Missão #'+w.id+' · '+safe(a.kind),'<div id="watch" data-id="'+w.id+'" data-rev="'+w.rev+'"><b>'+safe(a.step)+'</b> · '+safe(a.engine)+'<p>'+safe(w.title)+'</p></div>'+ (output?'<h3>Entrega</h3>'+pre(output)+pre(a.review||''):'')+(w.status==='Em revisão'?btn('approve','Aprovar entrega','call')+'<textarea id="feedback" placeholder="O que deve mudar?"></textarea>'+btn('revise','Pedir ajustes'):'')+(w.status==='Aguardando Daniel'?'<textarea id="received" placeholder="Cole o retorno recebido no chat"></textarea>'+btn('sendBack','Enviar para aprovação')+(a.engine!=='manual'?btn('retry','Tentar novamente'):''):'')+'<h3>Mensagens por especialista</h3>'+a.prompts.map((x,i)=>{
 const m=member.find(m=>m.id===x.id)
 return '<details '+(i===0&&a.engine==='manual'?'open':'')+'><summary>'+safe(m?.name||'Equipe local')+' · '+safe(m?.role||a.kind)+'</summary>'+pre(x.prompt)+btn('copy'+i,'Copiar mensagem')+(m?' <a target="_blank" rel="noopener" href="'+safe(m.url)+'">Abrir conversa ↗</a>':'')+'</details>'
 }).join('')+'<p>O link abre a conversa. Você controla o envio. A aprovação não publica no Instagram.</p><details><summary>Histórico e versões</summary>'+a.versions.map(v=>pre(v.result+'\n'+v.change)).join('')+pre(w.history.join('\n'))+'</details>'+btn('toBoard','Quadro de tarefas')+(w.status!=='Concluído'?btn('cancelJob',run?'Descartar execução':'Cancelar missão'):''))
 a.prompts.forEach((x,i)=>$('copy'+i).onclick=guard(async()=>{await navigator.clipboard.writeText(x.prompt);$('copy'+i).textContent='Copiada ✓'}))
 $('toBoard').onclick=kanban
 for(const [id,op] of [['approve','approve'],['revise','change'],['sendBack','return'],['retry','retry'],['cancelJob','cancel']])if($(id))$(id).onclick=guard(async()=>{
 const next=await request({op,id:w.id,rev:w.rev,body:$('feedback')?.value||$('received')?.value});await sync();delivery(next)})
}
setInterval(()=>{
 const el=$('watch');if(!el||!workbench.open)return
 const w=board().work.find(x=>x.id===+el.dataset.id)
 if(w&&w.rev!==+el.dataset.rev&&!workbench.querySelector('textarea:focus'))delivery(w)
},1200)
function kanban(approval=false){
 const jobs=board().work
 panel(approval?'Aprovações de Daniel':'Quadro de tarefas',btn('newAuto','＋ Pedido ao Caio','call')+' '+btn('fullAgenda','Agenda e missões anteriores')+'<div class="lanes">'+(approval?['Em revisão']:['Convocado','Em andamento','Aguardando Daniel','Em revisão','Concluído']).map(s=>{
 const items=jobs.filter(x=>x.status===s)
 return '<section><b>'+s+' · '+items.length+'</b>'+items.map(w=>'<button data-work="'+w.id+'">'+safe(w.title.slice(0,80))+'<small>'+safe(w.auto?.step||w.date||'Sem prazo')+'</small></button>').join('')+'</section>'
 }).join('')+'</div>')
 $('newAuto').onclick=()=>compose();$('fullAgenda').onclick=agenda
 workbench.querySelectorAll('[data-work]').forEach(b=>b.onclick=()=>detail(jobs.find(w=>w.id===+b.dataset.work)))
}
async function dailyRun(){
 for(const kind of ['Expediente','Métricas','Tendências'])await request({op:'start',body:kind+' · '+day(),kind,engine:'local',date:day()})
 await sync();kanban()
}
const startDay=guard(async()=>{
 const d=await request()
 panel('Expediente da Lia',pre(d.morning)+d.reminders.filter(r=>!r.done).map(r=>'<p>'+show(r.when)+' · '+safe(r.title)+'</p>').join('')+btn('todayTasks','Rodar métricas e tendências','call')+' '+btn('bookPersonal','Novo compromisso')+'<p>Cria o resumo da Lia e duas entregas para revisão com os dados disponíveis. O radar consulta o Google Trends do Brasil.</p>')
 $('bookPersonal').onclick=()=>reminder()
 $('todayTasks').onclick=guard(dailyRun)
})
async function library(radar=false){
 const d=await request()
 if(radar){
 panel('Alice · tendências no Brasil','<p>Google Trends · '+safe(d.trends?.day||'sem coleta')+'</p>'+btn('refreshRadar','Atualizar agora')+(d.trends?.items||[]).map((x,i)=>'<section class="job"><b>'+safe(x.title)+'</b> · '+safe(x.volume)+'<p>'+safe(x.date)+'</p>'+(/^https:\/\//.test(x.url)?'<a target="_blank" rel="noopener" href="'+safe(x.url)+'">Fonte ↗</a> ':'')+btn('keep'+i,'Guardar ideia')+'</section>').join(''))
 $('refreshRadar').onclick=guard(async()=>{await request({op:'radar'});await library(true)})
 d.trends?.items.forEach((x,i)=>$('keep'+i).onclick=guard(async()=>{await request({op:'save',kind:'Ideia',body:x.title+' · '+x.date+' '+x.url});await library()}));return
 }
 panel('Banco de ideias e referências','<select id="kind"><option>Ideia</option><option>Referência</option></select><textarea id="noteBody" placeholder="Ideia, link ou trecho de referência"></textarea>'+btn('saveItem','Guardar','call')+d.notes.map(n=>'<section class="job"><small>'+n.kind+' · '+n.day+'</small>'+pre(n.body)+btn('turn'+n.id,'Criar tarefa')+'</section>').join(''))
 $('saveItem').onclick=guard(async()=>{await request({op:'save',kind:$('kind').value,body:$('noteBody').value});await library()})
 d.notes.forEach(n=>$('turn'+n.id).onclick=()=>compose('Criar post sobre '+n.body))
}
function hub(){
 panel('Central do Caio','<div class="hub">'+[['new','Pedido ao Caio'],['day','Abrir expediente'],['kan','Quadro de tarefas'],['appr','Aprovações'],['personal','Lembrete pessoal'],['week','Calendário editorial'],['library','Ideias e referências'],['trends','Radar de tendências'],['stats','Relatório semanal'],['memo','Memória da equipe'],['minutes','Atas da Lia'],['local','Montar equipe manualmente']].map(([k,n])=>btn('hub'+k,n)).join('')+'</div>')
 const actions=[()=>compose(),startDay,()=>kanban(),()=>kanban(true),()=>reminder(),()=>weekly(),()=>library(),()=>library(true),async()=>panel('Lucas · semana mais recente',pre((await request()).stats)),async()=>{const files=await request({op:'memory'});panel('Memória atualizada no PC','<p>'+files.length+' perfis. A cópia no Drive depende da sincronização do Codex.</p><a href="https://drive.google.com/drive/folders/1VM7BaqjjmeHbUKHcBOSUioyuB3S4C2f4" target="_blank" rel="noopener">Abrir pasta do Drive ↗</a>')},minutes,()=>dispatch()]
 workbench.querySelectorAll('.hub button').forEach((b,i)=>b.onclick=guard(actions[i]))
}
const launch=document.createElement('button');launch.id='caio';launch.textContent='Caio · Central';launch.onclick=hub;$('decor').prepend(launch)
const area=document.createElement('button');area.id='fastOrder';area.textContent='Dar comando';area.onclick=()=>compose();launch.after(area)
return {calendar,delivery,compose,hub,kanban}
}