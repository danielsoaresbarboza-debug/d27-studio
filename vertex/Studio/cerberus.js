// Uma chave por profissional. Os números de exibição podem se repetir.
export const chave = id => 'D27-'+String(id).padStart(2,'0')
export function iniciar(db){
 db.exec(`CREATE TABLE IF NOT EXISTS d27_eventos(
  missao INTEGER, rev INTEGER, agente INTEGER, motor TEXT, estado TEXT, etapa TEXT,
  instante TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(missao,rev))`)
 db.exec(`CREATE TABLE IF NOT EXISTS cerberus (
  id INTEGER PRIMARY KEY, agente INTEGER NOT NULL, missao INTEGER UNIQUE,
  regra TEXT NOT NULL, origem TEXT NOT NULL, estado TEXT NOT NULL DEFAULT 'pendente',
  criado TEXT DEFAULT CURRENT_TIMESTAMP, decidido TEXT)`)
}
export function ficha(db,p){
 const regras=db.prepare("SELECT id,regra,missao FROM cerberus WHERE agente=? AND estado='ativa' ORDER BY id DESC LIMIT 8").all(p.id)
 const versao=db.prepare("SELECT count(*) n FROM cerberus WHERE agente=? AND decidido IS NOT NULL").get(p.id).n+1
 const texto=['Ficha Cerberus · '+chave(p.id)+' · v'+versao,p.name+' · '+p.role,
 'Daniel decide. Caio distribui. Lia acompanha prazos. Entregue para revisão sem executar ações externas.',
 ...regras.map(r=>'Orientação aprovada #'+r.id+' (EXP-'+r.missao+'): '+r.regra)].join('\n')
 return {id:p.id,chave:chave(p.id),nome:p.name,versao,texto,regras}
}
export function sugerir(db,w){
 const a=w.auto
 if(a.step!=='Aprovada por Daniel'||!a.result)return
 const ajuste=a.versions?.at(-1)?.change?.trim()
 if(!ajuste)return
 db.prepare("INSERT OR IGNORE INTO cerberus(agente,missao,regra,origem) VALUES (?,?,?,?)")
 .run(a.lead,w.id,ajuste.slice(0,400),'Ajuste de Daniel')
}
export function decidir(db,id,estado){
 if(!['ativa','recusada','arquivada'].includes(estado))throw Error('Decisão inválida.')
 const antes=estado==='arquivada'?'ativa':'pendente'
 const r=db.prepare('UPDATE cerberus SET estado=?,decidido=CURRENT_TIMESTAMP WHERE id=? AND estado=?').run(estado,id,antes)
 if(!r.changes)throw Error('Esta orientação já mudou. Atualize a tela.')
}

export function trechoAprovado(regra,ajuste){
 const r=regra.trim()
 return r.length>=12 && r.length<=400 && ajuste.split(/[\n.!?]+/).map(x=>x.trim()).includes(r.replace(/[.!?]$/,'')) && !/https?:|credencial|senha|token/i.test(r)
}
