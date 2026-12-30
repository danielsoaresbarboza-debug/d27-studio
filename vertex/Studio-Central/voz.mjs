// Transcrição neste PC, com o motor que o OpenWhispr já instalou (whisper.cpp). O áudio não sai do computador e não fica guardado.
import { spawn } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir, availableParallelism } from 'node:os';
import { join, dirname } from 'node:path';
const nucleos = availableParallelism?.() || 4;
/** Palavras com o tempo de cada uma, a partir da resposta detalhada do whisper. Ele devolve pedaços de palavra; o espaço na frente marca o começo de outra. */
export function palavras(j) {
  const out = []; for (const s of j?.segments || []) {
    const limpo = String(s.text || '').replace(/\[[^\]]*\]|\([^)]*\)|♪+/g, ' ').replace(/\s+/g, ' ').trim(); if (!limpo) continue; if (!Number.isFinite(Number(s.start ?? NaN)) || !Number.isFinite(Number(s.end ?? NaN))) throw Error('O transcritor não devolveu o tempo da fala.'); const certo = limpo.split(' '), l = []; for (const w of s.words || []) { const t = String(w.word ?? ''); if (!t.trim()) continue; const b = Number(w.end), a = Number(w.start); if (/^\s/.test(t) || !l.length) l.push({ t: t.trim(), a, b }); else { const u = l.at(-1); u.t += t; if (/[\p{L}\p{N}]/u.test(t)) u.b = Math.max(u.b, b); } }
    // acento partido entre dois pedaços vem quebrado: o texto do trecho está sempre certo
    if (l.length === certo.length && l.every((x) => Number.isFinite(x.a) && Number.isFinite(x.b))) { out.push(...l.map((x, i) => ({ ...x, t: certo[i] }))); continue; }
    const n = certo.reduce((x, y) => x + y.length + 1, 0), a = Number(s.start) || 0, d = Math.max(0.1, (Number(s.end) || a) - a); let t = a; for (const c of certo) { const v = d * (c.length + 1) / n; out.push({ t: c, a: t, b: t + v }); t += v; }
  } return out;
}
export function criarVoz(porta) {
  let c = null, pronto = null, sono = 0; const pastaM = process.env.D27_VOZ_MODELOS || join(homedir(), '.cache/openwhispr/whisper-models');
  // Ordem: placa NVIDIA, placa em geral, processador. O OpenWhispr baixa os dois primeiros em AppData/Roaming/open-whispr/bin.
  const falhou = new Set(), lista = (d) => { try { return readdirSync(d).filter((x) => /^whisper-server.*\.exe$/i.test(x)).map((x) => join(d, x)); } catch { return []; } };
  const bins = () => { if (process.env.D27_VOZ_BIN) return [JSON.parse(process.env.D27_VOZ_BIN)]; const A = process.env.APPDATA || '', ds = [...['whisper-cuda', 'whisper-vulkan', ''].flatMap((x) => ['open-whispr', 'OpenWhispr'].map((n) => join(A, n, 'bin', x))), ...[process.env.ProgramFiles, process.env.LOCALAPPDATA && join(process.env.LOCALAPPDATA, 'Programs')].filter(Boolean).flatMap((b) => ['OpenWhispr', 'open-whispr'].map((n) => join(b, n, 'resources/bin')))], peso = (f) => (/cuda/i.test(f) ? 0 : /vulkan/i.test(f) ? 1 : 2); return [...new Set(ds.flatMap(lista))].filter((f) => !falhou.has(f)).sort((a, z) => peso(a) - peso(z)).map((f) => [f]); };
  const bin = () => bins()[0] || null, tipo = (b) => (!b ? '' : /cuda|vulkan/i.test(b[0]) ? 'placa de vídeo' : 'processador');
  let motor = '', ultimo = null, outra = 0;
  /** O OpenWhispr deixa o próprio motor ligado nas portas 8178 a 8199. Se estiver, usa o mesmo: já está aquecido e não gasta memória de novo. */
  async function emprestado() { if (process.env.D27_VOZ_BIN && !process.env.D27_VOZ_PORTAS) return 0; const ps = process.env.D27_VOZ_PORTAS ? process.env.D27_VOZ_PORTAS.split(',').map(Number) : Array.from({ length: 22 }, (_, k) => 8178 + k), v = async (p) => { try { const r = await fetch(`http://127.0.0.1:${p}/`, { signal: AbortSignal.timeout(500) }); return /whisper/i.test((await r.text()).slice(0, 4000)) ? p : 0; } catch { return 0; } }; if (outra && await v(outra)) return outra; return (outra = (await Promise.all(ps.map(v))).find(Boolean) || 0); }
  const modelo = () => { try { const l = readdirSync(pastaM).filter((x) => /^ggml-.*\.bin$/.test(x) && !/\.en\.|silero|vad/.test(x) && statSync(join(pastaM, x)).size > 3e7), o = ['turbo', 'small', 'base', 'medium', 'large', 'tiny']; return l.sort((a, b) => o.findIndex((k) => a.includes(k)) - o.findIndex((k) => b.includes(k)))[0] || ''; } catch { return ''; } };
  const estado = () => { const b = bin(), m = modelo(); return { ok: !!(b && m) || !!outra, motor: motor || tipo(b), ultimo, modelo: m.replace(/^ggml-|\.bin$/g, ''), nota: b && m ? '' : !b ? 'Não achei o transcritor do OpenWhispr.' : 'O OpenWhispr não tem modelo local baixado.' }; };
  const dorme = () => { clearTimeout(sono); sono = setTimeout(() => fechar(), 4 * 36e5); sono.unref?.(); };
  function liga() { if (pronto) return pronto; const b = bin(), m = modelo(); if (!b || !m) return Promise.reject(Error(estado().nota)); return (pronto = (async () => { c = spawn(b[0], [...b.slice(1), '--model', join(pastaM, m), '--host', '127.0.0.1', '--port', String(porta), '--language', 'pt', ...(tipo(b) === 'processador' && nucleos > 5 ? ['--threads', String(Math.min(12, Math.floor(nucleos * 0.75)))] : [])], { cwd: dirname(b[0]), windowsHide: true, stdio: 'ignore', env: { ...process.env, GGML_NO_BACKTRACE: '1', PATH: dirname(b[0]) + (process.platform === 'win32' ? ';' : ':') + (process.env.PATH || '') } }); const eu = c; let caiu = false; c.on('error', () => { caiu = true; }); c.on('close', () => { caiu = true; if (c === eu) { c = null; pronto = null; } }); for (let i = 0; i < 120 && !caiu; i++) { await new Promise((r) => setTimeout(r, 250)); try { await fetch(`http://127.0.0.1:${porta}/`, { signal: AbortSignal.timeout(800) }); return; } catch { /* carregando o modelo */ } } if (tipo(b) === 'placa de vídeo' && bins().length > 1) { falhou.add(b[0]); if (c === eu) { eu.kill(); c = null; } pronto = null; return liga(); } throw Error('O transcritor local não abriu.'); })().catch((e) => { fechar(); throw e; })); }
  const manda = async (p, wav, antes = '', tempos = false) => { const f = new FormData(); f.append('file', new Blob([wav], { type: 'audio/wav' }), 'fala.wav'); f.append('response_format', tempos ? 'verbose_json' : 'json'); f.append('language', 'pt'); f.append('temperature', '0.0'); if (antes) f.append('prompt', antes); const r = await fetch(`http://127.0.0.1:${p}/inference`, { method: 'POST', body: f, signal: AbortSignal.timeout(180000) }); if (!r.ok) throw Error('O transcritor recusou o áudio.'); const j = await r.json(); return tempos ? palavras(j) : String(j.text || ''); };
  async function texto(wav, antes = '') {
    const t0 = Date.now(); let t = null, p = await emprestado(); if (p) try { t = await manda(p, wav, antes); motor = 'OpenWhispr ligado'; } catch { outra = 0; }
    if (t == null) { await liga(); dorme(); motor = tipo(bin()); t = await manda(porta, wav, antes); } ultimo = { audio: +((wav.length - 44) / 32000).toFixed(1), levou: +((Date.now() - t0) / 1000).toFixed(1), motor };
    return t.replace(/\[[^\]]*\]|\((?:música|risos|silêncio)[^)]*\)/gi, '').replace(/\s+/g, ' ').trim();
  }
  /** O mesmo motor, com o tempo de cada palavra. É a legenda do Reactex. */
  async function tempos(wav) { let p = await emprestado(); if (p) try { return await manda(p, wav, '', true); } catch { outra = 0; } await liga(); dorme(); motor = tipo(bin()); return manda(porta, wav, '', true); }
  /** Chamado quando o microfone abre: enquanto Daniel fala, o motor já carrega. */
  async function aquece() { if (await emprestado()) { motor = 'OpenWhispr ligado'; return motor; } await liga(); dorme(); return (motor = tipo(bin())); }
  function fechar() { clearTimeout(sono); c?.kill(); c = null; pronto = null; }
  return { estado, liga, texto, tempos, fechar, aquece };
}
