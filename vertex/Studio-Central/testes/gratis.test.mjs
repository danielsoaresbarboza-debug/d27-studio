import test from 'node:test'; import assert from 'node:assert/strict'; import { mkdtempSync, writeFileSync, readFileSync, chmodSync, existsSync } from 'node:fs'; import { join } from 'node:path'; import { tmpdir } from 'node:os';
test('OpenCode: um modelo grátis falha, o próximo responde, e o motivo fica escrito', async () => {
  const d = mkdtempSync(join(tmpdir(), 'oc-')), f = join(d, 'opencode'); writeFileSync(f, `#!/usr/bin/env node
const a=process.argv.slice(2);if(a[0]==='models'){console.log('opencode/deepseek-x-free\\nopencode/pago\\nopencode/outro-free');process.exit()}
const m=a[a.indexOf('-m')+1];if(m.includes('deepseek')||process.env.TUDO_CAI){console.log(JSON.stringify({type:'error',error:{data:{message:'Free usage limit exceeded, key sk-abcdefghijk'}}}));process.exit(1)}
console.log(JSON.stringify({type:'text',part:{text:'oi de '+m}}));`); chmodSync(f, 0o755);
  const p0 = process.env.PATH; process.env.PATH = d + ':' + p0; try {
    const { criarMotores } = await import('../motores.mjs?x=' + Date.now()), m = criarMotores({ contas: join(d, 'contagens.json'), config: join(d, 'ias.json') }); await m.confere(); assert.equal(m.vivos.opencode, true); assert.equal(await m.chama('opencode', 's', 't', {}), 'oi de opencode/outro-free'); assert.equal(await m.chama('opencode', 's', 't', {}), 'oi de opencode/outro-free');
    const l = readFileSync(join(d, 'copias/opencode.txt'), 'utf8'); assert.match(l, /deepseek-x-free: falhou, Free usage limit/); assert.ok(!l.includes('sk-abc')); assert.equal((l.match(/deepseek/g) || []).length, 1); process.env.TUDO_CAI = '1'; await assert.rejects(m.chama('opencode', 's', 't', {}), /limite|respondeu/); assert.equal(m.vivos.opencode, false); assert.match(m.vivos.notas.opencode, /cota gratuita/);
  } finally { process.env.PATH = p0; delete process.env.TUDO_CAI; }
});
