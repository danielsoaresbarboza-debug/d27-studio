import test from 'node:test'
import assert from 'node:assert/strict'
import {criarMelhoria} from '../melhoria.mjs'
function exemplo(){
 const original='Abra cada roteiro com uma pergunta.'
 const proposta={id:'teste',agente:7,original}
 let db={regras:[{id:'teste',agente:7,nome:'Rita',regra:original,estado:'pendente'}]}
 let chamadas=0
 const m=criarMelhoria({ler:()=>structuredClone(db),gravar:v=>db=structuredClone(v),ollama:()=>'qwen3.5:9b',
 direto:async()=>{chamadas++;return 'Comece o roteiro com uma pergunta breve.'}})
 return {m,proposta,db:()=>db,chamadas:()=>chamadas}
}
test('Explicação, exemplo, alternativa, teste e sugestão não aprovam nem alteram o original',async()=>{
 const {m,db,proposta,chamadas}=exemplo()
 for(const acao of ['explicar','exemplo','alternativa','testar','sugerir']){
  const r=await m.explorar({...proposta,acao,entrada:'Este é um exemplo editorial.'})
  assert.equal(r.edita,['alternativa','sugerir'].includes(acao))
  assert.equal(db().regras[0].regra,proposta.original)
  assert.equal(m.regras(7),'')
 }
 assert.equal(chamadas(),5)
})
test('Recusa destinatário trocado, sugestão vazia e regra obsoleta antes da inferência',async()=>{
 const {m,proposta,chamadas}=exemplo()
 for(const item of [{agente:8},{original:'versão antiga'},{acao:'sugerir'},{acao:'testar'},{acao:'inválida'}])
  await assert.rejects(m.explorar({...proposta,acao:'exemplo',...item}))
 assert.equal(chamadas(),0)
})
test('Aceita versão editada, preserva a original e não repete decisão',()=>{
 const {m,proposta,db}=exemplo()
 const versao='Faça uma pergunta de até dez palavras.'
 assert.throws(()=>m.confirmar({...proposta,estado:'ativa',versao:'curta'}))
 m.confirmar({...proposta,estado:'ativa',versao})
 assert.equal(db().regras[0].original,proposta.original)
 assert.ok(m.regras(7).includes(versao))
 assert.equal(m.regras(8),'')
 assert.throws(()=>m.confirmar({...proposta,estado:'recusada'}))
})
test('Recusa individual e aprovação em lote respeitam somente o que estava visível',()=>{
 const {m,proposta}=exemplo()
 assert.equal(m.aceitaTodas([]),0)
 assert.throws(()=>m.aceitaTodas([proposta,{...proposta,id:'outro'}]))
 assert.equal(m.regras(7),'')
 m.confirmar({...proposta,estado:'recusada'})
 assert.equal(m.regras(7),'')
 assert.throws(()=>m.aceitaTodas([proposta]))
})
