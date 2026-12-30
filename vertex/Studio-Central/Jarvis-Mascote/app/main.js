'use strict';
/** Jarvis na área de trabalho. Janela sem moldura, por cima de tudo, ligada à Central deste PC. */
const { app, BrowserWindow, ipcMain, Menu, Tray, screen, globalShortcut, session, nativeImage, Notification } = require('electron');
const { join } = require('node:path'), { readFileSync, writeFileSync, existsSync, appendFileSync } = require('node:fs'), { spawn } = require('node:child_process');
const C = require('./lib/central'), T = require('./lib/texto'), { criarVoz } = require('./lib/voz');
const RAIZ = process.env.JARVIS_RAIZ || (/[\\/]resources[\\/]app$/.test(__dirname) ? join(__dirname, '..', '..', '..') : join(__dirname, '..')), W = process.platform === 'win32', TAM = { pequena: 112, media: 150, grande: 210 };
app.setName('Jarvis'); if (W) app.setAppUserModelId(process.execPath); if (process.env.JARVIS_DADOS) app.setPath('userData', process.env.JARVIS_DADOS); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) app.quit(); else app.whenReady().then(comeca);
let orbe, papo, balao, chats, tray, cfg = {}, st = 'calmo', vivo = false, ocupado = false, ligada = null, chat = [], parcial = '', decisoes = 0, equipe = false, cor = null, falas = 0, falando = false, tmB = 0, arr = 0, sumido = false, gravando = false, corrente = null, junta = '', tempo = null;
const F = () => join(app.getPath('userData'), 'jarvis.json'), guarda = (x) => { Object.assign(cfg, x); try { writeFileSync(F(), JSON.stringify(cfg, null, 1)); } catch { /* disco cheio */ } };
const local = (() => { try { return JSON.parse(readFileSync(join(RAIZ, 'local.json'), 'utf8')); } catch { return {}; } })();
const V = criarVoz({ exe: process.env.JARVIS_PIPER || join(RAIZ, 'voz', 'piper', W ? 'piper.exe' : 'piper'), modelo: process.env.JARVIS_MODELO || join(RAIZ, 'voz', 'pt_BR-faber-medium.onnx'), pasta: join(process.env.JARVIS_DADOS || app.getPath('userData'), 'fala') });
const para = (w, k, x) => { if (w && !w.isDestroyed()) w.webContents.send(k, x); };
const conta = () => { const x = { st, vivo, ligada, decisoes, equipe, cor: cor || cfg.cor, ocupado, segue: !!corrente && !corrente.soou, lendo, mudo: !!cfg.mudo, natural: V.tem() }; para(orbe, 'estado', x); para(papo, 'estado', x); }, muda = (s) => { if (st !== s) { st = s; conta(); } };
const mostra = () => para(papo, 'dados', { chat: corrente?.eco ? [...chat, { de: 'daniel', texto: corrente.eco, quando: 'agora' }] : chat, parcial });

