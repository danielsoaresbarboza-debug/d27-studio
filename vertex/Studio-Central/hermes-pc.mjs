import {mkdtempSync, readFileSync, writeFileSync, existsSync} from 'node:fs'
import {rm} from 'node:fs/promises'
import {setTimeout as pausa} from 'node:timers/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'

export function local(base, modelo) {
  if (!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\/?$/.test(base) ||
      !modelo || !/^[a-z0-9_.:/-]+$/i.test(modelo) || /cloud/i.test(modelo))
    throw Error('Hermes exige um modelo local do Ollama.')
}

export async function instalado(base, modelo) {
  local(base, modelo)
  const r = await fetch(base + '/api/tags', {redirect:'error', signal:AbortSignal.timeout(4000)})
  const m = r.ok && (await r.json()).models?.find(x=>x.name===modelo || x.name===modelo+':latest')
  if (!m || m.remote_host || m.remote_model || m.details?.remote_host || m.details?.remote_model)
    throw Error('Modelo do Hermes ausente ou remoto.')
}

export function confereUso(uso, modelo) {
  let j
  try { j = JSON.parse(uso) } catch {}
  if (!j || j.model !== modelo || j.provider !== 'custom' || j.estimated_cost_usd !== 0)
    throw Object.assign(Error('Hermes bloqueado. O relatório não confirma custo zero e o serviço pode cobrar.'), {travar:true})
}

// Cada execução recebe uma configuração nova, sem o login, as chaves ou as reservas do perfil pessoal.
export async function executar(p, base, modelo, config, texto, espera) {
  if (!p) throw Error('Não encontrei o Hermes.')
  await instalado(base, modelo)
  const casa = mkdtempSync(join(tmpdir(),'vertex-hermes-'))
  const uso = join(casa,'uso.json')
  const env = {HERMES_HOME:casa, PYTHONIOENCODING:'utf-8', PYTHONUTF8:'1', NO_COLOR:'1'}
  for (const k of ['PATH','SystemRoot','WINDIR','TEMP','TMP','USERPROFILE','LOCALAPPDATA','APPDATA','ComSpec','PATHEXT','HOME'])
    if (process.env[k]) env[k]=process.env[k]
  try {
    writeFileSync(join(casa,'config.yaml'),config)
    let saida
    try {
      const args = [...p.slice(1),'-z',texto,'--ignore-rules','-t','memory','--provider','custom','-m',modelo,'--usage-file',uso]
      saida = (await promisify(execFile)(p[0],args,{cwd:casa,env,windowsHide:true,timeout:espera})).stdout.trim()
    } catch { throw Error('O Hermes local não terminou.') }
    let relatorio=''
    try { relatorio=readFileSync(uso,'utf8') } catch {}
    confereUso(relatorio,modelo)
    if (!saida) throw Error('O Hermes local não respondeu.')
    return saida
  } finally { void limpar(casa) }
}

async function limpar(casa) {
  // O processo auxiliar do Hermes pode manter o diretório aberto por alguns segundos.
  try {
    for(let i=0;i<90 && existsSync(join(casa,'gateway.pid'));i++) await pausa(1000)
    if (existsSync(join(casa,'gateway.pid'))) throw Error('Hermes ocupado')
    await rm(casa,{recursive:true,force:true,maxRetries:5})
  } catch { console.warn('Limpeza do perfil temporário do Hermes pendente.') }
}
