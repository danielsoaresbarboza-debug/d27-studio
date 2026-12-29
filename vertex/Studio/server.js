import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync} from 'node:fs'
import {seed,flows,jobs,states} from './public/model.js'
import {operations} from './operations.js'
import {chat} from './integrations.js'
const port=Number(process.env.PORT||42730), db=new DatabaseSync(process.env.DB||'studio.sqlite')
db.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS studio(rev INTEGER,data TEXT); CREATE TABLE IF NOT EXISTS ids(day TEXT PRIMARY KEY,n INTEGER)')
if(!db.prepare('SELECT rev FROM studio').get())db.prepare('INSERT INTO studio VALUES(0,?)').run(JSON.stringify(seed()))
const load=()=>{const {rev,data}=db.prepare('SELECT * FROM studio').get();return {rev,...JSON.parse(data)}}
function check(ok,msg='Dados inválidos'){if(!ok)throw Error(msg)}
function str(v,max=30000,optional=false){check(typeof v==='string'&&v.length<=max&&(optional||v.trim()),'Confira os campos e o tamanho dos textos');return v.trim()}
function next(day,n=1){
 const result=db.prepare('INSERT INTO ids VALUES(?,?) ON CONFLICT(day) DO UPDATE SET n=max(n+?,excluded.n) RETURNING n').get(day,n,arguments.length===1?1:0)
 check(result.n<=999,'Limite diário atingido')
 return 'D27-'+day+'-'+String(result.n).padStart(3,'0')
}
function validate(d){
 const unique=list=>check(Array.isArray(list)&&new Set(list.map(x=>x.id)).size===list.length&&list.every(x=>Number.isSafeInteger(x.id)&&x.id>=0))
 unique(d.rooms);unique(d.agents)
 check(d.rooms.length>=8&&d.rooms.length<=32&&d.agents.some(a=>a.id===0&&a.active))
 for(const r of d.rooms){str(r.name,22);check(typeof r.flip==='boolean');check(d.agents.filter(a=>a.active&&a.room===r.id).length<=2,'Sala cheia. Escolha outra sala.')}
 for(const a of d.agents){str(a.name,20);str(a.role,100);chat(str(a.url,2000,true));check(typeof a.active==='boolean'&&d.rooms.some(r=>r.id===a.room))}
 check(Array.isArray(d.missions)&&new Set(d.missions.map(m=>m.id)).size===d.missions.length)
 for(const m of d.missions){
 check(/^D27-\d{8}-\d{3}$/.test(m.id)&&Object.hasOwn(flows,m.flow)&&['Alta','Normal','Baixa'].includes(m.priority)&&/^(\d{4}-\d\d-\d\d)?$/.test(m.date)&&typeof m.done==='boolean')
 str(m.title,300);check(Array.isArray(m.tasks)&&m.tasks.length>0&&m.tasks.length<=8)
 m.tasks.forEach((t,i)=>{str(t.name,100)
 if(t.result!=null)str(t.result)
 if(t.feedback!=null)str(t.feedback,2000,true)
 if(t.elapsed!=null)check(Number.isSafeInteger(t.elapsed)&&t.elapsed>=0)
 if(t.started!=null)check(Number.isSafeInteger(t.started)&&t.started>0)
 check(['Alta','Normal','Baixa'].includes(t.priority??m.priority)&&/^(\d{4}-\d\d-\d\d)?$/.test(t.date??m.date));check(d.agents.some(a=>a.id===t.owner&&(a.active||m.done)),'Responsável indisponível ou com missão aberta');check(Number.isInteger(t.dep)&&t.dep>=-1&&t.dep<i&&states.includes(t.status));if(t.dep>=0&&t.status!=='Pendente')check(m.tasks[t.dep].status==='Concluída','Conclua a dependência primeiro')})
 for(const key of ['log','notes','files']){check(Array.isArray(m[key]));m[key].forEach(x=>str(x,50000))}
 check(!m.done||m.files.length&&m.tasks.every(t=>t.status==='Concluída'))
 }
}
function change(d,p){
 if(ops.extras(d,p))return
 const now=new Date(),stamp=now.toLocaleString('pt-BR'),m=d.missions.find(x=>x.id===p.id)
 const log=s=>m.log.unshift(stamp+' · '+s)
 const agent=id=>d.agents.find(a=>a.id===id)
 if(p.op==='import'){
 const x=p.data;validate(x)
 for(const a of x.agents)a.url=chat(a.url)
 for(const item of x.missions)next(item.id.slice(4,12),Number(item.id.slice(-3)))
 if(Array.isArray(x.minutes))d.minutes=x.minutes.filter(a=>typeof a?.content==='string'&&typeof a?.people==='string'&&typeof a?.at==='string')
 Object.assign(d,{rooms:x.rooms,agents:x.agents,missions:x.missions,layouts:[],meeting:null});return
 }
 if(p.op==='create'){
 const id=next(now.toLocaleDateString('sv-SE').replaceAll('-',''))
 const team=p.team
 check(Array.isArray(team)&&team.length&&new Set(team).size===team.length)
 d.missions.unshift({id,workspace:!!p.workspace,title:str(p.title,300),priority:p.priority,date:p.date,flow:p.flow,done:false,files:[],notes:[],log:[stamp+' · Missão criada e equipe convocada'],tasks:team.map((owner,i)=>({owner,name:(p.workspace&&owner===0?'Planejar e distribuir':p.flow==='Acervo'?({10:'Catalogar transcrições e roteiros',1:'Comparar fala e texto',8:'Organizar exemplos autorais',14:'Validar padrões de linguagem'})[owner]:null)||jobs[owner]||agent(owner).role,dep:i-1,status:states[0]}))})
 d.meeting=id;return
 }
 if(p.op==='agent'||p.op==='room'){
 d.layouts.unshift({rooms:structuredClone(d.rooms),positions:d.agents.map(a=>[a.id,a.room])});d.layouts.length=Math.min(20,d.layouts.length)
 const list=p.op==='agent'?d.agents:d.rooms
 const obj=list.find(x=>x.id===p.id)||{id:Math.max(...list.map(x=>x.id))+1}
 if(list.includes(obj))list.splice(list.indexOf(obj),1)
 obj.name=str(p.name,22)
 if(p.op==='agent')Object.assign(obj,{role:str(p.role,100),room:p.room,active:p.active,url:chat(str(p.url,2000,true))})
 else obj.flip=p.flip
 list.splice(p.position,0,obj);return
 }
 if(p.op==='undo'){
 const old=d.layouts.shift();check(old,'Sem versão anterior')
 d.rooms=old.rooms;for(const [id,room] of old.positions)agent(id).room=room
 return
 }
 check(m,'Missão inexistente')
 if(p.op==='note'){m.notes.unshift(stamp+'\nParticipantes — '+str(p.people,500)+'\nDecisões — '+str(p.decisions,5000)+'\nPendências — '+str(p.pending,5000)+'\nResponsáveis — '+str(p.who,500));log('Ata registrada');return}
 check(!m.done,'Missão aprovada')
 if(p.op==='meet'){d.meeting=d.meeting===m.id?null:m.id;log(d.meeting?'Equipe convocada':'Reunião encerrada');return}
 if(p.op==='file'){m.files.unshift('V'+(m.files.length+1)+' · '+stamp+' · '+str(p.kind,50)+' · '+agent(p.owner).name+'\n'+str(p.body));log('Entrega V'+m.files.length);return}
 if(p.op==='approve'){check(m.files.length&&m.tasks.every(t=>t.status==='Concluída'),'Conclua as tarefas e registre uma entrega');m.done=true;if(d.meeting===m.id)d.meeting=null;log('Aprovação final');return}
 check(p.op==='task')
 const t=m.tasks[p.index]
 check(t&&Number.isInteger(p.index))
 const nowMs=Date.now()
 if(p.status==='Em execução'){
 check(!d.missions.some(x=>x.tasks.some(y=>y!==t&&y.owner===p.owner&&y.status==='Em execução')),'Este especialista já tem uma tarefa em execução. Pause ou finalize a anterior.')
 if(!t.started)t.started=nowMs
 if(d.meeting===m.id){d.meeting=null;log('Reunião encerrada para iniciar a execução')}
 }else if(t.started){
 t.elapsed=(t.elapsed||0)+Math.max(0,nowMs-t.started);delete t.started
 }
 if(p.result){
 check(t.status==='Em execução'&&p.status==='Em revisão')
 t.result=str(p.result)
 m.files.unshift('V'+(m.files.length+1)+' · '+stamp+' · '+t.name+' · '+agent(t.owner).name+'\n'+t.result)
 log('Entrega V'+m.files.length+' · '+t.name)
 }
 if(p.status==='Ajustes')t.feedback=str(p.comment,2000)
 if(p.status==='Concluída')delete t.feedback
 if(p.status==='Ajustes')str(p.comment)
 log(t.name+' · '+t.status+' → '+p.status+' · '+agent(p.owner).name+' · depende de '+(p.dep+1)+' · '+p.priority+' '+p.date+' '+str(p.comment,2000,true))
 Object.assign(t,{owner:p.owner,date:p.date,priority:p.priority,status:p.status,dep:p.dep})
 if(t.status!=='Concluída')for(const sub of m.tasks)if(sub.dep>=0&&m.tasks[sub.dep].status!=='Concluída'&&sub.status!=='Pendente'){if(sub.started){sub.elapsed=(sub.elapsed||0)+Math.max(0,nowMs-sub.started);delete sub.started}sub.status='Pendente';log('Reaberta — '+sub.name)}
}
const ops=operations(db,load,change,validate)
createServer(async(req,res)=>{
 res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 res.setHeader('Cache-Control','no-store')
 try{
 if(req.url==='/favicon.ico'){res.writeHead(204);return res.end()}
 check(req.headers.host==='127.0.0.1:'+port)
 if(req.url!=='/api'){
 const file=req.url==='/'?'index.html':req.url.slice(1)
 check(['index.html','style.css','app.js','model.js','campus.js','teams.js','office.js','office.css','portraits.png','icon192.png','icon512.png','app.webmanifest'].includes(file))
 res.setHeader('Content-Type',({'webmanifest':'application/manifest+json','png':'image/png','js':'text/javascript','css':'text/css','html':'text/html'})[file.split('.')[1]]+'; charset=utf-8')
 return res.end(readFileSync('public/'+file))
 }
 res.setHeader('Content-Type','application/json')
 if(req.method==='POST'){
 check(req.headers.origin==='http://'+req.headers.host&&req.headers['content-type']==='application/json')
 let body='';req.setEncoding('utf8');for await(const chunk of req){body+=chunk;check(body.length<10000000)}
 const p=JSON.parse(body)
 const special=await ops.external(p);if(special)return res.end(JSON.stringify(special))
 db.exec('BEGIN IMMEDIATE')
 try{
 const d=load();check(p.rev===d.rev||p.op==='create','Outra janela alterou os dados. Recarregue a página.')
 delete d.rev;change(d,p);validate(d)
 db.prepare('UPDATE studio SET rev=rev+1,data=?').run(JSON.stringify(d));db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
 }
 res.end(JSON.stringify(ops.snapshot()))
 }catch(e){console.error(req.url,e.message);res.writeHead(400);res.end(e.message)}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))