function janela(o, arq) {
  const w = new BrowserWindow({ frame: false, transparent: true, backgroundColor: '#00000000', resizable: false, maximizable: false, minimizable: false, fullscreenable: false, skipTaskbar: true, hasShadow: false, alwaysOnTop: true, show: false, ...o, webPreferences: { preload: join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false } });
  w.setAlwaysOnTop(true, 'screen-saver'); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', (e) => e.preventDefault()); if (arq) w.loadFile(join(__dirname, 'ui', arq)); return w;
}
const lado = () => TAM[cfg.tamanho] || TAM.media;
/** Mantém a esfera dentro de um monitor que existe agora. */
function cabe(x, y, n = lado()) { const a = screen.getDisplayNearestPoint({ x: Math.round(x + n / 2), y: Math.round(y + n / 2) }).workArea, f = Math.round(n * 0.2); return { x: Math.round(Math.min(a.x + a.width - n + f, Math.max(a.x - f, x))), y: Math.round(Math.min(a.y + a.height - n + f, Math.max(a.y - f, y))), width: n, height: n }; }
function perto(w, h) { const b = orbe.getBounds(), a = screen.getDisplayMatching(b).workArea, dir = b.x + b.width / 2 > a.x + a.width / 2, x = dir ? b.x - w + 6 : b.x + b.width - 6, y = b.y + b.height / 2 > a.y + a.height / 2 ? b.y + b.height - h - 14 : b.y + 14; return { x: Math.round(Math.max(a.x + 6, Math.min(a.x + a.width - w - 6, x))), y: Math.round(Math.max(a.y + 6, Math.min(a.y + a.height - h - 6, y))), width: w, height: h }; }
/* ---------- conversas da equipe e avisos: a página é do Vertex, a janela é daqui ---------- */
const CENTRAL_URL = process.env.JARVIS_CENTRAL || 'http://127.0.0.1:42736'; let chatsOk = false, tmC = 0; const avisos_ = new Set();
/** Ao lado da esfera, do lado que tem espaço. O vazio da janela deixa o clique passar para o programa de baixo. */
function lugar() { const b = orbe.getBounds(), a = screen.getDisplayMatching(b).workArea, dir = b.x + b.width / 2 > a.x + a.width / 2, w = Math.min(1140, dir ? b.x - a.x : a.x + a.width - b.x - b.width), h = Math.min(720, a.height), pe = Math.min(a.y + a.height, Math.max(a.y + h, b.y + b.height)); return { dir, caixa: { x: Math.round(dir ? b.x - w : b.x + b.width), y: Math.round(pe - h), width: Math.max(420, Math.round(w)), height: Math.round(h) } }; }
function poeChats() { if (!chats || chats.isDestroyed()) return; const l = lugar(); chats.setBounds(l.caixa); if (chatsOk) para(chats, 'flutua', { lado: l.dir ? 'dir' : 'esq' }); }
function carregaChats() { clearTimeout(tmC); chats.loadURL(CENTRAL_URL + '/flutua.html?lado=' + (lugar().dir ? 'dir' : 'esq')).catch(() => {}); }
function criaChats() {
  chats = janela({ ...lugar().caixa }, ''); chats.setIgnoreMouseEvents(true, { forward: true });
  const caiu = () => { chatsOk = false; chats.hide(); chats.setIgnoreMouseEvents(true, { forward: true }); clearTimeout(tmC); tmC = setTimeout(carregaChats, 6000); };
  chats.webContents.on('did-fail-load', (_e, _c, _d, _u, principal) => { if (principal) caiu(); }); chats.webContents.on('render-process-gone', caiu);
  chats.webContents.on('did-finish-load', async () => { let ok = false; try { ok = await chats.webContents.executeJavaScript('!!window.D27Flutua'); } catch { /* página de erro */ } if (!ok) return caiu(); chatsOk = true; if (!sumido && cfg.chats !== false) chats.showInactive(); });
  chats.on('close', (e) => { if (!app.saindo) { e.preventDefault(); chats.hide(); } }); carregaChats();
}
function chama(x) { if (!chatsOk) return diga('O Vertex ainda não respondeu. Tente de novo em instantes.', 6000); if (cfg.chats === false) guarda({ chats: true }); if (sumido) some(false); chats.show(); chats.focus(); para(chats, 'flutua', x); }
const NAJANELA = "Add-Type -Name J -Namespace V -MemberDefinition '[DllImport(\"user32.dll\",CharSet=CharSet.Unicode)] public static extern IntPtr FindWindow(string a,string b); [DllImport(\"user32.dll\")] public static extern bool ShowWindowAsync(IntPtr h,int n); [DllImport(\"user32.dll\")] public static extern bool IsIconic(IntPtr h); [DllImport(\"user32.dll\")] public static extern bool SetForegroundWindow(IntPtr h);'; $h=[V.J]::FindWindow([NullString]::Value,'Vertex'); if($h -eq [IntPtr]::Zero){exit 1}; if([V.J]::IsIconic($h)){[void][V.J]::ShowWindowAsync($h,9)}; [void][V.J]::SetForegroundWindow($h); exit 0";
/** Leva para a conversa dentro do Vertex. Se ele já está aberto, usa a mesma janela. */
async function noVertex(id) {
  if (!Number.isInteger(id) || id < 0 || id > 199) return; const abreNova = () => { if (!W || !local.central) return diga('Não achei a pasta do Vertex.', 6000, 'erro'); spawn('node', ['--no-warnings', join(local.central, 'windows.mjs'), 'abrir', String(id)], { cwd: local.central, windowsHide: true, detached: true, stdio: 'ignore' }).on('error', central).unref(); };
  const p = await fetch(CENTRAL_URL + '/presenca').then((r) => r.json()).catch(() => null); if (!p || p.aberto > 70000 || !W) return abreNova();
  await fetch(CENTRAL_URL + '/acao', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: CENTRAL_URL }, body: JSON.stringify({ tipo: 'mostra', id }) }).catch(() => {});
  spawn('powershell.exe', ['-NoProfile', '-Command', NAJANELA], { windowsHide: true, stdio: 'ignore' }).on('exit', (c) => { if (c) abreNova(); }).on('error', abreNova);
}
/** O aviso na tela ficou sem resposta: deixa um também na central de avisos do Windows. */
function avisaWindows(x) { if (cfg.windows === false || !Notification.isSupported() || !Number.isInteger(x?.i)) return; const n = new Notification({ title: String(x.titulo || 'Vertex').slice(0, 80), body: String(x.texto || '').slice(0, 200), icon: join(__dirname, 'ui', 'jarvis.png') }); avisos_.add(n); n.on('click', () => { avisos_.delete(n); chama({ abre: x.i }); }); n.on('close', () => avisos_.delete(n)); n.show(); }

