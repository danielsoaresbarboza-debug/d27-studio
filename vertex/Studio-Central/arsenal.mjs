// Arsenal: o que o Claude, o GPT e o Hermes têm instalado neste PC. Só nomes e descrições; chave, endereço e configuração não saem daqui.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, basename } from 'node:path';
import { BARRADO } from './nuvem.mjs';
const um = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n), SEGREDO = /(?:sk-|gh[pousr]_|AIza|xox[abp]-|eyJ)[\w-]{10,}|[A-Za-z0-9_-]{40,}/g;
/** Nome e descrição do cabeçalho; sem cabeçalho, a primeira frase. */
export function cartao(t, nome) { t = String(t).replace(/^\uFEFF/, '').replace(/\r/g, ''); const c = /^---\n([\s\S]*?)\n---/.exec(t)?.[1] || ''; let d = ''; const m = /^description:\s*(.*)$/m.exec(c); if (m) { d = m[1].trim(); if (/^[>|][+-]?$/.test(d) || !d) d = (c.slice(m.index + m[0].length).match(/^(?:\n[ \t]+.*)+/) || [''])[0]; } d ||= t.replace(/^---\n[\s\S]*?\n---\n?/, '').split('\n').map((l) => l.trim()).find((l) => l && !/^[#<`|-]/.test(l)) || ''; return { nome: um((/^name:\s*["']?(.+?)["']?\s*$/m.exec(c) || [])[1] || nome, 80), texto: um(d.replace(/^["']|["']$/g, '').replace(SEGREDO, '***'), 260) }; }
export function criarArsenal({ casa, hermes = '' }) {
  let l = null, em = 0; const ls = (d) => readdir(d, { withFileTypes: true }).catch(() => []), le = (f) => readFile(f, 'utf8').catch(() => ''), pasta = async (d, x) => x.isDirectory() || (x.isSymbolicLink() && (await stat(join(d, x.name)).catch(() => null))?.isDirectory());
  async function skills(d, ia, de, o, fundo = 1) { for (const x of await ls(d)) { if (!(await pasta(d, x)) || /^\./.test(x.name)) continue; const t = await le(join(d, x.name, 'SKILL.md')); if (t) o.push({ tipo: 'skill', ia, de, ...cartao(t.slice(0, 6000), x.name) }); else if (fundo) await skills(join(d, x.name), ia, de, o, fundo - 1); } }
  async function textos(d, tipo, ia, de, o, pre = '') { for (const x of await ls(d)) { if (x.isDirectory()) { await textos(join(d, x.name), tipo, ia, de, o, pre + x.name + ':'); continue; } if (!/\.md$/i.test(x.name)) continue; const n = basename(x.name, '.md'), c = cartao((await le(join(d, x.name))).slice(0, 6000), n); o.push({ tipo, ia, de, nome: tipo === 'comando' ? '/' + pre + n : c.nome, texto: c.texto }); } }
  const nomesMcp = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x) : []);
  async function olha(forca) {
    if (l && !forca && Date.now() - em < 60000) return l; const o = [], C = join(casa, '.claude'), X = join(casa, '.codex'); await skills(join(C, 'skills'), 'claude', 'Seu', o); await textos(join(C, 'commands'), 'comando', 'claude', 'Seu', o); await textos(join(C, 'agents'), 'agente', 'claude', 'Seu', o);
    try { const j = JSON.parse((await le(join(C, 'plugins', 'installed_plugins.json'))).replace(/^\uFEFF/, '') || '{}'); for (const [k, v] of Object.entries(j.plugins || {}).slice(0, 40)) { const n = k.split('@')[0], d = (Array.isArray(v) ? v[0] : v)?.installPath; if (!d) continue; await skills(join(d, 'skills'), 'claude', n, o); await textos(join(d, 'commands'), 'comando', 'claude', n, o); await textos(join(d, 'agents'), 'agente', 'claude', n, o); } } catch { /* sem plugins */ }
    const mcp = new Set(); for (const f of [join(casa, '.claude.json'), join(C, 'settings.json')]) try { const j = JSON.parse((await le(f)).replace(/^\uFEFF/, '') || '{}'); nomesMcp(j.mcpServers).forEach((n) => mcp.add(n)); for (const p of Object.values(j.projects || {})) nomesMcp(p?.mcpServers).forEach((n) => mcp.add(n)); } catch { /* ilegível */ } for (const n of mcp) o.push({ tipo: 'conexao', ia: 'claude', de: 'Seu', nome: um(n, 60), texto: 'Ligação do Claude Code com outro serviço' });
    await skills(join(X, 'skills'), 'codex', 'Seu', o); await textos(join(X, 'prompts'), 'comando', 'codex', 'Seu', o); for (const m of (await le(join(X, 'config.toml'))).matchAll(/^\s*\[mcp_servers\.(?:"([^"]+)"|([\w-]+))\]/gm)) o.push({ tipo: 'conexao', ia: 'codex', de: 'Seu', nome: um(m[1] || m[2], 60), texto: 'Ligação do Codex com outro serviço' });
    if (hermes) await skills(join(hermes, 'skills'), 'hermes', 'Hermes', o, 2);
    const vi = new Set(); l = o.filter((x) => { const k = [x.tipo, x.ia, x.de, x.nome].join('|').toLowerCase(); return x.nome && !BARRADO.test(x.nome + ' ' + x.texto) && !vi.has(k) && vi.add(k); }).sort((a, b) => a.nome.localeCompare(b.nome)).slice(0, 1200); em = Date.now(); return l;
  }
  return { olha };
}
