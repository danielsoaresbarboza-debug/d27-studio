import test from 'node:test'
import assert from 'node:assert/strict'
import {modeloGratis,criarMotores} from '../motores.mjs'
test('Automático recusa outro provedor, modelo pago e configuração fora do catálogo',()=>{
 const l=['opencode/pago','outro/modelo-free','opencode/a-free']
 assert.equal(modeloGratis(l),'opencode/a-free')
 for(const id of [...l.slice(0,2),'opencode/ausente-free'])assert.equal(modeloGratis(l,id),'')
 const m=criarMotores({})
 Object.assign(m.vivos,{claude:true,codex:true,hermes:true,ollama:true})
 assert.equal(m.rota().faz,null)
 assert.equal(m.rota().revisa,null)
})
import {distribuir} from '../motores.mjs'
import {criarProducao} from '../producao.mjs'
import {DatabaseSync} from 'node:sqlite'
import {iniciar,ficha,sugerir,decidir,trechoAprovado} from '../../Studio/cerberus.js'
test('Caio preserva revisão editorial e usa reservas somente para tarefas mecânicas',()=>{
 const todos={codex:true,claude:true,opencode:true,hermes:true}
 for(const t of ['carrossel de listas','legenda','post sobre software','roteiro de integração']){
 const r=distribuir(t,'',todos)
 assert.equal(r.faz,'claude')
 assert.equal(r.revisa,'codex')
 assert.equal(distribuir(t,'',{...todos,codex:false}).bloqueada,true)
 }
 const docs=distribuir('Documentos','Organizar Markdown',todos)
 assert.equal(docs.faz,'opencode')
 assert.deepEqual(docs.reservas,['codex','claude'])
 assert.equal(distribuir('Documentos','resumir',{codex:true}).faz,'codex')
 assert.equal(distribuir('Estúdio','bug',todos).faz,'codex')
})
test('A orientação só afeta o agente escolhido após aprovação, e pode ser retirada',()=>{
 const db=new DatabaseSync(':memory:')
 iniciar(db)
 const p={id:3,name:'Léo',role:'Texto'}
 const change='Use uma frase por slide.'
 sugerir(db,{id:11,auto:{step:'Aprovada por Daniel',result:'Teste',lead:3,versions:[{change}]}})
 assert.equal(ficha(db,p).regras.length,0)
 assert.equal(trechoAprovado('Aprenda a ler e escrever.',change),false)
 assert.equal(trechoAprovado(change,change),true)
 decidir(db,1,'ativa')
 assert.throws(()=>decidir(db,1,'ativa'))
 assert.equal(ficha(db,p).regras[0].regra,change)
 assert.equal(ficha(db,{...p,id:5}).regras.length,0)
 decidir(db,1,'arquivada')
 assert.equal(ficha(db,p).regras.length,0)
 db.close()
})
test('Parecer inválido chega ao Daniel com aviso, nunca como aprovado. Corrigida passa novamente pelo GPT',async()=>{
 const fila=['rascunho','{"ok":false,"problemas":["refazer"]}','corrigido','{"ok":true,"problemas":[]}','rascunho','{}']
 const l={},chamadas=[]
 const pr=criarProducao({acervo:{contexto:async()=>[]},ler:()=>l,gravar:()=>{},motores:{chama:async(k,s)=>{chamadas.push(k);assert.ok(s.includes(k==='claude'?'Autor D27':'Revisor D27'));return fila.shift()}}})
 const op={pedido:'legenda',faz:'claude',revisa:'codex',perfil:{texto:'Autor D27'},revisor:{texto:'Revisor D27'}}
 assert.equal(await pr.produz('teste',op),'corrigido')
 assert.deepEqual(chamadas,['claude','codex','claude','codex'])
 assert.equal(await pr.produz('teste2',op),'rascunho')
 assert.match(l.teste2.ressalvas.join(' '),/não conseguiu conferir/)
 assert.ok(!l.teste2.passos.some(p=>/aprovou/.test(p.oque)))
})

import {validarLimite} from '../producao.mjs'
test('Limite explícito continua obrigatório mesmo com parecer favorável',()=>{
 assert.equal(validarLimite('até dez palavras','um dois três quatro cinco seis sete oito nove dez onze').length,1)
 assert.equal(validarLimite('até 3 palavras','um dois três').length,0)
 assert.equal(validarLimite('até 2 palavras por slide','um dois três').length,0)
})