const aberto = () => papo.isVisible();
function abrePapo(foco = true) { someBalao(); papo.setBounds(perto(390, 520)); if (!cfg.mudo) V.liga(); prepara('so', false); mostra(); conta(); foco ? papo.show() : papo.showInactive(); if (foco) { papo.focus(); para(papo, 'foco'); } }
const someBalao = () => { clearTimeout(tmB); if (balao?.isVisible()) balao.hide(); };
function diga(texto, ms = 7000, tom = '') { if (aberto() || sumido || !texto) return; para(balao, 'balao', { cor: cor || cfg.cor, texto: String(texto).slice(0, 260), tom, lado: orbe.getBounds().x > screen.getDisplayMatching(orbe.getBounds()).workArea.x + screen.getDisplayMatching(orbe.getBounds()).workArea.width / 2 ? 'dir' : 'esq' }); balao.setBounds(perto(320, 150)); balao.showInactive(); clearTimeout(tmB); tmB = setTimeout(someBalao, ms); }

/* ---------- voz de saída ---------- */
let cadeia = Promise.resolve(), pend = 0;
function fala(frase, sempre) { const eu = falas, t = T.limpa(frase); if (!t || (cfg.mudo && !sempre)) return; pend++; falando = true; const g = V.gera(t).catch(() => null); cadeia = cadeia.then(async () => { const b = await g; pend--; if (eu !== falas) return; muda('diz'); para(orbe, 'audio', { eu, som: b, texto: t }); }); }
/** Lê uma mensagem inteira, no botão dela. Prepara só o próximo trecho, para parar na hora. */
let lendo = '', soaram = 0;
async function le({ id, texto }) {
  if (lendo === id) { cala(); lendo = ''; if (!ocupado) escuta(); return conta(); } if (ocupado) return diga('Ainda estou respondendo.', 3000); cala(); const eu = falas; lendo = id; soaram = 0; let n = 0; conta(); V.liga();
  for (const f of T.frases(String(texto || '').slice(0, 20000), 0, true).l) { while (eu === falas && n - soaram > 1) await dorme(80); if (eu !== falas) break; if (T.limpa(f)) { n++; fala(f, true); } } if (eu === falas) fechaFala(); else if (lendo === id) lendo = ''; conta();
}
const fechaFala = () => { const eu = falas; cadeia = cadeia.then(() => { if (eu === falas) para(orbe, 'audio', { eu, fim: true }); }); };
function cala() { falas++; falando = false; lendo = ''; para(orbe, 'corta', falas); }
/** Ele falou por cima: para a voz e também a IA deste PC, se ainda escrevia. Se mal tinha começado a soar, era a mesma frase continuando. */
function corta() { const c = corrente; if (c && !c.forte) { if (!c.soou || Date.now() - c.soou < 900) junta = c.texto; c.para.abort(); } cala(); }
/** Era só um barulho: responde o que ele já tinha perguntado. */
async function retoma() { const t = junta; junta = ''; gravando = false; if (!t) return false; muda('pensa'); for (let i = 0; i < 100 && ocupado; i++) await dorme(30); pergunta(t, true).catch(() => {}); return true; }
/** Quanto demorou cada parte. Só números: o que foi dito não entra. */
function anotaTempo(x) { try { const d = local.central ? join(local.central, 'copias') : app.getPath('userData'); appendFileSync(join(d, 'jarvis-tempos.txt'), JSON.stringify(x) + '\n'); } catch { /* só registro */ } }
const escuta = () => { if (!vivo) return muda('calmo'); muda('ouve'); para(orbe, 'escuta', true); };

