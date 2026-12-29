// O que o Claude Code e o Codex podem fazer dentro do Vertex: consultar, anotar, avisar e pedir trabalho. Publicar, aprovar e apagar não existem aqui.
import http from 'node:http';
const P = +(process.env.VTX_PORTA || 42736), [cmd, ...a] = process.argv.slice(2), chama = (metodo, caminho, corpo) => new Promise((ok, no) => { const t = corpo && JSON.stringify(corpo), q = http.request({ host: '127.0.0.1', port: P, path: caminho, method: metodo, headers: { Origin: `http://127.0.0.1:${P}`, ...(t ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(t) } : {}) } }, (r) => { let s = ''; r.setEncoding('utf8').on('data', (x) => (s += x)).on('end', () => { try { ok(JSON.parse(s)); } catch { no(Error('O Vertex respondeu de um jeito inesperado.')); } }); }); q.on('error', () => no(Error('O Vertex não está aberto.'))); q.end(t); });
const raso = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), acao = async (x) => { const r = await chama('POST', '/acao', x); if (!r.ok) throw Error(r.texto || 'Não deu certo.'); return r; };
const AJUDA = `Comandos:
  equipe                                   quem trabalha na agência
  situacao                                 missões abertas, lembretes e o que espera o Daniel
  ler "Nome"                               últimas mensagens da conversa com a pessoa
  mensagem "Nome" "texto"                  manda uma mensagem e espera a resposta
  missao "Nome" "pedido"                   passa um trabalho; a entrega espera a aprovação do Daniel
  lembrete "texto" "AAAA-MM-DDTHH:MM"      a Lia anota (a hora é opcional)
  caderno                                  o que a Lia anotou: ideias, pendências, decisões
  anota ideia|pendencia|decisao "texto"    escreve no caderno da Lia
  pesquisa "pergunta"                      pesquisa na internet com links conferidos
  ferramenta conferex|montex|fatiex|limpex|metrex "arquivo ou texto"
                                           trabalho repetido sem gastar IA: confere a peça, monta o carrossel,
                                           corta em posts, limpa transcrição, calcula um perfil (@nome)`;
try {
  const p = async () => (await chama('GET', '/estado?v=')).painel, quem = async (n) => { const e = (await p()).equipe, q = e.find((x) => raso(x.nome) === raso(n) || raso(x.antigo) === raso(n)); if (!q) throw Error(`Não conheço ${n || 'essa pessoa'}. Use: equipe`); return q; }, conv = async (q) => { const x = await p(); return q.id ? x.conversas?.[q.id] || [] : x.chat; }, linha = (m, n) => `${m.de === 'daniel' ? 'Daniel' : m.de === 'aviso' ? 'Aviso' : n}: ${m.texto}`;
  if (cmd === 'equipe') console.log((await p()).equipe.map((x) => `${x.nome}: ${x.papel} (${x.areaNome})`).join('\n'));
  else if (cmd === 'situacao') { const x = await p(); console.log(`MISSÕES\n${x.missoes.map((m) => `- ${m.id} ${m.titulo} (${m.donoNome}): ${m.etapa}`).join('\n') || 'nenhuma'}\n\nLEMBRETES\n${(x.lembretes || []).filter((l) => !l.feito && !l.done).slice(0, 30).map((l) => `- ${l.quando || l.due || 'sem hora'}: ${l.titulo || l.title || l.texto}`).join('\n') || 'nenhum'}`); }
  else if (cmd === 'ler') { const q = await quem(a[0]); console.log((await conv(q)).slice(-12).map((m) => linha(m, q.nome)).join('\n\n') || 'Sem mensagens.'); }
  else if (cmd === 'mensagem') { const q = await quem(a[0]), n = (await conv(q)).length; if (!a[1]) throw Error('Faltou o texto.'); await acao(q.id ? { tipo: 'fala-pessoa', id: q.id, texto: a[1], ia: 'auto', via: process.env.VTX_QUEM || 'Claude Code' } : { tipo: 'conversa', texto: a[1], via: process.env.VTX_QUEM || 'Claude Code' }); let r; for (let i = 0; i < 100 && !r; i++) { await new Promise((z) => setTimeout(z, 1500)); r = (await conv(q)).slice(n).find((m) => m.de !== 'daniel'); } console.log(r ? linha(r, q.nome) : 'Mensagem enviada. Ainda sem resposta.'); }
  else if (cmd === 'missao') { const q = await quem(a[0]); if (!a[1]) throw Error('Faltou o pedido.'); const r = await acao({ tipo: 'pedir', motor: 'auto', dono: q.id, texto: a[1] }); console.log(`Passado para ${q.nome}${r.id ? `, ${r.id}` : ''}. A entrega vai esperar a aprovação do Daniel.`); }
  else if (cmd === 'lembrete') { if (!a[0]) throw Error('Faltou o texto.'); if (a[1] && !/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(a[1])) throw Error('A hora precisa ser AAAA-MM-DDTHH:MM.'); await acao({ tipo: 'lembrete', texto: a[0], quando: a[1] || '' }); console.log('A Lia anotou.'); }
  else if (cmd === 'caderno') { const n = (await p()).caderno?.notas.filter((x) => x.sit === 'aberta') || []; console.log(n.slice(0, 60).map((x) => `- ${x.tipo}: ${x.texto} (${x.onde}, ${x.quando.slice(0, 10)})`).join('\n') || 'Nada anotado.'); }
  else if (cmd === 'anota') { await acao({ tipo: 'caderno', oque: 'anota', que: a[0], texto: a[1] || '', onde: process.env.VTX_QUEM || 'Claude Code' }); console.log('Anotado.'); }
  else if (cmd === 'pesquisa') { const r = await acao({ tipo: 'pesquisa-faz', texto: a[0] || '' }); console.log(r.resultado); }
  else if (cmd === 'ferramenta') { const { existsSync, readFileSync } = await import('node:fs'); if (!a[1]) throw Error('Faltou o texto ou o arquivo.'); const t = a[1].length < 400 && existsSync(a[1]) ? readFileSync(a[1], 'utf8') : a[1], r = await acao({ tipo: 'ferramenta', id: a[0], texto: t, perfil: a[0] === 'metrex' ? a[1] : undefined, formato: a[2] }); console.log(r.saida + (r.dados ? '\n\n' + r.dados : '') + (r.posts ? '\n\n' + r.posts.threads.join('\n\n===\n\n') : '')); }
  else console.log(AJUDA);
} catch (e) { console.error(e.message); process.exitCode = 1; }
