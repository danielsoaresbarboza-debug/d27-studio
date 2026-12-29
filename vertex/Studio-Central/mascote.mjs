// O Jarvis da área de trabalho é um programa à parte. Quando o Vertex traz uma versão nova dele, troca o código do que já está instalado.
import { spawn } from 'node:child_process'; import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { join } from 'node:path';
const versao = (d) => { if (!existsSync(join(d, 'main.js'))) return ''; try { return /'([\d.]+)'/.exec(readFileSync(join(d, 'versao.js'), 'utf8'))[1]; } catch { return '1.0.0'; } };
export function atualizaMascote(aqui, destino = join(process.env.LOCALAPPDATA || '', 'D27-Jarvis')) {
  const nosso = versao(join(aqui, 'Jarvis-Mascote/app')), dele = versao(join(destino, 'programa/resources/app')); if (!nosso || !dele || nosso === dele) return Promise.resolve(dele ? 'em dia' : 'sem Jarvis instalado');
  return new Promise((ok) => { const c = spawn(process.execPath, ['--no-warnings', join(aqui, 'Jarvis-Mascote/instalar.mjs'), 'atualiza'], { windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'], env: process.env }); let t = ''; c.stdout.on('data', (x) => { t += x; }); c.stderr.on('data', (x) => { t += x; }); c.on('error', (e) => ok('falhou: ' + e.message)); c.on('close', (k) => { t = `${new Date().toISOString()} ${dele} -> ${nosso}, saída ${k}: ${t.trim()}`; try { mkdirSync(join(aqui, 'copias'), { recursive: true }); writeFileSync(join(aqui, 'copias/jarvis-atualiza.txt'), t + '\n'); } catch { /* só registro */ } ok(t); }); });
}
/** Uma vez por versão do Jarvis: mede a voz neste PC e refaz o teste da trava do Hermes. Resultado em copias/jarvis-medida.txt e copias/hermes-trava.txt. */
export function confereMascote(aqui, destino = join(process.env.LOCALAPPDATA || '', 'D27-Jarvis')) {
  const v = versao(join(destino, 'programa/resources/app')), f = join(aqui, 'copias/jarvis-conferido.txt'); if (!v || versao(join(aqui, 'Jarvis-Mascote/app')) !== v) return false; try { if (readFileSync(f, 'utf8').trim() === v) return false; } catch { /* primeira vez */ } mkdirSync(join(aqui, 'copias'), { recursive: true }); writeFileSync(f, v);
  spawn(process.execPath, ['--no-warnings', join(aqui, 'Jarvis-Mascote/conferir.mjs')], { cwd: aqui, detached: true, windowsHide: true, stdio: 'ignore', env: process.env }).unref(); return true;
}
