'use strict';
/** Voz do Jarvis neste PC (Piper, voz "Faber" em português). O texto não sai do computador. */
const { spawn } = require('node:child_process'), { mkdirSync, readFileSync, rmSync, existsSync, readdirSync } = require('node:fs'), { join, dirname } = require('node:path'), readline = require('node:readline');
function criarVoz({ exe, modelo, pasta, ocioso = 60 * 60000 }) {
  let c = null, fila = [], sono = 0; mkdirSync(pasta, { recursive: true }); for (const f of readdirSync(pasta)) if (f.endsWith('.wav')) rmSync(join(pasta, f), { force: true });
  const tem = () => existsSync(exe) && existsSync(modelo), fecha = () => { clearTimeout(sono); const x = c; c = null; x?.kill(); };
  function liga() {
    if (c) return; const eu = c = spawn(exe, ['--model', modelo, '--output_dir', pasta, '--json-input', '--length_scale', '0.94', '--sentence_silence', '0.12', '--quiet'], { cwd: dirname(exe), windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    const cai = () => { if (c === eu) c = null; const l = fila; fila = []; l.forEach((p) => p.nao(Error('A voz parou.'))); }; eu.on('error', cai); eu.on('exit', () => { if (c === eu || !c) cai(); }); eu.stdin.on('error', () => {});
    // a primeira frase de um processo novo é a mais lenta: gasta uma curta, sem tocar
    fila.push({ sim() {}, nao() {} }); eu.stdin.write(ascii('Oi.') + '\n');
    readline.createInterface({ input: eu.stdout }).on('line', (l) => { const p = fila.shift(), f = l.trim(); let b = null; try { b = readFileSync(f); rmSync(f, { force: true }); } catch { /* arquivo já saiu */ } if (p) b ? p.sim(b) : p.nao(Error('A voz não gerou o áudio.')); });
  }
  /** Só ASCII no pedido: o Windows não estraga os acentos. */
  const ascii = (t) => JSON.stringify({ text: t }).replace(/[\u0080-\uffff]/g, (x) => '\\u' + x.charCodeAt(0).toString(16).padStart(4, '0'));
  function gera(t) { return new Promise((sim, nao) => { if (!tem()) return nao(Error('A voz não está instalada.')); liga(); fila.push({ sim, nao }); c.stdin.write(ascii(t.replace(/\s+/g, ' ')) + '\n'); clearTimeout(sono); sono = setTimeout(() => { if (!fila.length) fecha(); }, ocioso); sono.unref?.(); }); }
  return { tem, gera, liga: () => tem() && liga(), fecha };
}
module.exports = { criarVoz };
