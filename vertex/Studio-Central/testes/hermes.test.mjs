import test,{before,after} from 'node:test';
import http from 'node:http'
import {confereUso,local} from '../hermes-pc.mjs'
import {criarMotores} from '../motores.mjs'
let base
const server=http.createServer((req,res)=>res.end('{"models":[{"name":"q"}]}'))
before(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port})
after(()=>{server.close();server.closeAllConnections()})
 import assert from 'node:assert/strict'; import { mkdtempSync, writeFileSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { criarMelhoria, faltas, planoGratis } from '../melhoria.mjs'; import { criarProducao } from '../producao.mjs';
const conf = (p, m) => { const d = mkdtempSync(join(tmpdir(), 'hc-')); writeFileSync(join(d, 'config.yaml'), `model:\n  provider: ${p}\n  base_url: https://x/v1\n  default: ${m}\nmemory:\n  default: a:free\n`); return d; };
function mel(resp, uso = '{"model":"q","provider":"custom","estimated_cost_usd":0}', casa = conf('nous', 'a/b:free')) { let b = {}; const d = mkdtempSync(join(tmpdir(), 'he-')), f = join(d, 'h.mjs'); writeFileSync(f, `import {writeFileSync,appendFileSync} from 'node:fs';const a=process.argv;appendFileSync(${JSON.stringify(join(d, 'viu'))},JSON.stringify({a:a.slice(2),k:process.env.OPENAI_API_KEY||''})+'\\n');writeFileSync(a[a.indexOf('--usage-file')+1],${JSON.stringify(uso)});console.log(${JSON.stringify(resp)})`); process.env.D27_TESTE_HERMES = JSON.stringify([process.execPath, f]); process.env.D27_HERMES_CASA = casa; let dir = 0; const M = criarMelhoria({ base, ler: () => structuredClone(b), gravar: (x) => { b = structuredClone(x); }, dados: d, ollama: () => 'q', direto: async () => { dir++; return '{"faltas":[]}'; } }); return { M, b: () => b, dir: () => dir, viu: () => { try { return readFileSync(join(d, 'viu'), 'utf8').trim().split('\n').map(JSON.parse); } catch { return []; } } }; }
test('só aceita o plano grátis: outro provedor ou modelo sem :free não passa', () => { assert.equal(planoGratis(conf('nous', 'a/b:free')).modelo, 'a/b:free'); assert.equal(planoGratis(conf('nous', 'anthropic/claude-opus')), null); assert.equal(planoGratis(conf('auto', 'a/b:free')), null); assert.equal(planoGratis('/nada'), null); });
test('falta sem trecho no texto é palpite e sai', () => { const r = [{ regra: 'R1' }, { regra: 'R2' }]; assert.deepEqual(faltas({ faltas: [{ regra: 1, trecho: 'Mude  sua VIDA' }, { regra: 2, trecho: 'inventado' }, { regra: 9, trecho: 'mude' }, { regra: 1, trecho: '' }] }, r, 'Texto: **mude sua vida** hoje').map((f) => f.regra), ['R1']); });
test('confere pelo modelo local, sem chave; sem regra ou com quartel não chama ninguém', async () => { process.env.OPENAI_API_KEY = 'x'; const x = mel('{"faltas":[{"regra":1,"trecho":"imperdível","conserto":"tire"}]}'); assert.equal(await x.M.confere({ agente: 7, texto: 'imperdível' }), null); x.M.ensina({ regra: 'nunca use a palavra imperdível' }); assert.equal(await x.M.confere({ agente: 7, texto: 'algo do quartel imperdível' }), null); assert.equal(x.viu().length, 0); const r = await x.M.confere({ agente: 7, texto: 'Oferta imperdível.' }); assert.equal(r.faltas.length, 1); assert.equal(r.quem, 'hermes'); const v = x.viu()[0]; assert.equal(v.k, ''); assert.ok(v.a.includes('custom') && v.a.includes('q') && !v.a.includes('nous')); delete process.env.OPENAI_API_KEY; });
test('uso cobrado trava o Hermes e o Ollama assume', async () => { const x = mel('{"faltas":[]}', '{"model":"anthropic/claude-opus","provider":"nous"}'); x.M.ensina({ regra: 'nunca use travessão no texto' }); assert.equal((await x.M.confere({ agente: 1, texto: 'oi' })).quem, 'ollama'); assert.match(x.M.estado().hermes.travado, /cobrar/); await x.M.confere({ agente: 1, texto: 'oi' }); assert.equal(x.viu().length, 1); assert.equal(x.dir(), 2); });
test('ensinar vale na hora, não repete e recusa quartel; documento vira proposta e aceita todas', async () => { const x = mel('{"regras":["Frase de capa com no máximo 9 palavras.","Não use a palavra imperdível.","curta"]}'); x.M.ensina({ agente: 29, nome: 'Nina', regra: 'comece pela conclusão' }); assert.match(x.M.regras(29), /Comece/); assert.equal(x.M.regras(1), ''); assert.throws(() => x.M.ensina({ agente: 29, regra: 'Comece pela conclusão' }), /existe/); assert.throws(() => x.M.ensina({ regra: 'fale do quartel sempre' })); assert.equal(await x.M.leDocumento({ nome: 'V.md', texto: 'voz' }), 2); assert.equal(x.M.regras(1), ''); assert.ok(x.M.lido('V.md')); assert.equal(x.M.aceitaTodas(), 2); assert.equal(x.M.regras(1).split('\n').length, 2); });
test('na produção: escreve, Hermes acha, corrige e só então o revisor lê', async () => { let g = {}; const ord = [], P = criarProducao({ ler: () => structuredClone(g), gravar: (x) => { g = structuredClone(x); }, acervo: { contexto: async () => [], especialistas: async () => [] }, motores: { chama: async (ia, s, t) => { ord.push(ia); if (ia === 'codex') { assert.match(t, /ENTREGA:\nlimpo/); return '{"ok":true,"problemas":[]}'; } return /desobedecem/.test(t) ? 'limpo' : 'sujo'; } } }); assert.equal(await P.produz('E', { tipo: 'x', pedido: 'p', faz: 'claude', revisa: 'codex', hermes: async (t) => { ord.push('h:' + t); return { regras: 1, faltas: [{ regra: 'R', trecho: 'sujo', conserto: '' }] }; } }), 'limpo'); assert.deepEqual(ord, ['claude', 'h:sujo', 'claude', 'codex']); assert.ok(g.E.hermes.corrigiu); assert.equal(await P.produz('F', { tipo: 'x', pedido: 'p', faz: 'claude', hermes: async () => { throw Error('caiu'); } }), 'sujo'); });
test('lê a configuração do Windows com comentário, linha em branco e aspas', () => { const d = mkdtempSync(join(tmpdir(), 'hw-')); writeFileSync(join(d, 'config.yaml'), '# topo\r\nauxiliary:\r\n  provider: auto\r\nmodel:\r\n  # nota\r\n\r\n  default: "a/b:free"  # x\r\n# solto\r\n  provider: \'nous\'\r\n  extra:\r\n    provider: openrouter\r\nmemory:\r\n  provider: outro\r\n'); assert.equal(planoGratis(d)?.modelo, 'a/b:free'); });

test('relatório ausente, incompleto, remoto, divergente ou com custo não libera a resposta',async()=>{
 for(const u of ['', '{}','null','{','{"model":"q","provider":"custom"}','{"model":"q","provider":"custom","estimated_cost_usd":1}','{"model":"q","provider":"nous","estimated_cost_usd":0}','{"model":"outro","provider":"custom","estimated_cost_usd":0}']){
   assert.throws(()=>confereUso(u,'q'),/cobrar/)
 }
 const x=mel('{"faltas":[]}','')
 x.M.ensina({regra:'Não use travessão no texto'})
 assert.equal((await x.M.confere({agente:1,texto:'teste'})).quem,'ollama')
 assert.ok(x.M.estado().hermes.travado)
})
test('chat Hermes ignora gateway, credenciais e modelo remoto. Falha fecha a rota',async()=>{
 const d=mkdtempSync(join(tmpdir(),'chat-hermes-')), config=join(d,'config.json')
 process.env.D27_OLLAMA=base
 const m=criarMotores({config,contas:join(d,'contas.json'),chave:()=>assert.fail('gateway')})
 writeFileSync(config,'{"ollama":"q"}')
 const x=mel('ok')
 assert.equal(await m.chama('hermes','s','t'),'ok')
 assert.ok(x.viu()[0].a.includes('custom'))
 mel('ok','{}')
 await assert.rejects(m.chama('hermes','s','t'),/cobrar/)
 writeFileSync(config,'{"ollama":"q:cloud"}')
 await assert.rejects(m.chama('hermes','s','t'),/local/)
 assert.throws(()=>local('https://example.com','q'))
})