/* ---------- conversa ---------- */
const dorme = (ms) => new Promise((r) => setTimeout(r, ms)), depois = (q) => chat.filter((m) => m.quando > q);
async function pergunta(texto, voz) {
  if (ocupado) throw Error('Ainda estou respondendo.'); ocupado = true; cala(); parcial = ''; const eu = falas, meu = corrente = { para: new AbortController(), texto, eco: texto, soou: false, eu }; if (tempo && !tempo.texto) tempo.texto = Date.now(); if (!voz) tempo = null; muda('pensa'); mostra(); conta(); if (voz) diga('Você: ' + texto, 6000, 'voce');
  try {
    const antes = new Date(Date.now() - 1).toISOString(); let lido = 0, visto = '', dito = 0, cortou = false, r = null; const t0 = Date.now(); let ult = 0, quieto = 0;
    const solta = (t, fim) => { if (cfg.mudo || eu !== falas) return; if (!lido) { const c = T.comeco(t, fim); if (c) { lido = c; dito += c; if (tempo && !tempo.ia) tempo.ia = Date.now(); fala(t.slice(0, c)); } else if (!fim) return; } const x = T.frases(t, lido, fim); lido = x.ate; for (const f of x.l) { if (cortou) return; if (dito > 650) { cortou = true; return fala('O resto está na tela.'); } dito += f.length; fala(f); } };
    let todo = ''; const f = await C.fala(texto, (x) => { if (x.tipo === 'pedaco') { todo += x.texto; parcial = todo; mostra(); solta(todo, false); } else if (x.tipo === 'aviso') { meu.eco = ''; meu.forte = true; if (tempo) tempo.rota = x.ia; if (!cfg.mudo) fala(x.texto); else diga(x.texto, 4000); } }, meu.para.signal);
    if (f?.tipo === 'fim') { const t = todo || f.texto; solta(t, true); if (tempo) tempo.rota = 'pc'; if (f.guardou !== false) await puxa().catch(() => {}); meu.eco = ''; parcial = ''; mostra(); if (!aberto()) diga(t, voz ? 12000 : 9000); return; }
    if (!f) await C.conversa(texto); meu.eco = ''; if (tempo) tempo.rota ||= 'vertex'; await puxa(); mostra();
    while (Date.now() - t0 < 300000) {
      const y = await C.vivo().catch(() => null); if (y?.texto && y.texto !== visto) { if (visto && !y.texto.startsWith(visto.slice(0, Math.min(visto.length, 40)))) { if (lido && eu === falas) lido = y.texto.length; else lido = 0; } visto = y.texto; parcial = y.texto; mostra(); solta(y.texto, false); }
      if (!y || Date.now() - ult > 900) { ult = Date.now(); const p = await puxa().catch(() => null), n = depois(antes).filter((m) => m.de !== 'daniel'); if (p && !p.pensando) { if (n.length) { r = n.at(-1); break; } if ((quieto ||= Date.now()) && Date.now() - quieto > 5000) break; } }
      await dorme(260);
    }
    parcial = ''; mostra(); if (!r) { if (Date.now() - t0 >= 300000) throw Error('A resposta demorou demais.'); return; }
    if (r.de === 'aviso') throw Error(r.texto);
    { if (!visto || !lido) { lido = 0; solta(r.texto, true); } else if (r.texto.slice(0, lido).trim() === visto.slice(0, lido).trim()) solta(r.texto, true); if (r.acoes?.length) fala('Deixei a proposta na tela para você confirmar.'); }
    if (!aberto()) diga(r.texto, voz ? 12000 : 9000);
  } catch (e) { if (meu.para.signal.aborted) { await puxa().catch(() => {}); return; } diga(e.message, 9000, 'erro'); if (eu === falas) fala('Tive um problema. ' + e.message.slice(0, 140)); }
  finally { if (corrente === meu && !falando) corrente = null; meu.eco = ''; ocupado = false; parcial = ''; guarda({ visto: chat.at(-1)?.quando || cfg.visto }); mostra(); conta(); if (eu !== falas) { if (!gravando) escuta(); } else if (falando) fechaFala(); else escuta(); }
}
async function puxa() {
  try { const { painel, mudou } = await C.estado(); if (ligada !== true) { ligada = true; conta(); } if (!painel) return null; if (mudou) { chat = (painel.chat || []).map(({ de, ia, texto, quando, acoes }) => ({ de, ia, texto, quando, acoes: acoes?.length || 0 })); const d = painel.decisoes?.length || 0, eq = !!(painel.fazendo?.length || painel.falando?.length), cr = painel.jarvisCor || null; if (d !== decisoes || eq !== equipe || JSON.stringify(cr) !== JSON.stringify(cor)) { decisoes = d; equipe = eq; if (JSON.stringify(cr) !== JSON.stringify(cor)) { cor = cr; guarda({ cor: cr || undefined }); } conta(); } mostra(); avisos(); } return painel; }
  catch (e) { C.esquece(); if (ligada !== false) { ligada = false; conta(); } throw e; }
}
/** Recado que o Jarvis deixou sozinho, como o da ronda. */
function avisos() { const u = chat.at(-1)?.quando || ''; if (cfg.visto == null) return guarda({ visto: u }); if (ocupado) return; const n = chat.filter((m) => m.quando > cfg.visto && m.de === 'caio'); if (u > cfg.visto) guarda({ visto: u }); if (n.length && !aberto()) { if (!chatsOk || cfg.chats === false) diga(n.at(-1).texto, 12000); if (vivo && st === 'ouve') { fala(n.at(-1).texto.slice(0, 400)); fechaFala(); } } }
function alterna(v = !vivo) {
  if (v === vivo) return; vivo = v; if (!v) { cala(); para(orbe, 'escuta', false); someBalao(); st = ocupado ? 'pensa' : 'calmo'; return conta(); }
  if (sumido) some(false); V.liga(); conta(); prepara('tudo', true); if (!ocupado) { diga('Pode falar.', 3500); escuta(); }
}
/** Acorda a IA deste PC. Se ela estava fora da placa, avisa: a primeira resposta espera. */
let preparando = false; async function prepara(como, avisa) { const r = await C.aquece(como); if (r.pronta !== false || preparando) return; preparando = true; if (avisa) diga('Estou acordando. A primeira resposta pode levar meio minuto.', 9000); for (let i = 0; i < 60 && !app.saindo; i++) { await dorme(3000); if ((await C.aquece('so')).pronta) break; } preparando = false; if (vivo && !ocupado) diga('Pronto. Pode falar.', 3500); }
/** Ele abriu o modo voz em uma conversa do Vertex: um microfone por vez. */
function passou() { if (!vivo) return; alterna(false); diga('A conversa por voz passou para o Vertex.', 4000); }
const some = (v = !sumido) => { sumido = v; if (v) { alterna(false); orbe.hide(); papo.hide(); chats?.hide(); someBalao(); } else { orbe.showInactive(); if (chatsOk && cfg.chats !== false) chats.showInactive(); } };
/** Abre a Central e liga o que estiver parado. */
function central() { const f = local.central && join(local.central, 'Iniciar-Central.cmd'); if (!W || !f || !existsSync(f)) return diga('Não achei a pasta do Vertex.', 6000, 'erro'); spawn('cmd.exe', ['/d', '/c', f], { cwd: local.central, windowsHide: true, detached: true, stdio: 'ignore' }).unref(); }
/** Liga e desliga o som das respostas. Desligar cala na hora. */
function som(v = !!cfg.mudo) { guarda({ mudo: !v }); if (cfg.mudo) { const f = falando; cala(); if (f && !ocupado) escuta(); } else V.liga(); conta(); }
const inicio = (v) => app.setLoginItemSettings({ openAtLogin: v, path: process.execPath });

