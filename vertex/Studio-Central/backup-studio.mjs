import {DatabaseSync,backup} from 'node:sqlite'
import {mkdirSync,copyFileSync,readdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'
const base=fileURLToPath(new URL('.',import.meta.url))
const dest=join(base,'copias','studio-'+Date.now())
mkdirSync(dest,{recursive:true})
const db=new DatabaseSync(join(base,'../Studio/studio.sqlite'),{readOnly:true})
try{await backup(db,join(dest,'studio.sqlite'))}finally{db.close()}
const copia=new DatabaseSync(join(dest,'studio.sqlite'),{readOnly:true})
try{
 if(copia.prepare('PRAGMA integrity_check').get().integrity_check!=='ok')throw Error('Cópia inconsistente')
 for(const f of readdirSync(base).filter(f=>/^minhas-[\w-]+\.json$/.test(f)))copyFileSync(join(base,f),join(dest,f))
 console.log('SQLite verificado e arquivos minhas-*.json copiados em',dest)
}finally{copia.close()}
