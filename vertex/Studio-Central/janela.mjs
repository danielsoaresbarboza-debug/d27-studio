// Abre o Vertex em janela própria a partir do papel de parede. Só telas conhecidas, só neste PC.
import { spawn } from 'node:child_process'; import { existsSync } from 'node:fs'; import { join } from 'node:path';
export const TELAS = ['hoje', 'mapa', 'conversas', 'metas', 'agenda', 'missoes', 'entregas', 'fluxos', 'stories', 'assuntos', 'postagens'];
export function endereco({ tela = 'hoje', pessoa, missao } = {}, base = 'http://127.0.0.1:42736/') { if (!TELAS.includes(tela)) throw Error('Tela desconhecida.'); const q = Number.isInteger(pessoa) && pessoa >= 0 && pessoa < 200 ? '?c=' + pessoa : /^[\w-]{3,40}$/.test(missao || '') ? '?m=' + missao : ''; return base + q + '#' + (Number.isInteger(pessoa) ? 'conversas' : tela); }
/** O Instagram não deixa ser mostrado dentro de outra página. Ele abre em janela própria, com o login que já está no Edge. */
export const INSTAGRAM = 'https://www.instagram.com/', abreInstagram = () => abreUrl(INSTAGRAM);
export const abreJanela = (p) => abreUrl(endereco(p));
function abreUrl(u) { if (process.platform !== 'win32') return u; const edge = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles].filter(Boolean).map((d) => join(d, 'Microsoft/Edge/Application/msedge.exe')).find(existsSync); if (edge) spawn(edge, ['--app=' + u], { detached: true, stdio: 'ignore' }).unref(); else spawn('rundll32.exe', ['url.dll,FileProtocolHandler', u], { detached: true, stdio: 'ignore' }).unref(); return u; }
