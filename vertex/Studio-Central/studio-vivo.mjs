// O motor do Studio (central6.js) fica aberto por dias. Se o código dele mudou no disco depois que ele abriu, ele responde com regras antigas.
// Aqui a Central percebe isso e reinicia o motor, só quando ninguém está trabalhando.
import { readdirSync, statSync } from 'node:fs'; import { join } from 'node:path'; import { spawnSync } from 'node:child_process';
/** Quem escuta a porta: { pid, cmd, inicio }. Só no Windows. */
export function quemEscuta(porta) {
  if (process.platform !== 'win32') return null;
  const r = spawnSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', `$c=Get-NetTCPConnection -LocalPort ${+porta} -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1; if($c){ $p=Get-CimInstance Win32_Process -Filter ("ProcessId="+$c.OwningProcess); if($p){ @{pid=$p.ProcessId;nome=$p.Name;cmd=$p.CommandLine;inicio=([DateTimeOffset]$p.CreationDate).ToUnixTimeMilliseconds()} | ConvertTo-Json -Compress } }`], { encoding: 'utf8', windowsHide: true, timeout: 15000 });
  try { return JSON.parse(r.stdout); } catch { return null; }
}
export const ultimoCodigo = (pasta) => Math.max(0, ...readdirSync(pasta).filter((f) => /\.js$/.test(f) && !/test|verify/.test(f)).map((f) => statSync(join(pasta, f)).mtimeMs));
const confereSintaxe = (pasta) => readdirSync(pasta).filter((f) => /^(central6|caio|cerberus|cerebro|fluxo-caio|memoria|hermes-local|local|skills)\.js$/.test(f)).every((f) => spawnSync(process.execPath, ['--check', join(pasta, f)], { windowsHide: true }).status === 0);
export function criarStudioVivo({ pasta, porta, ocupada, liga, quem = quemEscuta, mata = (pid) => process.kill(pid), sintaxe = confereSintaxe, agora = () => Date.now(), caiu }) {
  let indo = false, bom = 0; // bom: carimbo do código que já se sabe estar no ar
  return async function olha(ja) {
    if (indo) return 'indo'; const novo = ultimoCodigo(pasta); if (novo === bom && !ja) return 'atual'; if (agora() - novo < 60000 && !ja) return 'mudando'; indo = true;
    try { const q = quem(porta); if (!q) return 'sem-dados'; if (!/central6\.js/.test(q.cmd || '') || !/^node/i.test(q.nome || 'node')) return 'outro-programa'; if (q.inicio > novo) { bom = novo; return 'atual'; } if (await ocupada()) return 'ocupado'; if (!sintaxe(pasta)) return 'codigo-com-erro'; mata(q.pid); for (let i = 0; i < 40 && !await caiu(); i++) await new Promise((r) => setTimeout(r, 150)); await liga(); bom = novo; return 'reiniciado'; } finally { indo = false; }
  };
}
