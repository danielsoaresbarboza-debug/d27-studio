import {DatabaseSync} from 'node:sqlite'
import assert from 'node:assert/strict'
import {vault} from './providers.js'
const db=new DatabaseSync(':memory:')
const providers=vault(db)
const config={model:'test',enabled:true,reserve:4,limit:8,monthly:12,key:'teste-interno'}
let calls=[]
const original=global.fetch
try{
 global.fetch=async(url,opt)=>{
  if(!opt.body)return Response.json({data:[{id:'test'}]})
  calls.push(url)
  if(url.includes('openai'))return new Response('',{status:429})
  return Response.json({content:[{text:'Resposta de teste'}]})
 }
 await providers.register({...config,provider:'openai',rank:1})
 await providers.register({...config,provider:'anthropic',rank:2})
 assert.ok(!JSON.stringify(providers.summary()).includes(config.key))
 assert.match((await providers.generate('teste','dummy','auto')).provider,/Claude/)
 assert.equal(calls.length,2)
 assert.equal(providers.summary().accounts[0].used,4)
 await providers.generate('teste','dummy','anthropic')
 await assert.rejects(()=>providers.generate('teste','dummy','anthropic'),/sem reserva/)
 assert.equal(calls.length,3)
 global.fetch=async()=>new Response('',{status:401})
 await assert.rejects(()=>providers.generate('teste','dummy','auto'),/401/)
 console.log('Teste isolado de falhas, prioridades, DPAPI e reservas OK (sem cobrança)')
}finally{global.fetch=original;db.close()}
