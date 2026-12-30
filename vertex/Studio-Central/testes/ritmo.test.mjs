import test from 'node:test'; import assert from 'node:assert/strict';
import '../web/ritmo.js';
const R = globalThis.D27Ritmo, eq = [{ id: 29, nome: 'Cora', chefe: true }, { id: 2, nome: 'Nira' }], M = (o) => ({ id: 'EXP-1', dono: 2, titulo: 'T', etapa: 'Escrevendo', estado: 'running', semResultado: true, etapas: [], ...o }), P = (o) => ({ equipe: eq, missoes: [], fluxos: [], ...o });
test('documento vai, a pessoa trabalha, o documento volta e para', () => {
  const le = R.criarRitmo(), f = (p, t) => le(p, t).pessoas.get(2)?.fase, on = P({ missoes: [M()] }), fim = P({ missoes: [M({ estado: 'awaiting_approval', semResultado: false })] });
  assert.equal(f(P({}), 0), undefined); assert.equal(f(on, 1000), 'indo'); assert.equal(f(on, 1000 + R.VIAGEM), 'trab'); assert.equal(f(fim, 20000), 'volta'); assert.equal(f(fim, 20000 + R.VIAGEM), undefined); });
test('abrir a tela no meio do trabalho não inventa viagem', () => { const le = R.criarRitmo(); assert.equal(le(P({ missoes: [M()] }), 0).pessoas.get(2).fase, 'trab'); });
test('trabalhando não é espera; entregue é, e aparece uma vez só', () => {
  assert.equal(R.espera(P({ missoes: [M()] })).length, 0); assert.equal(R.espera(P({ missoes: [M({ estado: 'awaiting_approval' })], fazendo: ['EXP-1'] })).length, 0);
  const f = { id: 'F1', m: 'EXP-1', tema: 'x', passo: 'aprova', passos: [{ k: 'aprova', estado: 'voce', quem: -1 }] }, l = R.espera(P({ missoes: [M({ estado: 'awaiting_approval', semResultado: false })], fluxos: [f] })); assert.equal(l.length, 1); assert.equal(l[0].faz, 'aprovar o texto'); });
test('peça que parou aparece uma vez, com o motivo; arte e postar também contam', () => {
  const f = { id: 'F1', m: 'EXP-1', tema: 'x', passo: 'texto', passos: [{ k: 'texto', estado: 'erro', quem: 2 }] }, l = R.espera(P({ missoes: [M({ estado: 'queued', producao: { erro: 'Limite.' } })], fluxos: [f] })); assert.equal(l.length, 1); assert.equal(l[0].depois, 'Limite.'); assert.equal(l[0].faz, 'tentar de novo');
  assert.equal(R.espera(P({ fluxos: [{ id: 'F2', m: 'EXP-9', tema: 'y', app: 'motor', passo: 'arte', passos: [{ k: 'arte', estado: 'voce', quem: 7 }] }] }))[0].faz, 'exportar no Editorex'); });
test('no setor, quem trabalha toma o lugar do chefe; parado, volta o chefe', () => {
  const vai = new Map([[2, { fase: 'trab', texto: 'Escrevendo' }]]), fila = [{ dono: 29, faz: 'ler e aprovar' }]; assert.equal(R.setor(eq, vai, fila).p.nome, 'Nira'); assert.equal(R.setor(eq, vai, fila).espera, 1); assert.equal(R.setor(eq, new Map(), fila).fase, 'voce'); assert.equal(R.setor(eq, new Map(), []).p.nome, 'Cora'); });
