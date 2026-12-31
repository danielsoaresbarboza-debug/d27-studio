// Vertex fora deste computador: aviso no celular e no relógio (ntfy) e acesso por outro aparelho (Tailscale). Os dois nascem desligados.
// Ideias e serviços abertos: binwiederhier/ntfy e tailscale. Código próprio, nada instalado por aqui.
import { createServer, request } from 'node:http'; import { spawn } from 'node:child_process'; import { existsSync } from 'node:fs'; import { randomBytes } from 'node:crypto'; import { join } from 'node:path';
import { BARRADO } from './nuvem.mjs';
const NTFY = process.env.D27_NTFY || 'https://ntfy.sh/', MIN = 6e4;
/** Coisas que só fazem sentido, ou só são seguras, sentado no computador principal. */
const SO_AQUI = /^(?:fora-|github-|nuvem-|claude-code$|pasta$|instalar-|entrar-|trocar-|conta-|ia-liga$|ia-desliga$|ligar|atualizar$|muse$|lia-google$|medidor$)/;
const nomeOk = (h) => /^[a-z0-9-]+(?:\.[a-z0-9-]+)*\.ts\.net$/.test(h || '');

/** Porta de entrada: só aceita o endereço da rede particular, só da conta dele, e repassa para o Vertex, que continua fechado neste computador. */
export function porteiro({ destino, host, dono, porta, troca, mapa }) {
  const s = createServer((q, r) => {
    const nega = (c, t) => { r.writeHead(c, { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' }); r.end(t); }, eu = 'https://' + host();
    // O Tailscale escreve quem é. Quem vem pela internet aberta, ou por outra conta, não traz o nome certo.
    if (q.headers.host !== host() || !dono() || q.headers['tailscale-user-login'] !== dono()) return nega(403, 'Este endereço é só do Daniel.');
    if (!['GET', 'POST'].includes(q.method)) return nega(405, '');
    if (q.method === 'POST' && q.headers.origin !== eu) return nega(403, '');
    const h = { ...q.headers, host: '127.0.0.1:' + destino, 'accept-encoding': 'identity' }; for (const k of Object.keys(h)) if (/^(?:tailscale-|x-forwarded|connection$|referer$|cookie$)/.test(k)) delete h[k]; if (h.origin) h.origin = 'http://127.0.0.1:' + destino;
    const passa = (corpo) => { if (corpo) h['content-length'] = corpo.length; const p = request({ host: '127.0.0.1', port: destino, path: q.url, method: q.method, headers: h }, (x) => {
      const o = { ...x.headers }; delete o.connection; delete o['transfer-encoding']; if (o['content-security-policy']) o['content-security-policy'] = troca(o['content-security-policy'], 'regra');
      if (!/html|javascript/.test(o['content-type'] || '')) { r.writeHead(x.statusCode, o); return x.pipe(r); }
      const b = []; x.on('data', (y) => b.push(y)); x.on('end', () => { const t = Buffer.from(troca(Buffer.concat(b).toString('utf8'), 'texto')); delete o['content-length']; r.writeHead(x.statusCode, { ...o, 'Content-Length': t.length }); r.end(t); });
    }); p.on('error', () => (r.headersSent ? r.destroy() : nega(502, 'O Vertex está reiniciando. Atualize em alguns segundos.'))); if (corpo) p.end(corpo); else q.pipe(p); };
    if (q.method === 'POST' && mapa) { const b = []; let n = 0; q.on('data', (y) => { n += y.length; if (n > 6.1e7) return q.destroy(); b.push(y); }); q.on('end', () => { const c = Buffer.concat(b); if (q.url === '/acao') { let t = ''; try { t = String(JSON.parse(c.toString('utf8')).tipo || ''); } catch { /* o Vertex recusa */ } if (SO_AQUI.test(t)) { r.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' }); return r.end(JSON.stringify({ ok: false, texto: 'Isto só pode ser feito no computador principal.' })); } } passa(c); }); } else passa();
  });
  s.on('error', (e) => console.error('Entrada:', e.message)); s.listen(porta, '127.0.0.1'); return s;
}

/** Quem espera o Daniel agora. Sem ler nada além do que já está na conversa. */
export function novidades(p, enviado, agora = Date.now()) {
  const o = []; for (const i of [0, ...Object.keys(p.conversas || {}).map(Number)]) {
    const l = (i ? p.conversas[i] : p.chat) || [], m = l.at(-1); if (!m || ['daniel', 'aviso'].includes(m.de) || m.ronda) continue; const lido = p.vistos?.[i] || p.vistos?.desde || ''; if (m.quando <= lido || (enviado[i] || '') >= m.quando) continue;
    const idade = agora - new Date(m.quando); if (idade < 45000) continue; o.push({ i, quando: m.quando, velho: idade > 6 * 60 * MIN, nome: i ? p.equipe.find((x) => x.id === i)?.nome || 'A equipe' : 'Jarvis', oque: m.entrega ? 'entrega' : m.cobra ? 'cobra' : 'fala', titulo: m.entrega ? m.titulo || '' : m.cobra ? m.texto || '' : '' });
  } return o;
}
/** Texto do aviso. Discreto: só o nome da pessoa da equipe. Com título: o nome do trabalho, menos o que for de quartel. */
export function texto(x, modo) { const base = { entrega: `${x.nome} terminou um trabalho e espera você.`, cobra: 'Tem uma tarefa sua agora.', fala: `${x.nome} respondeu você.` }[x.oque]; if (modo !== 'titulo' || !x.titulo || BARRADO.test(x.titulo)) return base; const t = x.titulo.replace(/\s+/g, ' ').slice(0, 140); return x.oque === 'entrega' ? `${x.nome} terminou: ${t}` : t; }
export const calado = (d) => d.getHours() >= 22 || d.getHours() < 7;

export function criarFora({ ler, gravar, painel, presenca, porta, portaApps, mudou = () => {}, busca = fetch, exe: exe0, roda: roda0 }) {
  const cfg = () => ler(), poe = (x) => { gravar({ ...cfg(), ...x }); mudou(); }; let ss = [], ocupado = false, falhas = 0, espera = 0;
  const exe = () => exe0 ?? process.env.D27_TAILSCALE ?? [process.env.ProgramFiles, process.env.ProgramW6432].filter(Boolean).map((p) => join(p, 'Tailscale', 'tailscale.exe')).find((p) => existsSync(p)) ?? '';
  const roda = roda0 || ((arq, args, ms = 20000) => new Promise((ok) => { let t = ''; const c = spawn(arq, args, { windowsHide: true }), fim = (cod) => { clearTimeout(tm); ok({ cod, t }); }, tm = setTimeout(() => { c.kill(); fim(-1); }, ms); c.stdout.on('data', (x) => { t += x; if (/https:\/\/login\.tailscale\.com\/\S+/.test(t) && args[0] === 'serve') { c.kill(); fim(-2); } }); c.stderr.on('data', (x) => { t += x; }); c.on('error', () => fim(-3)); c.on('close', fim); }));
  const E1 = porta + 2, E2 = porta + 3;
  function abre() { fecha(); const c = cfg(); if (!c.entrada?.ligado || !nomeOk(c.entrada.host)) return; const H = () => cfg().entrada?.host, D = () => cfg().entrada?.dono; ss = [
    porteiro({ destino: porta, host: H, dono: D, porta: E1, mapa: true, troca: (t) => t.replaceAll('http://127.0.0.1:${P.apps}', `https://${H()}:8443`).replaceAll('http://127.0.0.1:' + portaApps, `https://${H()}:8443`) }),
    porteiro({ destino: portaApps, host: () => H() + ':8443', dono: D, porta: E2, troca: (t) => t.replaceAll('http://127.0.0.1:' + porta, `https://${H()}`) })]; }
  function fecha() { for (const s of ss) { s.close(); s.closeAllConnections?.(); } ss = []; }
  const publico = (j) => Object.values(j?.AllowFunnel || {}).some(Boolean), serve = async () => { try { return JSON.parse((await roda(exe(), ['serve', 'status', '--json'])).t || '{}'); } catch { return {}; } }, servindo = (j) => { const t = JSON.stringify(j); return t.includes('127.0.0.1:' + E1) && t.includes('127.0.0.1:' + E2); };
  async function liga() {
    const x = exe(); if (!x) return { ok: false, passo: 'instalar', texto: 'O Tailscale ainda não está neste computador.' }; if (ocupado) throw Error('Já estou ligando.'); ocupado = true;
    try {
      let st; try { st = JSON.parse((await roda(x, ['status', '--json'])).t); } catch { return { ok: false, passo: 'entrar', texto: 'O Tailscale está instalado, mas não respondeu. Abra o Tailscale e entre na sua conta.' }; }
      const host = String(st.Self?.DNSName || '').replace(/\.$/, '').toLowerCase(), dono = st.User?.[st.Self?.UserID]?.LoginName || ''; if (st.BackendState !== 'Running' || !nomeOk(host) || !dono) return { ok: false, passo: 'entrar', texto: 'Abra o Tailscale neste computador e entre na sua conta.' };
      let j = await serve(); if (publico(j)) return { ok: false, passo: 'publico', texto: 'O Tailscale deste computador está com acesso público ligado (Funnel). Desligue isso antes.' };
      if (!servindo(j)) for (const [p, d] of [[443, E1], [8443, E2]]) { const r = await roda(x, ['serve', '--bg', '--https=' + p, 'http://127.0.0.1:' + d]), u = /https:\/\/login\.tailscale\.com\/\S+/.exec(r.t)?.[0]; if (u) return { ok: false, passo: 'permitir', u, texto: 'Falta permitir o endereço seguro na sua conta do Tailscale.' }; if (r.cod !== 0) { if (process.platform === 'win32') await roda('powershell.exe', ['-NoProfile', '-Command', `Start-Process -Verb RunAs -Wait -WindowStyle Hidden cmd.exe -ArgumentList '/c ""${x}" serve --bg --https=443 http://127.0.0.1:${E1} & "${x}" serve --bg --https=8443 http://127.0.0.1:${E2}"'`], 90000); break; } }
      j = await serve(); if (publico(j)) return { ok: false, passo: 'publico', texto: 'O Tailscale abriu acesso público. Não liguei a entrada.' }; if (!servindo(j)) return { ok: false, passo: 'permissao', texto: 'O Windows não deixou o Tailscale abrir a entrada. Toque de novo e responda Sim na janela do Windows.' };
      poe({ entrada: { ligado: true, host, dono, desde: new Date().toISOString() } }); abre(); return { ok: true, texto: 'Pronto. O Vertex já abre nos seus outros aparelhos.' };
    } finally { ocupado = false; }
  }
  async function desliga() { fecha(); poe({ entrada: { ...cfg().entrada, ligado: false } }); const x = exe(); if (x) for (const p of [443, 8443]) await roda(x, ['serve', '--https=' + p, 'off']); return { ok: true, texto: 'Entrada fechada. O Vertex só abre neste computador.' }; }
  async function envia(titulo, corpo, i) { const c = cfg(), e = c.entrada; const r = await busca(NTFY, { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(12000), body: JSON.stringify({ topic: c.celular.topico, title: titulo, message: corpo, priority: 3, ...(e?.ligado && nomeOk(e.host) ? { click: `https://${e.host}/?c=${i ?? 0}` } : {}) }) }); if (!r.ok) throw Error(r.status === 429 ? 'O serviço de avisos pediu para esperar um pouco.' : 'O serviço de avisos não aceitou.'); }
  async function acao(p) {
    const c = cfg(), cel = c.celular || {};
    switch (p.tipo) {
      case 'fora-celular': { if (!p.liga) { poe({ celular: { ...cel, ligado: false } }); return { ok: true, texto: 'Avisos no celular desligados.' }; } const env = {}; for (const x of novidades(painel(), {}, Date.now() + 1e9)) env[x.i] = x.quando; poe({ celular: { modo: 'discreto', ...cel, ligado: true, topico: cel.topico || 'vertex-' + randomBytes(18).toString('base64url').replace(/[-_]/g, 'x') }, enviado: { ...c.enviado, ...env } }); return { ok: true, texto: 'Ligado. Falta ler o código com o celular.' }; }
      case 'fora-modo': if (!['discreto', 'titulo'].includes(p.modo)) throw Error('Escolha inválida.'); poe({ celular: { ...cel, modo: p.modo } }); return { ok: true };
      case 'fora-novo': poe({ celular: { ...cel, topico: 'vertex-' + randomBytes(18).toString('base64url').replace(/[-_]/g, 'x') } }); return { ok: true, texto: 'Código novo. O antigo parou de receber.' };
      case 'fora-testa': if (!cel.ligado) throw Error('Ligue os avisos primeiro.'); await envia('Vertex', 'Funcionou. É por aqui que eu aviso você.', 0); return { ok: true, texto: 'Enviei. Deve chegar em alguns segundos.' };
      case 'fora-entrada': return p.liga ? liga() : desliga();
      case 'fora-baixar': { const u = { tailscale: 'https://tailscale.com/download', permitir: /^https:\/\/login\.tailscale\.com\/[\w/?=&.-]+$/.test(p.u || '') ? p.u : '' }[p.oque]; if (!u) throw Error('Endereço desconhecido.'); if (process.platform !== 'win32') return { ok: true, teste: true }; spawn('rundll32.exe', ['url.dll,FileProtocolHandler', u], { detached: true, stdio: 'ignore' }).unref(); return { ok: true }; }
      default: throw Error('Ação desconhecida.');
    }
  }
  /** Só avisa se ele não está no Vertex, fora da madrugada, e uma vez por mensagem. */
  async function olha(agora = new Date()) {
    const c = cfg(); if (!c.celular?.ligado || calado(agora) || +agora < espera) return 0; if (+agora - presenca().vertex < 45000) return 0;
    const env = { ...c.enviado }, l = novidades(painel(), env, +agora); if (!l.length) return 0; const vivos = l.filter((x) => !x.velho); for (const x of l) env[x.i] = x.quando;
    try { if (vivos.length > 3) await envia('Vertex', `${vivos.length} pessoas da equipe esperam você.`, 0); else for (const x of vivos) await envia(x.nome, texto(x, c.celular.modo), x.i); poe({ enviado: env }); falhas = 0; } catch (e) { falhas++; espera = +agora + Math.min(60, 2 ** falhas) * MIN; console.warn('Celular:', e.message); return 0; } return vivos.length;
  }
  return { abre, fecha, acao, olha, estado: () => { const c = cfg(); return { celular: { ligado: !!c.celular?.ligado, modo: c.celular?.modo || 'discreto' }, entrada: { ligado: !!c.entrada?.ligado, host: c.entrada?.ligado ? c.entrada.host : '' } }; }, segredo: () => ({ topico: cfg().celular?.ligado ? cfg().celular.topico : '', instalado: !!exe() }) };
}
