import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { criarLia } from '../lia.mjs';
import { contextoLia, ollamaLocal, SIS_LIA } from '../lia-inteligente.mjs';
import { sobe } from '../continuidade.mjs';

const agora = Date.now();
const P = { missoes: [], concluidas: [], lembretes: [{ id: 1, titulo: 'Testar aviso', quando: new Date(agora).toISOString() }], linha: { faixas: [] }, instagram: null };
test('agenda e atas dão contexto, sem eventos Google ou itens institucionais', () => {
  const ev = (titulo, tipo) => ({ titulo, tipo, ini: agora, fim: agora + 1000 });
  const c = contextoLia({ agenda: [ev('Google privado', 'google'), ev('Gravar vídeo', 'reserva'), ev('Dados do quartel', 'meta')], cobrancas: [], atas: [], exp: null }, agora);
  assert.deepEqual(c.agenda.map(x => x.titulo), ['Gravar vídeo']);
});
test('Lia usa exclusivamente endpoint local e memória fora da sincronização do código', () => {
  assert.ok(ollamaLocal('http://127.0.0.1:11434'));
  assert.ok(ollamaLocal('http://localhost:11434'));
  assert.ok(!ollamaLocal('https://exemplo.com'));
  assert.ok(!ollamaLocal('http://localhost@exemplo.com'));
  assert.ok(!sobe('Studio-Central/minhas-conversas-lia.json'));
});
test('conversa persistente, contexto da cobrança, briefing e falha sem executar ações', async t => {
  const dados = mkdtempSync(join(tmpdir(), 'lia-chat-')); t.after(() => rmSync(dados, { recursive: true, force: true }));
  let L, chamadas = 0, falha = false;
  const criar = () => criarLia({ dados, painel: () => L.estado(P), local: async (sis, prompt) => {
    chamadas++; assert.equal(sis, SIS_LIA); const c = JSON.parse(prompt);
    assert.ok(c.contexto.pendencias.some(x => x.titulo === 'Testar aviso'));
    if (chamadas === 1) assert.equal(c.cobrancaSelecionada.id, 'l:1');
    if (chamadas === 2) assert.equal(c.conversa[0].texto, 'Já instalei o app.');
    if (falha) throw Error('offline');
    return 'Teste ainda pendente. Use Já fiz quando confirmado.';
  } });
  L = criar();
  await L.acao({ tipo: 'lia-conversar', id: 'l:1', texto: 'Já instalei o app.' });
  assert.equal(L.estado(P).cobrancas.length, 1);
  assert.equal(L.estado(P).conversa.length, 2);
  L = criar();
  await L.acao({ tipo: 'lia-conversar', texto: 'Prepare briefing' });
  falha = true; await L.acao({ tipo: 'lia-conversar', texto: 'E agora?' });
  assert.equal(L.estado(P).conversa.at(-1).erro, true);
  assert.equal(JSON.parse(readFileSync(join(dados, 'minhas-conversas-lia.json'))).length, 6);
  await assert.rejects(L.acao({ tipo: 'lia-conversar', id: 'inexistente', texto: 'Teste' }), /não está mais/);
  await assert.rejects(L.acao({ tipo: 'lia-conversar', texto: 'Assunto do quartel' }), /institucionais/);
  assert.equal(chamadas, 3);
});
