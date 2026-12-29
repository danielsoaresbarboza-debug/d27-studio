import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { criarNuvem } from '../nuvem.mjs';

const chave = 'sb_publishable_exemplo_ficticio';
const cofre = { fecha: (t) => 'cifrado:' + t, abre: (t) => t.slice(8) };
const resposta = (j, status = 200) => new Response(JSON.stringify(j), { status, headers: { 'Content-Type': 'application/json' } });
function fixture(t, { anterior = true, acao = async () => ({ ok: true, texto: 'OK' }) } = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'vertex-nuvem-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const config = join(dir, 'config.json'), sessao = join(dir, 'sessao');
  if (anterior) {
    writeFileSync(config, JSON.stringify({ ligada: true, url: 'https://example.invalid', chave }));
    writeFileSync(sessao, 'cifrado:anterior');
  }
  const N = criarNuvem({ config, sessao, cofre, painel: () => ({ missoes: [], concluidas: [], lembretes: [] }), acao });
  return { N, config, sessao };
}
function fetchFalso(t, fn) { const antigo = globalThis.fetch; globalThis.fetch = fn; t.after(() => { globalThis.fetch = antigo; }); }

test('uma nova autenticação recusada não elimina a sessão anterior nem desliga a nuvem', async t => {
  const { N, config, sessao } = fixture(t);
  const antes = readFileSync(config, 'utf8');
  let chamadas = 0;
  fetchFalso(t, async () => ++chamadas === 1 ? resposta({ access_token: 'novo', refresh_token: 'novo', expires_in: 3600 }) : resposta({ message: 'sem permissão' }, 403));
  await assert.rejects(N.liga({ chave, email: 'a@example.invalid', senha: 'ficticia', endereco: 'https://example.invalid' }), /sem permissão/);
  assert.equal(readFileSync(sessao, 'utf8'), 'cifrado:anterior');
  assert.equal(readFileSync(config, 'utf8'), antes);
  assert.equal(N.estado().ligada, true);
});
test('primeira autenticação recusada não deixa uma sessão parcial', async t => {
  const { N, config, sessao } = fixture(t, { anterior: false });
  let chamadas = 0;
  fetchFalso(t, async () => ++chamadas === 1 ? resposta({ access_token: 'novo', refresh_token: 'novo' }) : resposta({ message: 'sem permissão' }, 403));
  await assert.rejects(N.liga({ chave, email: 'a@example.invalid', senha: 'ficticia', endereco: 'https://example.invalid' }));
  assert.equal(existsSync(sessao), false);
  assert.equal(existsSync(config), false);
  assert.equal(N.estado().ligada, false);
});
test('o espelho bloqueia conteúdo barrado também nos metadados, não só no título', t => {
  const { N } = fixture(t);
  const base = { id: 'ok', titulo: 'Criatividade', tipo: 'editorial', donoNome: 'Helena', etapa: 'texto', estado: 'running' };
  const e = N.espelho({ missoes: [base, { ...base, id: 'x1', etapa: 'quartel' }, { ...base, id: 'x2', tipo: 'militar' }, { ...base, id: 'x3', donoNome: 'Exército' }], concluidas: [], lembretes: [{ id: '1', titulo: 'Revisar' }, { id: 'quartel-2', titulo: 'Revisar' }] });
  assert.deepEqual(e.missoes.map(x => x.id), ['ok']);
  assert.deepEqual(e.lembretes.map(x => x.id), ['1']);
});
test('roteiro com identificador barrado nem chama o serviço', async t => {
  const { N } = fixture(t);
  fetchFalso(t, async () => { assert.fail('rede não deveria ser chamada'); });
  await assert.rejects(N.roteiro({ id: 'quartel-1', titulo: 'Exemplo', corpo: 'Texto' }), /não passa pela nuvem/);
});
test('um comando remoto só executa após reservar; reserva perdida não executa', async t => {
  let chamadas = 0;
  const { N } = fixture(t, { acao: async () => { chamadas++; return { ok: true }; } });
  const cmd = { id: 'cmd-ficticio', tipo: 'pedir', texto: 'Produzir ideia' };
  let pendente = true;
  fetchFalso(t, async (url, o) => {
    const p = new URL(url);
    if (p.pathname === '/auth/v1/token') return resposta({ access_token: 'teste', refresh_token: 'teste' });
    if (p.pathname === '/rest/v1/comandos' && o.method === 'GET') return resposta(pendente ? [cmd] : []);
    if (p.pathname === '/rest/v1/comandos' && p.searchParams.get('estado') === 'eq.pendente') { pendente = false; return resposta([]); }
    return resposta([]);
  });
  await N.gira(); await N.gira();
  assert.equal(chamadas, 0);
});
