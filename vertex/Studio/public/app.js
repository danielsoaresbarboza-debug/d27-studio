import {office,portrait} from './office.js'
import {nick} from './teams.js'
import {flows,states,suggest} from './model.js'
import {draw,status,colors} from './campus.js'
const $=s=>document.querySelector(s),panel=$('aside'),modal=$('dialog')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const labels=[...states,'Disponível'],dot=i=>'<i style="background:'+colors[i]+'"></i>'
const tabs=['Missões','Equipe','Atas','Salas','Dados','Fila','Agência','Contas','Acervo']
let d,tab=0,id,filter='',query=''
const active=()=>d.agents.filter(a=>a.active),agent=i=>d.agents.find(a=>a.id===i),mission=()=>d.missions.find(m=>m.id===id)
const button=(text,action,n='',cl='')=>'<button class="'+cl+'" data-action="'+action+'" data-n="'+n+'">'+text+'</button>'
const link=(url,text)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+text+' ↗</a>'
const field=(name,title,value='',type='text',limit=300,optional=false)=>'<label>'+title+'<input name="'+name+'" type="'+type+'" maxlength="'+limit+'" value="'+esc(value)+'" '+(optional?'':'required')+'></label>'
const area=(name,title,required=true)=>'<label>'+title+'<textarea name="'+name+'" maxlength="30000" '+(required?'required':'')+'></textarea></label>'
const select=(name,title,values,v)=>'<label>'+title+'<select name="'+name+'">'+values.map(item=>{const [key,text]=Array.isArray(item)?item:[item,item];return '<option value="'+esc(key)+'" '+(v===key?'selected':'')+'>'+esc(text)+'</option>'}).join('')+'</select></label>'
const owners=v=>select('owner','Responsável',active().map(a=>[a.id,a.name]),v)
const cards=xs=>xs.map(x=>'<article>'+esc(x)+'</article>').join('')||'<p>Nenhum registro.</p>'
const pct=m=>Math.round(100*m.tasks.filter(t=>t.status===states[3]).length/m.tasks.length)
async function save(p,after=()=>{}){
 try{
 const r=await fetch('/api',p?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...p,rev:d.rev})}:{})
 if(!r.ok)throw Error(await r.text())
 d=await r.json();modal.close();after();render()
 }catch(e){alert('Não foi possível atualizar. '+e.message)}
}
function form(title,html,fn,submit='Salvar'){
 modal.innerHTML='<button id="close" aria-label="Fechar">×</button><h2>'+title+'</h2><form>'+html+'<button class="gold">'+submit+'</button></form>'
 $('#close').onclick=()=>modal.close()
 $('form').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);e.submitter.disabled=true;try{await fn(Object.fromEntries(f),f)}catch(e){alert(e.message)}finally{e.submitter.disabled=false}}
 modal.showModal()
}
const guided=m=>m.tasks.length>1&&m.tasks[0].owner===0
const stageName=(m,t)=>guided(m)&&m.tasks[0]===t?'Planejar e distribuir':t.name
function create(){
 form('Nova missão','<p>Gerente · @danielbarboza.pro</p>'+field('title','O que vamos produzir?')+select('flow','Formato sugerido',Object.keys(flows))+select('priority','Prioridade',['Alta','Normal','Baixa'],'Normal')+field('date','Prazo','','date',20,true)+'<label><input type="checkbox" id="guided"> Gerente primeiro · passagem guiada</label><p id="hint"></p><details open><summary>Equipe em ordem de execução</summary><div id="team"></div></details>',(p,f)=>{
 const team=f.getAll('member').map(Number)
 if($('#guided').checked&&(team[0]!==0||team.length<2))return alert('Selecione o Gerente e pelo menos mais um especialista.')
 return save({...p,op:'create',team},()=>{id=d.missions[0].id;document.body.classList.add('drawer');tab=0;requestAnimationFrame(focusPanel)})
 },'Criar e convocar')
 const flow=$('[name=flow]')
 function team(){
 const guide=$('#guided').checked
 const topic=$('[name=title]').value
 const extras=[]
 if(/revis|checag|fontes|ortograf|corrig/i.test(topic))extras.push(14)
 if(/publicar|publicação|agendar|social media|calendário|feed/i.test(topic))extras.push(15)
 const base=guide?[0,...[...flows[flow.value],8].filter(i=>agent(i)?.active&&agent(i).url)]:[...flows[flow.value],0,8]
 const ids=[...base.filter(i=>i!==8),...extras,...base.filter(i=>i===8)].filter(i=>agent(i)?.active)
 $('#hint').textContent=guide?'O Gerente abre a sequência. Pré-selecionei os especialistas do formato com chat vinculado. Revisão e publicação também entram quando solicitadas na pauta. Confira a equipe. Envio e retorno são manuais.':'Use o modo guiado para passar o briefing ao próximo especialista após cada aprovação.'
 $('#team').innerHTML=[...new Set([...ids,...active().map(a=>a.id)])].map(i=>agent(i)?.active?'<label><input type="checkbox" name="member" value="'+i+'" '+(ids.includes(i)?'checked':'')+'> '+esc(agent(i).name)+(agent(i).url?' · chat vinculado':'')+'</label>':'').join('')+'<small>Selecione de 1 a 8 participantes. Cada etapa depende da anterior.</small>'
 }
 $('[name=title]').oninput=e=>{flow.value=suggest(e.target.value);team()};flow.onchange=team;$('#guided').onchange=team;team()
}
function related(a){
 const links=Array.isArray(a.chatLinks)?a.chatLinks.filter(x=>x&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(x.id)&&['codex','chatgpt'].includes(x.kind)):[]
 if(!links.length)return ''
 return '<details class="related"><summary>Outras conversas ('+links.length+')</summary>'+links.map(x=>link((x.kind==='codex'?'codex://threads/':'https://chatgpt.com/c/')+x.id,esc(x.title)+(x.kind==='codex'?' · Codex':''))).join('')+'</details>'
}
function edit(a={}){
 const isAgent='role'in a,list=isAgent?d.agents:d.rooms
 form(isAgent?'Especialista':'Escritório',(a.url?link(a.url,'Abrir conversa'):'')+(isAgent&&a.id!=null?button('Personalizar','identity',a.id)+button('Conversar','direct',a.id):'')+(a.chatTitle?.url===a.url&&a.chatTitle?'<p>'+esc(a.chatTitle.title)+'</p>':'')+related(a)+(a.id===0&&isAgent?button('Relatórios','reports')+button('Nova missão','create'):'')+field('name','Nome',a.name,'text',20)+(isAgent?field('role','Função',a.role,'text',100)+field('url','Conversa no ChatGPT ou Claude',a.url,'url',2000,true)+select('room','Sala',d.rooms.map(r=>[r.id,r.name]),a.room)+'<label><input name="active" type="checkbox" '+(a.active!==false?'checked':'')+'> Ativo</label>':'<label><input type="checkbox" name="flip" '+(a.flip?'checked':'')+'> Inverter posições das mesas, plantas e estante</label>')+select('position','Posição',Array.from({length:list.length+(a.id==null)},(_,i)=>[i,i+1]),a.id==null?list.length:list.indexOf(a)),p=>save({...p,id:a.id,op:isAgent?'agent':'room',room:+p.room,active:!!p.active,flip:!!p.flip,position:+p.position}))
}
function list(){
 const ms=d.missions.filter(m=>(!filter||(filter==='Aprovadas'?m.done:filter==='Abertas'?!m.done:m.tasks.some(t=>t.status===filter)))&&[m.id,m.title,m.priority,m.flow,...m.tasks.flatMap(t=>[t.name,agent(t.owner).name])].join(' ').toLowerCase().includes(query.toLowerCase()))
 $('#results').innerHTML=ms.map(m=>button('<small>'+m.id+' · '+(m.done?'Aprovada':esc(m.priority))+'</small><h3>'+esc(m.title)+'</h3>'+pct(m)+'% · '+esc(m.date||'Sem prazo')+'<progress value="'+pct(m)+'" max="100"></progress>','open',m.id,'card')).join('')||'<article><h3>'+(d.missions.length?'Nenhuma correspondência':'Qual é a próxima pauta?')+'</h3><p>O Gerente organiza as etapas e convoca os especialistas.</p>'+button('Criar missão','create')+'</article>'
}
function aiPanel(m){
 const run=d.running?.find(x=>x.mid===m.id)
 return '<div class="row">'+(run?button('Parar IA','cancel',m.id)+'<small>'+ (run.state==='running'?'Gerando entrega…':'Na fila ou aguardando revisão')+'</small>':button('Reunir no ChatGPT','meetingChat',m.id,'gold')+button('Executar com IA','execute',m.id))+'</div>'+(m.error?'<p class="late">'+esc(m.error)+'</p>':'')
}
function detail(m){
 return button('← Missões','back')+'<hr><small>'+m.id+' · '+esc(m.flow)+'</small><article><h2>'+esc(m.title)+'</h2>'+esc(m.priority)+' · '+esc(m.date||'Sem prazo')+' · '+pct(m)+'%<progress max="100" value="'+pct(m)+'"></progress></article>'+(m.files.some(x=>x.split('\n')[0].includes('Comando D27'))?'<p>Rascunho e comando preparados</p>'+button('Ver comando','commandView',m.id,'gold'):'')+(m.done?'':button('Receber resultado','returnWork',m.id)+aiPanel(m))+(m.done?'<h3>✓ Aprovada</h3>':button(d.meeting===id?'Encerrar reunião':'Convocar equipe','meet'))+dispatchPanel(m)+'<hr><h3>Tarefas manuais</h3><p>O andamento é informado pela equipe. Chats externos não executam tarefas no Studio.</p>'+m.tasks.map((t,i)=>{
 const a=agent(t.owner)
 return '<article>'+dot(states.indexOf(t.status))+esc(t.status)+' · <time data-key="'+m.id+'_'+i+'">'+clock(t)+'</time><h3>'+(i+1)+'. '+esc(stageName(m,t))+'</h3>'+esc(nick(a))+' · '+esc(a.name)+(t.provider?' · '+esc(t.provider):'')+' · '+esc(t.priority||m.priority)+' · '+esc(t.date||m.date||'Sem prazo')+(t.dep>=0?' · Após etapa '+(t.dep+1):'')+'<div class="row">'+(m.done?'':workButtons(m,t,i)+button('Atualizar','task',i))+(a.url?link(a.url,'Chat'):button('Vincular chat','agent',a.id))+'</div>'+related(a)+'</article>'
 }).join('')+'<hr><h3>Entregas e versões</h3>'+(m.done?'':button('Registrar entrega','file'))+cards(m.files)+(m.done?'':button('Aprovar missão','approve','','gold'))+'<hr><h3>Atas</h3>'+button('Nova ata','note')+cards(m.notes)+'<details><summary>Histórico</summary>'+cards(m.log)+'</details>'
}
function render(){
 draw(d,studio.speak);studio.render()
 $('#count').textContent=active().length+' especialistas'
 $('nav').innerHTML=button('Campus','campus','','home')+[0,1,6,7,5,2,3,8,4].map(i=>button(tabs[i],'tab',i,tab===i?'active':'')).join('')
 $('footer').innerHTML=[5,0,1,2,4].map(i=>'<span>'+dot(i)+labels[i]+'</span>').join('')+(d.meeting?button('Reunião · '+d.meeting,'open',d.meeting):'')
 panel.innerHTML='<h2>'+tabs[tab]+'</h2>'
 if(tab===7)panel.innerHTML+=studio.accounts()
 else if(tab===8)panel.innerHTML+=studio.library()
 else if(tab===0){
 if(mission())panel.innerHTML=detail(mission())
 else{
 panel.innerHTML+=button('Missão personalizada','advanced')+field('search','Buscar por pauta, ID ou responsável',query,'search',300,true)+select('filter','Status',[['','Todos'],'Abertas','Aprovadas',...states],filter)+'<div id="results"></div>'
 $('[name=search]').oninput=e=>{query=e.target.value;list()};$('[name=filter]').onchange=e=>{filter=e.target.value;list()};list()
 }
 }else if(tab===5)queue()
 else if(tab===6)agency()
 else if(tab===1)panel.innerHTML+=button('📁 Conversas','folders','','gold')+button('＋ Especialista','add')+button('Vincular em lote','batch')+d.agents.map(a=>button(portrait(a,'mini')+' '+esc(nick(a))+' · '+(a.active?dot(status(a.id)):'')+esc(a.name)+' · '+(a.active?labels[status(a.id)]:'Inativo')+'<br><small>'+esc(a.role)+' · '+(a.url?'Chat vinculado':'Sem chat principal')+(a.chatLinks?.length?' · +'+Number(a.chatLinks.length):'')+'</small>','agent',a.id,'card')).join('')
 else if(tab===2)panel.innerHTML+=cards((d.minutes||[]).map(x=>x.at+' · '+x.people+'\n'+x.content))+d.missions.map(m=>button(m.id+' · '+esc(m.title),'open',m.id,'card')+cards(m.notes)).join('')||'<p>Crie uma missão para registrar a primeira ata.</p>'
 else if(tab===3)panel.innerHTML+=button('＋ Sala','room',-1)+button('Restaurar anterior','undo')+d.rooms.map(r=>button(esc(r.name)+' · '+active().filter(a=>a.room===r.id).length+'/2','room',r.id,'card')).join('')
 else panel.innerHTML+='<p>Banco SQLite local. Exporte uma cópia antes de restaurar dados.</p>'+button('Exportar JSON','export')+field('import','Restaurar backup','','file')+'<hr><p>Atalhos externos · sem sincronização</p>'+link('https://drive.google.com/drive/folders/1bN4Q5_slwHb-rxO7CvsPnhUXNfSuINZN','Drive D27')+link('https://github.com/','GitHub')+link('https://www.canva.com/','Canva')
 panel.insertAdjacentHTML('afterbegin',button('×','campus','','hidePanel'))
 if(tab===4)$('[name=import]').onchange=async e=>{try{const data=JSON.parse(await e.target.files[0].text());if(confirm('Substituir dados locais pelo backup e limpar versões de layout?'))save({op:'import',data})}catch{alert('Arquivo inválido')}}
}
function focusPanel(){if(innerWidth<=650||innerWidth<=920&&innerWidth>innerHeight)panel.scrollIntoView({block:'start'})}
let lane='Todas',person='Todos'
const blocked=(m,t)=>t.dep>=0&&m.tasks[t.dep].status!==states[3]
const busy=t=>d.missions.some(m=>m.tasks.some(x=>x!==t&&x.owner===t.owner&&x.status===states[1]))
const group=(m,t)=>blocked(m,t)?'Dependências':t.status===states[0]?(busy(t)?'Ocupado':'Prontas'):t.status
function workButtons(m,t,i){
 const key=m.id+'_'+i
 const go=(name,action,cl='gold')=>button(name,action,key,cl)
 if(blocked(m,t))return '<small>Aguarda etapa '+(t.dep+1)+'</small>'
 if(t.status===states[3])return ''
 let out=go('Briefing','brief','')
 if(t.status===states[1])return out+go('Entregar','deliver')+go('Pausar','pause','')
 if(t.status===states[2])return go('Revisar','review')
 return out+(busy(t)?'<small>Especialista ocupado</small>':go(t.elapsed||t.feedback?'Retomar':'Iniciar','start'))
}
function clock(t){
 const ms=(t.elapsed||0)+(t.started?Math.max(0,Date.now()-t.started):0)
 return new Date(ms%86400000).toISOString().slice(11,19).replace(/^../,String(Math.floor(ms/3600000)).padStart(2,'0'))
}
function resolve(key){
 const [mid,n]=key.split('_'),m=d.missions.find(x=>x.id===mid),index=+n,t=m.tasks[index]
 const update=(status,comment='',result='',after)=>save({op:'task',id:mid,index,owner:t.owner,dep:t.dep,date:t.date||m.date,priority:t.priority||m.priority,status,comment,result},after)
 return {m,t,index,update,a:agent(t.owner)}
}
function queue(){
 let rows=d.missions.filter(m=>!m.done).flatMap(m=>m.tasks.map((t,i)=>({m,t,i,g:group(m,t),date:t.date||m.date,priority:t.priority||m.priority}))).filter(r=>r.g!==states[3])
 const order=['Em execução','Em revisão','Ajustes','Prontas','Ocupado','Dependências']
 const rank=p=>['Alta','Normal','Baixa'].indexOf(p)
 rows.sort((a,b)=>order.indexOf(a.g)-order.indexOf(b.g)||rank(a.priority)-rank(b.priority)||(a.date||'9999').localeCompare(b.date||'9999'))
 panel.innerHTML+='<p>Execução manual · '+rows.length+' em aberto</p><div class="filters">'+select('lane','Etapa',['Todas',...order],lane)+select('person','Responsável',['Todos',...active().map(a=>[String(a.id),a.name])],person)+'</div><div class="jobs">'+(rows.filter(r=>(lane==='Todas'||lane===r.g)&&(person==='Todos'||person===String(r.t.owner))).map(({m,t,i,g,date,priority})=>{
 const a=agent(t.owner)
 return '<article><small>'+dot(states.indexOf(t.status))+g+' · '+esc(priority)+' · <time data-key="'+m.id+'_'+i+'">'+clock(t)+'</time></small><h3>'+esc(stageName(m,t))+'</h3>'+esc(a.name)+(date?' · '+(date<new Date().toLocaleDateString('sv-SE')?'⚠ Atraso · ':'')+date.split('-').reverse().join('/'):'')+'<div class="row">'+workButtons(m,t,i)+(a.url?link(a.url,'Chat'):button('Vincular','agent',a.id))+'</div>'+button(esc(m.title)+' ↗','open',m.id,'plain')+'</article>'
 }).join('')||'<article>Sem tarefas neste filtro.</article>')+'</div>'
 $('[name=lane]').onchange=e=>{lane=e.target.value;render()}
 $('[name=person]').onchange=e=>{person=e.target.value;render()}
}
setInterval(()=>document.querySelectorAll('time[data-key]').forEach(el=>el.textContent=clock(resolve(el.dataset.key).t)),1000)
const localDay=date=>date.toLocaleDateString('sv-SE')
let selectedDay=localDay(new Date()),scheduleView='Agenda'
function dayOffset(day,n){
 const date=new Date(day+'T12:00:00')
 date.setDate(date.getDate()+n)
 return localDay(date)
}
let order='date',igQuery=''
let reportIndex=0
const reports=()=>d.instagram?.reports||[]
function reportPanel(){
 const report=reports()[reportIndex]||reports()[0]
 if(!report){panel.innerHTML+='<p>Nenhuma análise salva.</p>';return}
 const {title,text,ideas,count,date,views,saved,shares}=report
 const format=n=>n.toLocaleString('pt-BR')
 panel.innerHTML+=select('edition','Histórico do Gerente',reports().map((r,i)=>[i,r.date.split('-').reverse().join('/')+' · '+r.title]),reportIndex)+
 '<article><small>Instagram · '+count+' publicações</small><h3>'+esc(title)+'</h3><p>'+format(views)+' visualizações · '+format(saved)+' salvos · '+format(shares)+' compartilhamentos</p>'+button('Discutir com o Gerente','discuss','','gold')+'</article>'+
 '<article>'+esc(text)+'</article><h3>Pautas sugeridas</h3><p>Escolha uma pauta para preparar a missão e conferir a equipe.</p>'+ideas.map((v,i)=>button(esc(v)+'<br><small>Preparar missão →</small>','pitch',i,'card')).join('')
 $('[name=edition]').onchange=e=>{reportIndex=Number(e.target.value);render()}
}
function batchLinks(){
 const missing=d.agents.filter(a=>!a.url)
 const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
 form('Vincular conversas','<p>Uma conversa por linha, com título e URL privada. Exemplo: Pesquisa https://chatgpt.com/c/…</p><p>Somente os especialistas sem vínculo aparecem aqui. Confira cada correspondência antes de salvar.</p>'+area('links','Títulos e links')+'<div id="match"></div>',async()=>{
  const chosen=[...modal.querySelectorAll('[data-chat]')].filter(x=>x.value!=='')
  if(!chosen.length)return alert('Selecione pelo menos uma correspondência.')
  if(new Set(chosen.map(x=>x.value)).size!==chosen.length)return alert('Escolha apenas um chat por pessoa.')
  try{
   for(const item of chosen){
    const a=agent(+item.value)
    if(!a||a.url)continue
    const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...a,op:'agent',rev:d.rev,url:item.dataset.chat,position:d.agents.indexOf(a)})})
    if(!r.ok)throw Error(await r.text())
    d=await r.json()
   }
   modal.close();render()
  }catch(e){render();alert('Importação interrompida. Os vínculos já gravados foram mantidos. '+e.message)}
 },'Salvar vínculos')
 $('[name=links]').oninput=e=>{
  const seen=new Set(d.agents.map(a=>a.url))
  const html=[]
  for(const line of e.target.value.split(/\r?\n/)){
   const raw=line.match(/https:\/\/[^\s<>"]+/)?.[0]
   if(!raw)continue
   let u;try{u=new URL(raw)}catch{continue}
   if(u.username||u.password||!['chatgpt.com','chat.openai.com','claude.ai'].includes(u.host)||!/^\/(?:g\/[^/]+\/)?(?:c|chat)\/[a-zA-Z0-9_-]+\/?$/.test(u.pathname))continue
   const url=u.origin+u.pathname
   if(seen.has(url))continue
   seen.add(url)
   const title=line.replace(raw,'').trim()
   const match=missing.find(a=>normalize(a.name)===normalize(title))
   html.push('<article><small>'+esc(title||u.host)+' · '+esc(url)+'</small>'+select('target','Especialista',[['','Ignorar'],...missing.map(a=>[a.id,a.name])],match?.id??'').replace('<select ','<select data-chat="'+esc(url)+'" ')+'</article>')
  }
  $('#match').innerHTML=html.join('')||'<p>Nenhum link privado novo reconhecido.</p>'
 }
}


function instagramPanel(){
 const ig=d.instagram
 panel.innerHTML+='<div class="row">'+link('https://www.instagram.com/danielbarboza.pro/','@danielbarboza.pro')+button('Reler base local','sync')+'</div>'
 if(!ig?.posts){panel.innerHTML+='<p>Sem dados locais. Importe uma consulta do Windsor.ai.</p>';return}
 const entries=Object.entries(ig.posts)
 const previous=Object.keys(ig.history).sort().at(-2)
 panel.innerHTML+='<p>'+entries.length+' publicações armazenadas · Windsor.ai · '+ig.updated.split('-').reverse().join('/')+'</p><p>Ordem por data ou desempenho. A posição na grade precisa ser conferida no Instagram.</p>'+select('igSort','Ordenar por',[['date','Mais recentes'],['reach','Alcance'],['saved','Salvamentos'],['shares','Compartilhamentos'],['views','Visualizações']],order)+field('igQuery','Texto da legenda',igQuery,'search',180,true)+'<div id="posts" class="jobs"></div>'
 function posts(){
  $('#posts').innerHTML=entries.filter(([,x])=>x.caption.toLowerCase().includes(igQuery.toLowerCase())).sort(([,a],[,b])=>order==='date'?b.date.localeCompare(a.date):(b[order]??-1)-(a[order]??-1)).map(([key,x])=>{
   const prior=ig.history[previous]?.[key]?.reach
   const diff=previous&&x.updated===ig.updated&&prior!=null&&x.reach!=null?x.reach-prior:null
   return '<article><small>'+x.date.split('-').reverse().join('/')+' · '+({IMAGE:'Imagem',CAROUSEL_ALBUM:'Carrossel',REELS:'Reel'}[x.type]||'Post')+'</small><p>'+esc(x.caption.slice(0,105))+'</p>Alcance '+(x.reach??'—')+(diff!=null?' ('+(diff>0?'+':'')+diff+' desde '+previous+')':'')+' · Visualizações '+(x.views??'—')+'<br>Salvos '+(x.saved??'—')+' · Compartilhamentos '+(x.shares??'—')+'<div class="row">'+link(x.url,'Ver post')+button('Analisar','analyze',key)+'</div></article>'
  }).join('')||'<p>Nenhuma publicação encontrada.</p>'
 }
 $('[name=igQuery]').oninput=e=>{igQuery=e.target.value;posts()}
 $('[name=igSort]').onchange=e=>{order=e.target.value;posts()}
 posts()
}
function agency(){
 const rows=d.missions.filter(m=>!m.done).flatMap(m=>m.tasks.map((t,i)=>({t,m,i,date:t.date||m.date}))).filter(x=>x.t.status!==states[3])
 const today=localDay(new Date())
 const late=x=>x.date&&x.date<today
 panel.innerHTML+='<div class="row">'+['Agenda','Carga da equipe','Instagram','Relatórios'].map(v=>button(v,'view',v,v===scheduleView?'active':'')).join('')+'</div>'
 if(scheduleView==='Relatórios')return reportPanel()
 if(scheduleView==='Instagram')return instagramPanel()
 if(scheduleView!=='Agenda'){
  const loads=active().map(a=>({a,list:rows.filter(x=>x.t.owner===a.id)})).sort((a,b)=>b.list.length-a.list.length)
  const max=Math.max(1,...loads.map(x=>x.list.length))
  panel.innerHTML+='<p>Tarefas abertas por especialista, incluindo as que aguardam outra etapa. Selecione uma pessoa para abrir a fila.</p><div class="jobs">'+loads.map(({a,list})=>{
   const overdue=list.filter(late).length
   return button(dot(status(a.id))+esc(a.name)+' · '+list.length+'<progress value="'+list.length+'" max="'+max+'"></progress><small>'+list.filter(x=>x.t.status===states[1]).length+' em execução · '+list.filter(x=>blocked(x.m,x.t)).length+' bloqueadas</small>'+(overdue?'<div class="late">'+overdue+' em atraso</div>':''),'workload',a.id,'card')
  }).join('')+'</div>'
  return
 }
 const first=selectedDay.slice(0,7)+'-01',date=new Date(first+'T12:00:00')
 const count=new Date(date.getFullYear(),date.getMonth()+1,0).getDate()
 const days=Array.from({length:count},(_,i)=>dayOffset(first,i))
 const overdue=rows.filter(late).length,undated=rows.filter(x=>!x.date).length
 const dates=d.missions.filter(m=>!m.done&&m.date)
 panel.innerHTML+='<p>Prazos de produção · '+rows.length+' tarefas abertas</p><div class="month">'+button('‹','month',-1)+'<strong>'+date.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</strong>'+button('›','month',1)+'</div><div class="calendar">'+['D','S','T','Q','Q','S','S'].map(s=>'<small>'+s+'</small>').join('')+'<span></span>'.repeat(date.getDay())+days.map((day,i)=>{
  const marked=dates.some(m=>m.date===day)||rows.some(x=>x.date===day)
  return button(String(i+1),'day',day,[day===selectedDay?'gold':'',day===today?'today':'',marked?'marked':''].join(' '))
 }).join('')+'</div><div class="row">'+button('Hoje','day',today)+button('Atrasos ('+overdue+')','range','late')+button('Sem prazo ('+undated+')','range','none')+'</div><div id="agenda"></div>'
 function show(range){
  const filtered=rows.filter(x=>range==='late'?late(x):range==='none'?!x.date:x.date===selectedDay)
  const missions=range?'':dates.filter(m=>m.date===selectedDay).map(m=>button('Prazo da missão · '+esc(m.title),'open',m.id,'card')).join('')
  $('#agenda').innerHTML='<h3>'+(range==='late'?'Em atraso':range==='none'?'Sem prazo':selectedDay.split('-').reverse().join('/'))+'</h3>'+missions+'<div class="jobs">'+(filtered.sort((a,b)=>a.date.localeCompare(b.date)).map(({t,m,i,date})=>'<article><small>'+esc(m.title)+'</small><h3>'+esc(stageName(m,t))+'</h3>'+esc(agent(t.owner).name)+' · '+group(m,t)+'<div class="row">'+(date?'<small class="'+(date<today?'late':'')+'">'+date.split('-').reverse().join('/')+'</small>':'')+button('Editar etapa','reschedule',m.id+'_'+i)+button('Missão','open',m.id)+'</div></article>').join('')||(!missions?'<p>Nenhuma tarefa neste período.</p>':''))+'</div>'
 }
 panel.querySelectorAll('[data-action=range]').forEach(b=>{b.onclick=e=>{e.stopPropagation();show(b.dataset.n)}})
 show()
}


