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
  const scripts = fonte('demonstracao-fluxo.js') + fonte('demonstracao.js') + fonte('demonstracao-abertura.js');
  assert.doesNotMatch(scripts, /\b(fetch|XMLHttpRequest|WebSocket|localStorage|sessionStorage|indexedDB|sendBeacon)\b|\/acao|\/estado/);
  assert.doesNotMatch(fonte('demonstracao.html'), /<script(?![^>]*\bsrc=)/i);
  assert.match(fonte('demonstracao.html'), /Simulação · nenhum dado real/);
});

test('depois de três ajustes fictícios, o estado permanece aguardando aprovação', () => {
  let s = ateAprovar();
  for (let n = 0; n < 3; n++) {
    s = F.transita(s, 'ajustar');
    assert.equal(s.i, 2);
    for (let k = 0; k < 4; k++) s = F.transita(s, 'avancar');
    assert.equal(s.i, 6);
  }
  const antes = s.ajustes;
  const bloqueado = F.transita(s, 'ajustar');
  assert.equal(bloqueado.i, 6);
  assert.equal(bloqueado.ajustes, antes);
  assert.match(bloqueado.ata.at(-1), /Limite de três ajustes/);
});

const a = {};
runInNewContext(fonte('demonstracao-abertura.js'), a);
const A = a.D27DemoAbertura;
function relogio() {
  let tempo = 0, id = 0;
  const fila = new Map(), eventos = [];
  const C = A.criar({ mostrar: (fase, n) => eventos.push([tempo, fase, n ?? null]),
    depois: (fn, ms) => { fila.set(++id, { fn, em: tempo + ms }); return id; },
    cancelar: (i) => fila.delete(i) });
  const avanca = (ms) => {
    const fim = tempo + ms;
    for (;;) {
      const p = [...fila.entries()].sort((x, y) => x[1].em - y[1].em)[0];
      if (!p || p[1].em > fim) break;
      fila.delete(p[0]); tempo = p[1].em; p[1].fn();
    }
    tempo = fim;
  };
  return { C, eventos, avanca, fila };
}
test('abertura para gravar: 3, 2, 1 e cinema antes da demonstração', () => {
  const { C, eventos, avanca, fila } = relogio();
  C.iniciar(true);
  assert.equal(C.etapa, 'contagem');
  avanca(999); assert.equal(eventos.length, 1);
  avanca(2001); assert.equal(C.etapa, 'cinema');
  assert.deepEqual(eventos, [[0, 'contagem', 3], [1000, 'contagem', 2], [2000, 'contagem', 1], [3000, 'cinema', null]]);
  avanca(A.DURACAO - 1); assert.equal(C.etapa, 'cinema');
  avanca(1); assert.equal(C.etapa, 'demo'); assert.equal(fila.size, 0);
});
test('sem contagem ainda mostra abertura; pular remove qualquer temporizador', () => {
  const { C, eventos, avanca, fila } = relogio();
  C.iniciar(false); assert.equal(C.etapa, 'cinema');
  C.entrar(); assert.equal(C.etapa, 'demo');
  avanca(10000); assert.equal(fila.size, 0);
  assert.deepEqual(eventos.map(x => x[1]), ['cinema', 'demo']);
});
test('cancelar ou rever limpa a contagem; começar outra vez não duplica relógios', () => {
  const { C, eventos, avanca, fila } = relogio();
  C.iniciar(true); avanca(1000); C.preparar();
  assert.equal(C.etapa, 'preparar'); assert.equal(fila.size, 0);
  avanca(10000); assert.equal(C.etapa, 'preparar');
  C.iniciar(true); avanca(100); C.iniciar(true); assert.equal(fila.size, 1);
  avanca(3000); assert.equal(C.etapa, 'cinema');
  avanca(A.DURACAO); assert.equal(C.etapa, 'demo'); assert.equal(fila.size, 0);
  assert.equal(eventos.filter(x => x[1] === 'demo').length, 1);
});
test('página inicia na abertura, oferece contagem opcional e perfil abre a amostra isolada', () => {
  const html = fonte('demonstracao.html');
  assert.match(html, /<script defer src="demonstracao-abertura\.js"><\/script>/);
  assert.match(html, /id="demo-conteudo" hidden/);
  for (const id of ['demo-com-contagem','demo-sem-contagem','demo-cancelar','demo-pular','demo-rever']) assert.ok(html.includes('id="' + id + '"'), id);
  assert.match(fonte('ux.js'), /nome: 'Modo demonstração', ic: I\.tela, faz: \(\) => window\.open\('\/demonstracao\.html', '_blank', 'noopener,noreferrer'\)/);
  assert.match(fonte('demonstracao.css'), /prefers-reduced-motion:reduce/);
});
