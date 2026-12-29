import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {mkdtempSync,writeFileSync} from 'node:fs'
import {perfis} from '../contas.mjs'
import {criarMotores} from '../motores.mjs'
const dir=mkdtempSync(join(tmpdir(),'vortex-'))
process.env.LOCALAPPDATA=dir
test('sete dias exatos e persistência',()=>{
 let t=1
 const f=join(dir,'dias.json'),p=perfis(f,()=>t)
 p.medir('codex',10,8)
 t+=7*86400000-1
 p.medir('claude',1,1)
 t++
 p.medir('claude',2,2)
 const d=perfis(f).resumo()
 assert.equal(d.dias[0].codex1.tokens,18)
 assert.equal(d.dias[6].claude1.tokens,2)
 assert.equal(d.dias[7],undefined)
})
test('login cancelado preserva perfil, troca isola cota e mantém perfil após reinício',async()=>{
 const contas=join(dir,'minhas-contagens.json')
 writeFileSync(join(dir,'minhas-cotas.json'),JSON.stringify({codex:{curto:{p:32}}}))
 const m=criarMotores({contas})
 process.env.D27_TESTE_CODEX=JSON.stringify([process.execPath,'-e','process.exit(1)'])
 await assert.rejects(m.trocar('codex',2))
 assert.equal(m.perfil('codex'),1)
 process.env.D27_TESTE_CODEX=JSON.stringify([process.execPath,'-e',`if(process.env.CODEX_HOME?.endsWith('codex2')||!process.env.CODEX_HOME)console.error('Logged in using ChatGPT')`])
 delete process.env.CODEX_HOME
 await m.trocar('codex',2)
 assert.equal(m.uso().limites.codex.curto,undefined)
 const novo=criarMotores({contas})
 assert.equal(novo.perfil('codex'),2)
 await novo.trocar('codex',1)
 assert.equal(novo.uso().limites.codex.curto.p,32)
 await assert.rejects(novo.trocar('codex',3))
})
