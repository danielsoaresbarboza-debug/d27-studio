import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const fonte = (nome) => readFileSync(new URL('../web/' + nome, import.meta.url), 'utf8');
const c = {};
runInNewContext(fonte('demonstracao-fluxo.js'), c);
const F = c.D27DemoFluxo;
const ateAprovar = () => {
  let s = F.inicial();
  for (let i = 0; i < 6; i++) s = F.transita(s, 'avancar');
  return s;
};
test('pedido avança até a aprovação, mas nunca a pula', () => {
  const s = ateAprovar();
  assert.equal(s.i, 6);
  assert.equal(F.transita(s, 'avancar'), s);
  assert.equal(F.transita(F.inicial(), 'aprovar').i, 0);
  const aprovado = F.transita(s, 'aprovar');
  assert.equal(aprovado.i, 7);
  assert.equal(F.transita(aprovado, 'avancar'), aprovado);
  assert.match(aprovado.ata.at(-1), /não foi aberto/);
});
test('ajuste retorna para Cora e reiniciar não preserva histórico', () => {
  let s = F.transita(ateAprovar(), 'ajustar');
  assert.equal(s.i, 2);
  assert.equal(s.ajustes, 1);
  assert.notEqual(F.entrega(s, 2), F.etapas[2].entrega);
  assert.match(s.ata.at(-1), /voltou para a Cora/);
  const inicial = F.transita(s, 'reiniciar');
  assert.equal(inicial.i, 0);
  assert.equal(inicial.ajustes, 0);
  assert.equal(inicial.ata.length, 1);
});
test('demonstração não usa ações reais, rede ou persistência', () => {
  const scripts = fonte('demonstracao-fluxo.js') + fonte('demonstracao.js');
  assert.doesNotMatch(scripts, /\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB|sendBeacon)\b|\/acao|\/estado/);
  assert.doesNotMatch(fonte('demonstracao.html'), /<script(?![^>]*\bsrc=)/i);
  assert.match(fonte('demonstracao.html'), /Simulação · nenhum dado real/);
});