const CORES = [['Ouro', 43, 1], ['Âmbar', 28, 1], ['Vermelho', 2, 0.95], ['Rosa', 330, 0.9], ['Roxo', 272, 0.9], ['Azul', 208, 1], ['Ciano', 186, 1], ['Verde', 150, 0.85], ['Prata', 43, 0]];
/** A cor é guardada no Vertex, para valer nos dois. Sem ele aberto, vale só aqui até ele voltar. */
function pinta(x) { cor = x; guarda({ cor: x }); conta(); C.cor(x).catch(() => diga('O Vertex está fechado. A cor vale aqui, mas pode voltar quando ele abrir.', 6000)); }
const menu = () => Menu.buildFromTemplate([
  { label: vivo ? 'Encerrar conversa por voz' : 'Conversar por voz', accelerator: 'Ctrl+Alt+V', click: () => alterna() }, { label: 'Abrir a conversa escrita', accelerator: 'Ctrl+Alt+K', click: () => abrePapo() }, { label: 'Conversar com a equipe', accelerator: 'Ctrl+Alt+E', click: () => chama({ lista: true }) }, { label: 'Abrir o Vertex', click: central }, { type: 'separator' },
  { label: 'Avisos e conversas na tela', type: 'checkbox', checked: cfg.chats !== false, click: (m) => { guarda({ chats: m.checked }); if (!chatsOk) return; m.checked ? chats.showInactive() : chats.hide(); } },
  { label: 'Avisar também pelo Windows', type: 'checkbox', checked: cfg.windows !== false, click: (m) => guarda({ windows: m.checked }) },
  { label: 'Falar as respostas', type: 'checkbox', checked: !cfg.mudo, click: (m) => som(m.checked) },
  { label: 'Deixar a voz sempre pronta', type: 'checkbox', checked: cfg.pronta !== false, click: (m) => { guarda({ pronta: m.checked }); if (m.checked) C.aquece('leve'); } },
  { label: 'Posso interromper falando', type: 'checkbox', checked: cfg.corte !== false, click: (m) => { guarda({ corte: m.checked }); config(); } },
  { label: 'Cor', submenu: [...CORES.map(([n, h, s]) => ({ label: n, type: 'radio', checked: ((x) => x.h === h && x.s === s)(cor || cfg.cor || { h: 43, s: 1 }), click: () => pinta({ h, s }) })), { type: 'separator' }, { label: 'Outra cor: no Vertex, no menu do seu nome', enabled: false }] },
  { label: 'Tamanho', submenu: [['pequena', 'Pequena'], ['media', 'Média'], ['grande', 'Grande']].map(([k, n]) => ({ label: n, type: 'radio', checked: (cfg.tamanho || 'media') === k, click: () => { const b = orbe.getBounds(), n2 = TAM[k]; guarda({ tamanho: k }); const c = cabe(b.x + (b.width - n2) / 2, b.y + (b.height - n2) / 2); orbe.setBounds(c); guarda({ x: c.x, y: c.y }); poeChats(); } })) },
  { label: 'Iniciar com o Windows', type: 'checkbox', checked: cfg.inicio !== false, enabled: W, click: (m) => { guarda({ inicio: m.checked }); inicio(m.checked); } }, { type: 'separator' },
  { label: sumido ? 'Mostrar o Jarvis' : 'Esconder', accelerator: 'Ctrl+Alt+H', click: () => some() }, { label: 'Fechar', click: () => app.quit() },
]);
const config = () => para(orbe, 'config', { corte: cfg.corte !== false });

