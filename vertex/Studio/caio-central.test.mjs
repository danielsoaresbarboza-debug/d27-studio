import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {montar} from '../Studio-Central/dados.mjs'
const dir=mkdtempSync(join(tmpdir(),'d27-teste-'))
process.env.DB=join(dir,'teste.sqlite')
const {office}=await import('./caio.js')
test('Central e Caio preservam histórico sem reapresentar a entrega após ajuste',async t=>{
 const db=new DatabaseSync(':memory:')
 db.exec("CREATE TABLE studio(rev INTEGER,data TEXT); CREATE TABLE expediente(id INTEGER PRIMARY KEY, entry TEXT)")
 db.prepare('INSERT INTO studio VALUES(0,?)').run(JSON.stringify({missions:[],minutes:[],agents:[],rooms:[]}))
 const team=JSON.parse(readFileSync(new URL('./runtime/equipe.json',import.meta.url),'utf8').replace(/^\uFEFF/,''))
 const get=()=>JSON.parse(db.prepare('select data from studio').get().data)
 const list=()=>db.prepare('select entry from expediente').all().map(r=>JSON.parse(r.entry))
 const c=office({db,get,list,team})
 t.after(async()=>{c.close();await new Promise(resolve=>setImmediate(resolve));db.close();rmSync(dir,{recursive:true})})
 const rota={dono:6,versao:1,faz:'claude',revisa:'codex',reservas:[]}
 const dados={op:'start',engine:'manual',owner:6,body:'Legenda de teste',rota}
 await assert.rejects(c.command({...dados,owner:999}))
 await assert.rejects(c.command({...dados,owner:5}))
 const teste=await c.command(dados)
 const retorno={op:'return',central:true,id:teste.id,rev:teste.rev,motor:'claude',dono:6,body:'Resultado de teste'}
 await assert.rejects(c.command(retorno))
 await assert.rejects(c.command({...retorno,conferiu:'codex',dono:5}))
 await assert.rejects(c.command({...retorno,conferiu:'codex',motor:'opencode'}))
 const correto=await c.command({...retorno,conferiu:'codex'})
 assert.equal(correto.status,'Em revisão')
 await assert.rejects(c.command({...retorno,conferiu:'codex'}))
 db.exec('delete from expediente; delete from d27_eventos')
 const view=()=>montar({studio:get(),expediente:list(),equipe:team}).painel.missoes[0]
 await c.command({op:'remind',title:'Teste Lia',when:'2020-01-01T10:00',minutes:5})
 const exp=await c.command({op:'start',engine:'local',body:'Agenda de hoje'})
 const wait=async id=>{
 for(let i=0;i<520;i++){
 await new Promise(r=>setTimeout(r,500))
 const j=list().find(x=>x.id===id)
 if(j.status==='Em revisão')return j
 if(j.status==='Aguardando Daniel')throw Error(j.auto.step)
 }
 throw Error('Tempo esgotado')
 }
 const entrega=await wait(exp.id)
 assert.match(entrega.auto.result,/Teste Lia/)
 assert.equal((await c.command({op:'approve',id:exp.id,rev:entrega.rev})).status,'Concluído')
 db.exec('delete from expediente; delete from d27_eventos')
 await c.command({op:'save',kind:'Referência',body:'Prefira frases curtas.'})
 const job=await c.command({op:'start',engine:'local',owner:6,body:'Uma frase curta sobre criatividade.'})
 const ready=await wait(job.id)
 assert.ok(ready.auto.result&&ready.auto.review)
 assert.equal(ready.auto.fontesComuns[0].id,1)
 assert.equal((await c.command({op:'approve',id:job.id,rev:ready.rev})).status,'Concluído')
 db.exec('delete from expediente; delete from d27_eventos')
 for(const engine of ['linked','manual']){
 let w=await c.command({op:'start',engine,body:'Carrossel sobre pessoas',owner:19})
 const first=view().chat.pedido
 if(engine==='linked')assert.ok(first.startsWith(w.auto.ticket.code))
 w.status='Em revisão'
 Object.assign(w.auto,{result:'Versão inicial',review:'Parecer inicial'})
 db.prepare('update expediente set entry=? where id=?').run(JSON.stringify(w),w.id)
 w=await c.command({op:'change',id:w.id,rev:w.rev,body:'Trocar abertura'})
 assert.equal(w.auto.versions.at(-1).result,'Versão inicial')
 assert.equal(view().semResultado,true)
 assert.equal(view().revisao,'')
 assert.ok(view().chat.pedido.includes('Trocar abertura'))
 assert.notEqual(view().chat.pedido,first)
 if(engine==='linked'){
 const t=w.auto.ticket, enviar=body=>c.command({op:'return',body,id:w.id,rev:w.rev})
 for(const msg of ['[D27-ERRADO] texto',t.code,t.prompt,first.split('\n')[0]+' versão antiga',t.code+' '+'x'.repeat(15001)])await assert.rejects(enviar(msg))
 const {resposta}=await import('./fluxo-caio.js')
 assert.equal(resposta(t,t.code+'\nTexto colado'),'Texto colado')
 const {mkdirSync,writeFileSync}=await import('node:fs')
 const root=process.env.DB+'.threads'
 mkdirSync(root)
 const gravar=cut=>writeFileSync(join(root,t.person+'.json'),JSON.stringify({id:t.person,thread:t.thread,rows:[{key:'teste',items:[['Daniel',t.prompt,false],['Equipe',t.code+'\nEntrega de teste',cut]]}]}))
 gravar(true)
 assert.deepEqual((await c.command({op:'inbox'})).received,[])
 gravar(false)
 assert.deepEqual((await c.command({op:'inbox'})).received,[w.id])
 assert.deepEqual((await c.command({op:'inbox'})).received,[])
 await assert.rejects(enviar(t.code+' repetida'))
 const final=await wait(w.id)
 assert.equal(final.auto.result,'Entrega de teste')
 assert.ok(final.auto.review)
 }
 db.exec('delete from expediente; delete from d27_eventos')
 }
})
