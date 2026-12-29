import {DatabaseSync} from 'node:sqlite'
import {writeFileSync,mkdirSync,mkdtempSync,readFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {resolve,join} from 'node:path'
import assert from 'node:assert/strict'
if(process.argv[2]!=='--sintetico')throw Error('Teste por assinatura apenas com --sintetico')
const dir=mkdtempSync(resolve('copias/caio-20261227-101205/ensaio-'))
const db=join(dir,'teste.sqlite'),c=new DatabaseSync(db)
c.exec("CREATE TABLE studio(rev INTEGER,data TEXT); CREATE TABLE library(name TEXT,source TEXT,body TEXT)")
c.prepare('insert into studio values(0,?)').run(JSON.stringify({missions:[],agents:[],rooms:[],minutes:[]}))
c.close()
const acervo=join(dir,'vazio');mkdirSync(acervo)
writeFileSync(join(dir,'minhas-pastas.json'),JSON.stringify({acervo,referencias:acervo}))
const env={...process.env,DB:db,D27_DADOS:dir,D27_BANCO:db,D27_ACERVO:acervo,D27_STUDIO:resolve('../Studio'),D27_CENTRAL_PORTA:'42886',D27_LIVE_PORT:'42884',D27_EXPEDIENTE_PORTA:'42884',D27_MISSOES_PORTA:'42880',D27_ROTINAS:join(dir,'rotinas.json')}
const base='http://127.0.0.1:42886'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
for(const porta of [42884,42886])if(await fetch('http://127.0.0.1:'+porta).then(()=>true,()=>false))throw Error('Porta ocupada')
const proc=(cwd,f)=>spawn(process.execPath,['--no-warnings',f],{cwd,env,windowsHide:true,stdio:'inherit'})
const ex=proc('../Studio','central6.js'),ce=proc('.','central.mjs')
const acao=async p=>{
 const r=await fetch(base+'/acao',{method:'POST',headers:{Origin:base,'Content-Type':'application/json'},body:JSON.stringify(p)})
 const x=await r.json();if(!x.ok)throw Error(x.texto);return x
}
try{
 await sleep(8500)
 if(ex.exitCode!==null||ce.exitCode!==null)throw Error('Servidor de teste indisponível')
 const p=(await (await fetch(base+'/estado')).json()).painel
 assert.equal(p.acervo.n,0)
 console.log('motores',p.gestao.motores.claude,p.gestao.motores.codex,p.gestao.motores.opencode)
 const teste=async(texto,dono)=>{
 const {plano}=await acao({tipo:'planejar',texto,dono})
 console.log('prévia',plano.nome,plano.rota)
 const r=await acao({tipo:'pedir',motor:'auto',dono,previsto:plano.rota,versaoFicha:plano.identidade.versao,texto,formato:false})
 for(let i=0;i<155;i++){
 await sleep(1000)
 const w=(await (await fetch('http://127.0.0.1:42884/board')).json()).work.find(x=>'EXP-'+x.id===r.id)
 if(w.status==='Em revisão'){
 if(dono===6)assert.ok(w.auto.result.trim().split(/\s+/).length<=10&&w.auto.result.includes('D27'))
 if(dono===10)assert.match(w.auto.result,/D27[\s\S]+Zebra/)
 console.log(r.id,w.auto.rota,w.status,w.auto.result.length,w.auto.result.includes('D27'));return
 }
 const entrega=JSON.parse(readFileSync(join(dir,'minhas-entregas.json')))[r.id]
 if(entrega.erro)throw Error(entrega.erro)
 }
 throw Error('Tempo esgotado')
 }
 await Promise.allSettled([teste('Escreva uma legenda de até dez palavras sobre criatividade com a expressão D27.',6),teste('Organizar em ordem alfabética uma lista Markdown de duas palavras: Zebra e D27.',10)]).then(items=>{for(const i of items)if(i.status==='rejected'){console.log(i.reason.message);process.exitCode=1}})
}finally{ce.kill();ex.kill()}
