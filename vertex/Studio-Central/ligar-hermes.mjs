// Daniel executa isto com dois cliques. Liga o servidor local do Hermes: cria uma chave só deste PC e guarda no .env do próprio Hermes. A chave não aparece na tela.
import { existsSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs'; import { join } from 'node:path'; import { randomBytes } from 'node:crypto'; import { spawn, spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
// O que o Hermes escreve ao ligar vai para copias/hermes.txt, sem chaves, para achar a falha. So os primeiros 6 mil caracteres.
let guardado = ''; const LOG = join(fileURLToPath(new URL('.', import.meta.url)), 'copias', 'hermes.txt'), regis = (t, mudo) => { if (!mudo) console.log(t); if (guardado.length > 6000) return; guardado += t.replace(/\x1b\[[0-9;?]*[A-Za-z]/g, '').replace(/[A-Za-z0-9_-]{20,}/g, '***').replace(/\S+@\S+/g, '***') + (mudo ? '' : '\n'); try { writeFileSync(LOG, guardado); } catch { /* sem pasta */ } };
const casa = process.env.HERMES_HOME || join(process.env.LOCALAPPDATA || '', 'hermes'), f = join(casa, '.env');
if (!existsSync(casa)) { console.log('Nao encontrei o Hermes em ' + casa); process.exit(1); }
let t = existsSync(f) ? readFileSync(f, 'utf8') : ''; const tem = (k) => new RegExp(`^\\s*${k}\\s*=\\s*\\S`, 'm').test(t), poe = (k, v) => { const r = new RegExp(`^\\s*#?\\s*${k}\\s*=.*$`, 'm'); t = r.test(t) ? t.replace(r, () => `${k}=${v}`) : t.replace(/\s*$/, '\n') + `${k}=${v}\n`; };
if (!/^\s*API_SERVER_ENABLED\s*=\s*true/mi.test(t) || !tem('API_SERVER_KEY')) { if (t) copyFileSync(f, f + '.antes-da-central'); poe('API_SERVER_ENABLED', 'true'); if (!tem('API_SERVER_KEY')) poe('API_SERVER_KEY', randomBytes(24).toString('hex')); if (!tem('API_SERVER_HOST')) poe('API_SERVER_HOST', '127.0.0.1'); writeFileSync(f, t.replace(/^\n/, '')); console.log('Servidor local do Hermes ligado na configuracao.'); }
const w = process.platform === 'win32' ? (spawnSync('where.exe', ['hermes'], { encoding: 'utf8', windowsHide: true }).stdout || '').split(/\r?\n/).filter(Boolean) : [];
const b = [...['bin/hermes.exe', 'bin/hermes.cmd', 'hermes-agent/venv/Scripts/hermes.exe'].map((x) => join(casa, x)).filter(existsSync), ...w][0]; if (!b) { regis('Nao achei o comando hermes.'); process.exit(1); }
if (process.env.D27_SO_CONFIGURA) process.exit(0);
regis('Comando: ' + b + '. Ligando. Deixe esta janela aberta.');
const c = spawn(`"${b}" gateway`, { stdio: ['inherit', 'pipe', 'pipe'], shell: true, env: { ...process.env, PYTHONUNBUFFERED: '1', PYTHONIOENCODING: 'utf-8' } });
for (const s of [c.stdout, c.stderr]) s.on('data', (d) => { process.stdout.write(d); regis(String(d), true); }); c.on('error', (e) => regis(e.message)); c.on('close', (n) => { regis('O Hermes fechou com codigo ' + n + '.'); process.exit(n || 0); });
