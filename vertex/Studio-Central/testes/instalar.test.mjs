import test from 'node:test'; import assert from 'node:assert/strict'; import http from 'node:http'; import { mkdtempSync, readFileSync } from 'node:fs'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
test('instala o modelo com progresso, testa e guarda a escolha', async ctx => {
  const d = mkdtempSync(join(tmpdir(), 'ins-')); let pedido; let baixou = false, falha = 1; const s = http.createServer((q, r) => { let t = ''; q.on('data', (x) => (t += x)).on('end', () => { if (q.url === '/api/tags') return r.end(JSON.stringify({ models: baixou ? [{ name: pedido }] : [] })); if (q.url === '/api/pull') { pedido=JSON.parse(t).model; if (falha-- > 0) return r.end('{"error":"rede caiu"}\n'); r.write('{"status":"x","total":3000000000,"completed":900000000}\n{"stat'); setTimeout(() => { baixou = true; r.end('us":"x","total":3000000000,"completed":3000000000}\n{"status":"success"}\n'); }, 30); return; } r.end(JSON.stringify({ message: { content: 'É uma sequência de imagens.' } })); }); }); await new Promise((r) => s.listen(0, '127.0.0.1', r));
  ctx.after(()=>{s.close();s.closeAllConnections()}); Object.assign(process.env, { D27_OLLAMA: 'http://127.0.0.1:' + s.address().port, D27_TESTE_OLLAMA_EXE: '/bin/true', D27_TESTE_GEMINI: JSON.stringify(['/bin/false']) }); const { criarInstalador } = await import('../instalar-ias.mjs'), pct = new Set(); const {criarMotores}=await import('../motores.mjs')
  const {chama}=criarMotores({contas:join(d,'contas.json'),config:join(d,'minhas-ias.json')})
  const I = criarInstalador({ motores:{chama}, dados: d, mudou: () => pct.add(I?.estado().ollama.pct) }); await I.tudo(); const e = I.estado(); assert.equal(e.ollama.fase, 'pronto'); assert.ok(pct.has(30) && pct.has(100)); assert.equal(e.gemini.fase, 'entrar'); assert.equal(e.rodando, false); assert.equal(JSON.parse(readFileSync(join(d, 'minhas-ias.json'))).ollama, pedido); await I.confere(); assert.equal(I.estado().gemini.fase, 'entrar'); assert.ok(['qwen3.5:4b','qwen3.5:9b','gemma4:12b'].includes(pedido));
});

test('seleção do modelo respeita os limites da placa',async()=>{
 const {escolhe}=await import('../instalar-ias.mjs')
 assert.deepEqual([0,7499,7500,14999,15000].map(escolhe),['qwen3.5:4b','qwen3.5:4b','qwen3.5:9b','qwen3.5:9b','gemma4:12b'])
})