function dispatchPanel(m){
 if(m.done||!guided(m))return ''
 const next=m.tasks.findIndex(t=>t.status!==states[3]&&!blocked(m,t))
 if(next<0)return '<article><h3>Etapas concluídas</h3>'+button('Ver consolidado','bundle',m.id)+'</article>'
 const t=m.tasks[next],a=agent(t.owner)
 return '<article><small>'+(guided(m)?'Passagem guiada':'Próxima ação')+' · '+(next+1)+' de '+m.tasks.length+'</small><h3>'+esc(a.name)+'</h3><p>'+esc(stageName(m,t))+'</p><div class="row">'+workButtons(m,t,next)+'</div></article>'
}
function follow(mid,index){
 const m=d.missions.find(x=>x.id===mid)
 const next=m.tasks.findIndex(t=>t.dep===index&&t.status===states[0]&&!busy(t))
 if(next>=0)actions.brief(mid+'_'+next)
 else if(m.tasks.every(t=>t.status===states[3]))actions.bundle(mid)
}
async function copyBrief(){
 try{await navigator.clipboard.writeText($('#copy').value);$('form button.gold').textContent='Copiado ✓'}
 catch{$('#copy').select();alert('Use Ctrl+C para copiar.')}
}
const actions={
 batch:batchLinks,
 reports:()=>{modal.close();scheduleView='Relatórios';actions.tab(6)},
 pitch:i=>{
  const idea=reports()[reportIndex].ideas[i]
  create()
  $('[name=title]').value=idea
  $('[name=flow]').value=idea.startsWith('Imagem')?'Personalizado':suggest(idea)

  $('#guided').checked=true
  $('[name=flow]').onchange()
  const crew=idea.startsWith('Imagem')?[0,7,6,14,15]:[0,...flows[$('[name=flow]').value],14,15]
  for(const input of modal.querySelectorAll('[name=member]'))input.checked=crew.includes(+input.value)
 },
 discuss:()=>{
  const r=reports()[reportIndex]
  const value=[r.title,r.date+' · '+r.count+' publicações · '+r.views+' visualizações · '+r.saved+' salvamentos · '+r.shares+' compartilhamentos',r.text,...r.ideas,'Como Gerente do D27, escolha uma pauta para hoje, justifique pelos dados e distribua as etapas entre os especialistas.'].join('\n\n')
  form('Discutir com o Gerente','<p>Confira o relatório e cole o texto na conversa. O Studio não envia mensagens sozinho.</p><textarea id="copy" rows="10">'+esc(value)+'</textarea>'+(agent(0).url?link(agent(0).url,'Abrir conversa'):' '),copyBrief,'Copiar relatório')
 },
 sync:async()=>{
  try{const r=await fetch('/api');if(!r.ok)throw Error();d=await r.json();render()}catch{alert('Falha ao reler a base local.')}
 },
 analyze:key=>{
  const post=d.instagram.posts[key]
  create()
  $('[name=title]').value='Analisar desempenho e posição no feed · '+post.url+' · Alcance '+(post.reach??'indisponível')+', salvos '+(post.saved??'indisponível')+', compartilhamentos '+(post.shares??'indisponível')+'. Recomendar mudanças sem publicar.'
  $('[name=flow]').value='Métricas';$('[name=flow]').onchange()
 },

 bundle:mid=>{
  const m=d.missions.find(x=>x.id===mid)
  const text=[m.id+' · '+m.title,...m.tasks.map(t=>agent(t.owner).name+' — '+stageName(m,t)+'\n'+(t.result||'[Sem resultado vinculado]'))].join('\n\n')
  form('Consolidado','<p>Última entrega de cada etapa. A aprovação final continua na missão.</p><textarea id="copy" rows="14">'+esc(text)+'</textarea>',copyBrief,'Copiar consolidado')
 },
 chatcopy:async key=>{
  const {a}=resolve(key)
  if(!a.url)return
  const copy=copyBrief()
  window.open(a.url,'_blank','noopener,noreferrer')
  await copy
 },
 launch:key=>resolve(key).update(states[1],'Início manual','',()=>actions.brief(key)),

 view:v=>{scheduleView=v;render()},
 day:date=>{selectedDay=date;render()},
 month:n=>{
  const next=new Date(selectedDay+'T12:00:00')
  next.setDate(1);next.setMonth(next.getMonth()+Number(n));selectedDay=localDay(next);render()
 },
 workload:n=>{person=n;lane='Todas';actions.tab(5)},
 reschedule:key=>{const {m,index}=resolve(key);id=m.id;actions.task(index)},

 start:key=>guided(resolve(key).m)?actions.launch(key):resolve(key).update(states[1]),
 pause:key=>resolve(key).update(states[0],'Pausa manual'),
 brief:key=>{
 const {m,t,a,index}=resolve(key)
 const upstream=[],seen=new Set()
 for(let j=t.dep;j>=0&&!seen.has(j);j=m.tasks[j].dep){seen.add(j);const x=m.tasks[j];if(x.result&&x.status===states[3])upstream.unshift('Entrega aprovada de '+agent(x.owner).name+' — '+x.result)}
 const plan=guided(m)&&index===0?'Prepare o plano editorial desta missão. Para cada especialista abaixo, indique objetivo, instruções, formato de saída e critério de revisão, respeitando a sequência. Não afirme ter enviado mensagens.\n'+m.tasks.slice(1).map((x,i)=>(i+1)+'. '+agent(x.owner).name+' — '+x.name).join('\n'):'Execute somente sua etapa. Use os materiais recebidos como referências e devolva o resultado para o próximo responsável.'
 const text=[m.id+' · '+m.flow,m.title,'Você é responsável por '+a.role+'.','Tarefa — '+stageName(m,t),plan,'Para @danielbarboza.pro, considere Descoberta, Aprendizado e Personalidade. Entregue o material em português brasileiro, pronto para revisão. Não invente fontes.',...upstream,t.feedback?'Ajustes pedidos — '+t.feedback:'',t.feedback&&t.result?'Versão anterior — '+t.result:''].filter(Boolean).join('\n\n')
 form('Briefing · '+esc(a.name),'<p>Revise o texto. Cole no chat, envie e traga a resposta em Entregar. O Studio não lê a conversa.</p><textarea rows="11" id="copy">'+esc(text)+'</textarea><div class="row">'+(a.url?button('Copiar e abrir chat ↗','chatcopy',key):button('Vincular chat','agent',a.id))+button('Incluir referências','includeDocs',key)+(t.status===states[1]?button('Entregar','deliver',key):!busy(t)&&!blocked(m,t)?button('Iniciar etapa','launch',key):'')+'</div>'+related(a),copyBrief,'Copiar briefing')
 },
 deliver:key=>{
 const {m,t,update}=resolve(key)
 form(esc(stageName(m,t)),area('result','Cole aqui o resultado do trabalho'),p=>update(states[2],'Enviada para revisão',p.result),'Enviar para revisão')
 },
 review:key=>{
 const {m,t,update}=resolve(key)
 form('Revisar entrega',(guided(m)?'<p>Ao aprovar, o Studio prepara o próximo briefing ou o consolidado. Nenhuma mensagem será enviada.</p>':'')+cards([t.result||'Sem resultado vinculado. Confira as entregas da missão.'])+select('decision','Decisão',['Aprovar etapa','Pedir ajustes'])+area('feedback','Comentário obrigatório para ajustes',false),p=>update(p.decision==='Pedir ajustes'?states[4]:states[3],p.feedback,'',guided(m)&&p.decision==='Aprovar etapa'?()=>follow(m.id,m.tasks.indexOf(t)):undefined),'Confirmar revisão')
 },
 create,tab:n=>{document.body.classList.add('drawer');tab=+n;id=null;render();panel.scrollTop=0;focusPanel()},back:()=>actions.tab(0),open:n=>{document.body.classList.add('drawer');tab=0;id=n;render();panel.scrollTop=0;focusPanel()},
 agent:n=>edit(agent(+n)),add:()=>edit({role:''}),room:n=>edit(d.rooms.find(r=>r.id===+n)),undo:()=>save({op:'undo'}),
 meet:()=>save({op:'meet',id}),approve:()=>save({op:'approve',id}),
 task:n=>{
 const m=mission(),t=m.tasks[n]
 form(esc(stageName(m,t)),owners(t.owner)+select('priority','Prioridade',['Alta','Normal','Baixa'],t.priority||mission().priority)+field('date','Prazo',t.date||mission().date,'date',20,true)+select('dep','Depende de',[[-1,'Independente'],...mission().tasks.slice(0,+n).map((x,i)=>[i,x.name])],t.dep)+select('status','Status',states,t.status)+area('comment','Comentário obrigatório para ajustes',false),p=>save({...p,op:'task',id,index:+n,dep:+p.dep,owner:+p.owner}))
 },
 file:()=>form('Registrar entrega',owners()+select('kind','Tipo',['Copy','Legenda','Roteiro','Referências','Arquivos','Consolidado'])+area('body','Conteúdo ou links'),p=>save({...p,op:'file',id,owner:+p.owner})),
 note:()=>form('Nova ata',field('people','Participantes',mission().tasks.map(t=>agent(t.owner).name).join(', '))+area('decisions','Decisões')+area('pending','Pendências')+field('who','Responsáveis'),p=>save({...p,id,op:'note'})),
 export:()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)]));a.download='D27-'+d.rev+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
}
actions.includeDocs=async key=>{
 const {m,t,a}=resolve(key)
 const r=await studio.api({op:'context',query:m.title+' '+t.name,owner:a.id})
 if($('#copy')&&r.text&&!$('#copy').value.includes(r.text))$('#copy').value+='\n\nReferências internas para revisar antes do envio\n'+r.text
}
actions.direct=n=>{modal.close();actions.speak(n)}
const studio=office({$,form,esc,button,link,select,area,field,save,actions,modal,agent,active,get:()=>d,refresh:()=>save(),edit})
for(const el of [$('nav'),$('#presets')])el.onwheel=e=>{if(el.scrollWidth>el.clientWidth&&e.deltaY){e.preventDefault();el.scrollLeft+=e.deltaY}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.open)actions.campus()})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 e.preventDefault()
 try{await actions[b.dataset.action](b.dataset.n)}catch(error){alert(error.message)}
})
$('#new').onclick=location.port==='42731'?actions.delegate:create
actions.advanced=()=>create()
if(['42727','42728','42729'].includes(location.port))location.replace('http://127.0.0.1:42730/')
else{
 await save()
 setInterval(async()=>{
  if(!d||modal.open||document.hidden||document.activeElement?.matches('input,textarea,select'))return
  try{
   const old=d.rev
   const fresh=await (await fetch('/api')).json()
   if(d.rev===old&&fresh.rev>old&&!modal.open){
    const scroll=panel.scrollTop;d=fresh;render();panel.scrollTop=scroll
   }
  }catch{}
 },4000)
}


