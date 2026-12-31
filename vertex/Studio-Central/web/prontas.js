/* Respostas prontas: até três por aviso. Cada uma já é o comando que o Vertex executa; só "fala" manda mensagem para a IA ler. */
(() => {
'use strict';
const curto = (t, n) => { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
const amanha = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1), z = (n) => String(n).padStart(2, '0'); return `${x.getFullYear()}-${z(x.getMonth() + 1)}-${z(x.getDate())}T09:00`; };
const hoje = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const MUDA = { curto: 'Deixe mais curto e direto. Não perca a ideia principal nem os fatos.', comeco: 'Troque só o começo por um mais forte. Mantenha o resto como está.' };
const FAZ = { missao: (a) => `Passar para ${a.nome || 'a equipe'}`, lembrete: () => 'Anotar com a Lia', conselho: () => 'Levar ao Conselho', meta: () => 'Criar a meta', obra: () => 'Copiar e abrir o chat', conteudo: (a) => `Fazer: ${curto(a.texto, 44)}` };
/** A entrega na versão exata que está na tela. Se mudou, não há o que aprovar por aqui. */
const viva = (P, id, versao) => (P.missoes || []).find((x) => x.id === id && x.estado === 'awaiting_approval' && !x.semResultado && !P.fazendo?.includes(id) && (versao == null || x.versao === versao));
function entrega(P, i, v) {
  const d = (oque, texto) => ({ tipo: 'decidir', oque, id: v.id, versao: v.versao, etapa: v.etapa, onde: i, mudo: true, ...(texto ? { texto } : {}) }), ok = { t: 'Aprovar', p: 1, espera: 1, feito: 'Aprovado', x: d('aprovar') };
  if (P.entrevistas?.[v.id]) return [{ t: 'Responder as perguntas', p: 1, vai: 1 }, { ...ok, p: 0, t: 'Aprovar assim mesmo' }, { t: 'Mais curto', feito: 'Pedi mais curto', x: d('ajustar', MUDA.curto) }];
  return [ok, { t: 'Mais curto', feito: 'Pedi mais curto', x: d('ajustar', MUDA.curto) }, { t: 'Outro começo', feito: 'Pedi outro começo', x: d('ajustar', MUDA.comeco) }];
}
function fluxo(P, i, f, solo) {
  const x = f.passos?.find((y) => y.k === f.passo); if (!x || f.fim || f.adiado > hoje()) return [];
  const passo = (k, real) => ({ tipo: 'fluxo-passo', id: f.id, passo: k, ...(real ? { real: true } : {}) }), dep = { t: 'Fica para amanhã', feito: 'Ficou para amanhã', x: { tipo: 'fluxo-adia', id: f.id } }, nao = { t: 'Não vou fazer', feito: 'Tirei da linha', x: { tipo: 'fluxo-para', id: f.id } }, postei = { t: 'Já postei', espera: 1, feito: 'Anotado como postado', x: passo('posta', true) };
  if (x.estado === 'erro') return x.k === 'texto' ? [{ t: 'Tentar de novo', p: 1, feito: 'Começou de novo', x: { tipo: 'repetir', id: f.m } }, nao] : [];
  if (x.estado !== 'voce') return [];
  if (x.k === 'aprova') { const v = viva(P, f.m, f.versao); return v ? entrega(P, i, v) : []; }
  if (x.k === 'arte') { const pronta = { t: x.app === 'ponto' ? 'Já gravei' : 'Arte pronta', feito: 'Anotado', x: passo('arte') }; return !x.levou && !solo ? [{ t: { motor: 'Levar ao Editorex', ponto: 'Mandar ao Promptex' }[x.app] || 'Abrir o Canva', p: 1, fx: 'levar', f: f.id }, pronta, dep] : [{ ...pronta, p: 1 }, postei, dep]; }
  if (x.k === 'posta') return [{ ...postei, p: 1 }, dep, nao];
  return [];
}
/** As três respostas da última mensagem de quem fala em i. */
function de(P, i, m, { solo = false } = {}) {
  if (!P || !m || m.de === 'daniel' || m.de === 'aviso') return [];
  if (m.entrega) { const v = viva(P, m.entrega, m.versao); return v ? entrega(P, i, v) : []; }
  if (m.fluxo) { const f = (P.fluxos || []).find((x) => x.id === m.fluxo), l = f ? fluxo(P, i, f, solo) : []; return l.length ? l : [{ t: 'Entendi', feito: 'Certo', visto: 1 }]; }
  const c = m.cobra; if (c && !c.foi) {
    if (c.tarefa) return [{ t: 'Já fiz', p: 1, feito: 'Marquei como feita', x: { tipo: 'cobra-resposta', quando: m.quando, oque: 'fiz', dito: true } }, { t: 'Fica para amanhã', feito: 'Ficou para amanhã', x: { tipo: 'cobra-resposta', quando: m.quando, oque: 'adia', dito: true } }, c.reorganiza ? { t: 'Remarcar todas', feito: 'Remarquei', x: { tipo: 'cobra-resposta', quando: m.quando, oque: 'reorganiza', dito: true } } : { t: 'Abrir', vai: 1 }];
    return [{ t: c.mede ? 'Informar o número' : 'Começar', p: 1, vai: 1 }, { t: 'Me lembra amanhã', feito: 'A Lia lembra amanhã', x: { tipo: 'lembrete', texto: curto(m.texto, 160), quando: amanha() } }, { t: 'Agora não', feito: 'Certo', visto: 1 }];
  }
  const lembra = { t: 'Me lembra amanhã', feito: 'A Lia lembra amanhã, às 9h', x: { tipo: 'lembrete', texto: curto(`${i ? 'Responder ' + ((P.equipe || []).find((q) => q.id === i)?.nome || 'a equipe') : 'Responder o Jarvis'}: ${String(m.texto || '').replace(/[*#]/g, '')}`, 200), quando: amanha() } }, nao = { t: 'Agora não', feito: 'Certo, fica para depois', x: { tipo: 'resposta-pronta', id: i, texto: 'Agora não.' } };
  const ac = (m.acoes || []).map((a, k) => ({ a, k })).filter(({ a }) => !a.feita); if (m.acoes?.length) return ac.length ? [...ac.slice(0, 3).map(({ a, k }, n) => ({ t: FAZ[a.tipo]?.(a) || 'Fazer', p: !n, feito: 'Começou', titulo: a.texto || '', x: { tipo: 'conversa-acao', i: k, quando: m.quando } })), nao, lembra].slice(0, 3) : [{ t: 'Entendi', feito: 'Certo', visto: 1 }];
  if (m.proposta && !m.propostaFeita) return [{ t: 'Pode fazer', p: 1, feito: 'Começou', titulo: m.proposta, x: { tipo: 'proposta-sim', id: i, quando: m.quando } }, nao, lembra];
  return /\?/.test(String(m.texto || '').slice(-240)) ? [{ t: 'Pode seguir', p: 1, feito: 'Enviado', fala: 'Concordo, pode seguir com o que você recomenda.' }, nao, lembra] : [{ t: 'Entendi', p: 1, feito: 'Certo', visto: 1 }, { t: 'Pode seguir', feito: 'Enviado', fala: 'Concordo, pode seguir com o que você recomenda.' }, lembra];
}
globalThis.D27Prontas = { de, amanha };
})();