function comeca() {
  try { cfg = JSON.parse(readFileSync(F(), 'utf8')); } catch { cfg = {}; } Menu.setApplicationMenu(null);
  const meu = (u) => { u = String(u || ''); return u.startsWith('file:') || u === CENTRAL_URL || u.startsWith(CENTRAL_URL + '/'); }; session.defaultSession.setPermissionRequestHandler((w, p, ok, d) => ok(p === 'media' && meu(w.getURL()) && !(d.mediaTypes || []).includes('video'))); session.defaultSession.setPermissionCheckHandler((w, p, o) => p === 'media' && meu(o || w?.getURL()));
  const a = screen.getPrimaryDisplay().workArea, n = lado(), b = cabe(cfg.x ?? a.x + a.width - n - 24, cfg.y ?? a.y + a.height - n - 24);
  orbe = janela({ ...b, focusable: false }, 'esfera.html'); papo = janela({ width: 390, height: 520 }, 'papo.html'); balao = janela({ width: 320, height: 150, focusable: false }, 'balao.html'); balao.setIgnoreMouseEvents(true);
  criaChats(); orbe.once('ready-to-show', () => orbe.showInactive()); papo.on('close', (e) => { if (!app.saindo) { e.preventDefault(); papo.hide(); } }); orbe.on('closed', () => app.quit()); screen.on('display-removed', () => { const x = orbe.getBounds(); orbe.setBounds(cabe(x.x, x.y)); poeChats(); }); screen.on('display-metrics-changed', poeChats);
  try { tray = new Tray(nativeImage.createFromPath(join(__dirname, 'ui', W ? 'jarvis.ico' : 'jarvis.png'))); tray.setToolTip('Jarvis'); tray.on('click', () => (sumido ? some(false) : abrePapo())); tray.on('right-click', () => tray.popUpContextMenu(menu())); } catch { /* sem bandeja */ }
  const ruins = [['Control+Alt+V', () => alterna()], ['Control+Alt+K', () => (aberto() ? papo.hide() : abrePapo())], ['Control+Alt+E', () => chama({ lista: true })], ['Control+Alt+H', () => some()]].filter(([k, f]) => { try { return !globalShortcut.register(k, f); } catch { return true; } }).map(([k]) => k.replace('Control', 'Ctrl'));
  try { writeFileSync(join(app.getPath('userData'), 'atalhos.json'), JSON.stringify({ quando: new Date().toISOString(), ocupados: ruins })); } catch { /* só registro */ }
  const atento = () => { if (cfg.pronta !== false && ligada) C.aquece('leve'); }; setTimeout(atento, 15000); setInterval(atento, 120000);
  // ele olha para o cursor: só quando o mouse se mexe e está por perto
  let olhou = ''; setInterval(() => { if (sumido) return; const p = screen.getCursorScreenPoint(), k = p.x + '.' + p.y; if (k === olhou) return; olhou = k; const b = orbe.getBounds(), x = (p.x - b.x - b.width / 2) / 520, y = -(p.y - b.y - b.height / 2) / 520; para(orbe, 'olho', Math.hypot(x, y) > 1.6 ? [0, 0] : [x, y]); }, 90);
  if (W) inicio(cfg.inicio !== false);
  let nPronto = 0; const quem = (e) => BrowserWindow.fromWebContents(e.sender), on = (k, f) => ipcMain.on(k, (e, x) => { if ([orbe, papo, balao].includes(quem(e))) f(x, quem(e)); });
  on('pronto', (_x, w) => { conta(); if (w === orbe) config(); if (w === papo) mostra(); if (w === balao && !nPronto++) setTimeout(() => { if (!cfg.oi) { guarda({ oi: true }); diga('Oi, Daniel. Um clique abre a conversa. Segure em mim para falar por voz. Botão direito mostra o resto.', 14000); } else if (ruins.length) diga('Outro programa já usa o atalho ' + ruins.join(' e ') + '.', 7000); }, 1500); });
  on('arrasta', () => { const p = screen.getCursorScreenPoint(), o = orbe.getBounds(); clearInterval(arr); someBalao(); arr = setInterval(() => { const q = screen.getCursorScreenPoint(); orbe.setBounds({ x: Math.round(o.x + q.x - p.x), y: Math.round(o.y + q.y - p.y), width: o.width, height: o.height }); poeChats(); if (aberto()) papo.setBounds(perto(390, 520)); }, 16); });
  on('solta', () => { if (!arr) return; clearInterval(arr); arr = 0; const o = orbe.getBounds(), c = cabe(o.x, o.y); orbe.setBounds(c); guarda({ x: c.x, y: c.y }); poeChats(); if (aberto()) papo.setBounds(perto(390, 520)); });
  on('clique', () => { if (st === 'diz') { cala(); return ocupado ? muda('pensa') : escuta(); } if (vivo) return alterna(false); aberto() ? papo.hide() : abrePapo(); });
  const daRoda = (k, f) => ipcMain.on(k, (e, x) => { if (chats && e.sender === chats.webContents && e.senderFrame?.url.startsWith(CENTRAL_URL + '/')) f(x); }); daRoda('toca', (v) => chats.setIgnoreMouseEvents(!v, { forward: true })); daRoda('vertex', noVertex); daRoda('windows', avisaWindows);
  on('menu', () => menu().popup({ window: orbe })); on('vivo', (v) => alterna(typeof v === 'boolean' ? v : !vivo)); on('fecha', () => papo.hide()); on('central', central); on('erro', (t) => { alterna(false); diga(t, 11000, 'erro'); });
  on('fase', (f) => { if (f === 'nada') { if (junta) return retoma(); gravando = false; return ocupado ? muda('pensa') : escuta(); } if (vivo && ['ouve', 'fala', 'pensa'].includes(f) && !falando && !ocupado) muda(f); }); on('interrompe', () => { gravando = true; corta(); muda('fala'); }); on('mudo', () => som());
  on('le', (x) => { if (x && typeof x === 'object') le(x); }); on('som', (n) => { if (n !== falas) return; soaram++; if (corrente) { corrente.soou ||= Date.now(); conta(); } if (tempo && !tempo.som) { const t = tempo; t.som = Date.now(); const s = (a, b) => (a && b ? Math.round((b - a) / 10) / 100 : null); anotaTempo({ quando: new Date(t.fim).toISOString(), rota: t.rota || 'pc', ate_texto: s(t.fim, t.texto), ate_primeiro_trecho: s(t.fim, t.ia), ate_som: s(t.fim, t.som) }); } }); on('fala-fim', (eu) => { if (eu !== falas) return; falando = false; if (lendo) { lendo = ''; conta(); } if (ocupado) muda('pensa'); else { corrente = null; escuta(); } });
  on('manda', (t) => { const x = String(t || '').trim().slice(0, 4000); if (x) pergunta(x, vivo).catch((e) => diga(e.message, 6000, 'erro')); });
  /** Enquanto ele faz a pausa, o texto já vai sendo transcrito. Se ele continuar falando, a prévia é jogada fora. */
  ipcMain.handle('previa', async (e, wav) => { if (quem(e) !== orbe || !vivo) return {}; try { const t = await C.ouve(Buffer.from(wav)); if (t === null) { passou(); return {}; } return { t, terminou: T.terminou(t) }; } catch (x) { return { erro: x.message }; } });
  ipcMain.handle('ouve', async (e, { texto: feito, wav, fim }) => { if (quem(e) !== orbe || !vivo) return {}; muda('pensa'); tempo = { fim: fim || Date.now() }; try { let t = typeof feito === 'string' ? feito : await C.ouve(Buffer.from(wav)); if (t === null) { passou(); return {}; } if (!vivo) return {}; gravando = false; if (T.fantasma(t)) { if (junta) { retoma(); return {}; } if (!ocupado) escuta(); return {}; } if (T.tchau(t)) { junta = ''; diga('Até já.', 3000); alterna(false); return {}; } if (junta) { t = junta.replace(/[.…]+$/, '') + ' ' + t; junta = ''; } tempo.texto = Date.now(); for (let i = 0; i < 1200 && ocupado; i++) await dorme(50); if (ocupado) { diga('Ainda estou terminando a anterior.', 4000); return {}; } pergunta(t, true).catch(() => {}); return { t }; } catch (x) { diga(x.message, 9000, 'erro'); gravando = false; alterna(false); return {}; } });
  const gira = async () => { if (!ocupado) await puxa().catch(() => {}); setTimeout(gira, ligada ? 3500 : 6000); }; gira();
  app.on('second-instance', () => { some(false); abrePapo(); }); app.on('before-quit', () => { app.saindo = true; V.fecha(); globalShortcut.unregisterAll(); }); app.on('window-all-closed', () => app.quit());
  if (process.env.JARVIS_TESTE) global.JT = { alterna, pergunta, abrePapo, estado: () => ({ st, vivo, ocupado, falando, ligada, decisoes, chat: chat.length }), orbe, papo, balao, som, cfg: () => cfg, corrente: () => corrente, chats: () => chats, chatsOk: () => chatsOk, lugar, chama, noVertex, cala };
}
