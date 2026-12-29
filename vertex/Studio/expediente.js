import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,existsSync} from 'node:fs'
import {spawn} from 'node:child_process'
const data=JSON.parse(new DatabaseSync('studio.sqlite',{readOnly:true}).prepare('SELECT data FROM studio').get().data)
const agents=data.agents.map(({id,name,room,nick,active,skin,hair,shirt,face})=>({id,name,room,nick:id===3?'Léo':id===9?'Tarefas':nick,active,skin,hair,shirt,face}))
const files={'/':'expediente.html','/campus.js':'public/campus.js','/teams.js':'public/teams.js','/portraits.png':'public/portraits.png'}
const server=createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.headers.host!=='127.0.0.1:42732'||req.method!=='GET'){res.writeHead(403);return res.end()}
 if(req.url==='/evento'){
  res.setHeader('Content-Type','application/json')
  return res.end(readFileSync('runtime/expediente.json'))
 }
 if(req.url==='/mapa')return res.end(JSON.stringify({agents,rooms:data.rooms}))
 if(req.url==='/model.js'){res.setHeader('Content-Type','text/javascript');return res.end(readFileSync('public/model.js','utf8').split("if(typeof window")[0])}
 if(!Object.hasOwn(files,req.url)){res.writeHead(404);return res.end()}
 res.setHeader('Content-Type',req.url==='/'?'text/html; charset=utf-8':req.url.endsWith('.js')?'text/javascript':'image/png')
 res.end(readFileSync(files[req.url]))
})
server.listen(42732,'127.0.0.1',()=>{
 const exe=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].flatMap(d=>['Google/Chrome/Application/chrome.exe','Microsoft/Edge/Application/msedge.exe'].map(x=>d+'/'+x)).find(existsSync)
 spawn(exe,['--app=http://127.0.0.1:42732/','--window-position=-768,0','--window-size=768,1293'],{detached:true,stdio:'ignore'}).unref()
 console.log('D27 Expediente')
})
