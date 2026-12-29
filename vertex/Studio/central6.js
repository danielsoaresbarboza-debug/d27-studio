import {office,activeModels} from './caio.js'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,existsSync} from 'node:fs'
const db=new DatabaseSync(process.env.DB||'studio.sqlite')
db.exec('PRAGMA busy_timeout=5000;CREATE TABLE IF NOT EXISTS expediente (id INTEGER PRIMARY KEY,entry TEXT NOT NULL)')
const get=()=>JSON.parse(db.prepare('SELECT data FROM studio').get().data)
const list=()=>db.prepare('SELECT * FROM expediente ORDER BY id DESC').all().map(x=>({...JSON.parse(x.entry),id:x.id}))
const read=f=>JSON.parse(readFileSync('runtime/'+f+'.json','utf8').replace(/^\uFEFF/,''))
const team=existsSync('runtime/equipe.json')?read('equipe'):[]
const event=()=>existsSync('runtime/expediente.json')?read('expediente'):{phase:'idle',message:''}
const caio=office({db,get,list,team})
const keys=['Convocado','Em andamento','Aguardando Daniel','Em revisão','Concluído']
function board(){
 const d=get()
 return {reminders:caio.reminders(),event:event(),work:list(),minutes:(d.minutes||[]).slice(0,50),pending:d.missions.filter(x=>!x.done).map(x=>{const t=x.tasks.find(t=>t.status!=='Concluída');return {id:x.id,title:x.title,date:t?.date||x.date,status:t?.status||'Revisão',owner:t?.owner}})}
}
function update(p){
 db.exec('BEGIN IMMEDIATE')
 try{
  const d=get(),now=new Date().toLocaleString('pt-BR')
  const name=i=>team.find(x=>x.id===i)?.name||['Caio','Mei','Lia','Otávio','Tom'][[0,6,8,10,13].indexOf(i)]||d.agents.find(x=>x.id===i)?.name
  const ids=Array.from(new Set(p.ids||[]))
  if(ids.includes(0)&&!ids.includes(8))ids.push(8)
  const body=String(p.body||'').trim().slice(0,4000)
  if(ids.some(i=>!Number.isInteger(i)||!name(i))||ids.length>12)throw Error('Confira os participantes')
  let note,people='Daniel · Lia'
  if(p.op==='new'&&body&&ids.length){
   const date=p.date||''
   if(date&&!/^\d{4}-\d\d-\d\d$/.test(date))throw Error('Prazo inválido')
   people=ids.map(name).join(', ')
   const entry={ids,title:body,date,status:keys[0],at:now,rev:1,history:[now+' · Convocação local']}
   db.prepare('INSERT INTO expediente(entry) VALUES(?)').run(JSON.stringify(entry))
   note='Convocação local · '+body+' — '+people+(date?' · prazo '+date:'')
  }else if(p.op==='set'&&keys.includes(p.status)){
   const e=list().find(x=>x.id===p.id)
   if(!e||e.auto||e.rev!==p.rev)throw Error('A tarefa mudou. Abra a agenda novamente.')
   e.status=p.status;e.rev++;e.at=now;e.history.unshift(now+' · '+p.status+(body?' — '+body:''))
   db.prepare('UPDATE expediente SET entry=? WHERE id=?').run(JSON.stringify(e),e.id)
   people=e.ids.map(name).join(', ')
   note=e.title+' · '+e.status+(body?' — '+body:'')
  }else if(p.op==='note'&&body)note='Decisão · '+body
  else throw Error('Preencha o texto e selecione a equipe.')
  d.minutes??=[];d.minutes.unshift({people,at:now,content:note})
  db.prepare('UPDATE studio SET rev=rev+1,data=?').run(JSON.stringify(d))
  db.exec('COMMIT')
 }catch(e){db.exec('ROLLBACK');throw e}
}
const port=Number(process.env.D27_LIVE_PORT||42734)
if(!process.env.DB){const refresh=()=>{if(caio.cache()?.day!==new Date().toLocaleDateString('sv-SE'))caio.radar().catch(()=>{})};refresh();setInterval(refresh,3600000).unref()}
const files=new Map([['/','andar6.html'],['/teams.js','public/teams.js'],['/portraits.png','public/portraits.png'],['/objetos.png','runtime/objetos-daniel.png'],['/caio-ui.js','caio-ui.js']])
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'")
 try{
 if(req.headers.host!=='127.0.0.1:'+port)throw Error()
 const json=x=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(x))}
 if(req.method==='POST'){
  if(!['/board','/caio'].includes(req.url)||req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')throw Error()
  let raw='';req.setEncoding('utf8');for await(const v of req){raw+=v;if(raw.length>30000)throw Error()}
  if(req.url==='/caio')return json(await caio.command(JSON.parse(raw)))
  update(JSON.parse(raw));return json(board())
 }
 if(req.method!=='GET')throw Error()
 if(req.url==='/atividade')return json({engines:[...activeModels].map(t=>t.engine)})
 if(req.url==='/caio')return json(caio.panel())
 if(req.url==='/board')return json(board())
 if(req.url==='/mapa'){const d=get();return json({team,rooms:d.rooms,agents:d.agents.map(({id,name,face,hair,skin,shirt,active})=>({id,name,face,hair,skin,shirt,active}))})}
 if(req.url==='/model.js'){res.setHeader('Content-Type','text/javascript');return res.end(readFileSync('public/model.js','utf8').split('if(typeof window')[0])}
 if(!files.has(req.url)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',req.url==='/'?'text/html; charset=utf-8':req.url.endsWith('.js')?'text/javascript':'image/png')
 res.end(readFileSync(files.get(req.url)))
 }catch(e){res.writeHead(400);res.end(e.message||'Operação inválida')}
}).listen(port,'127.0.0.1',()=>console.log('Expediente D27',port))
