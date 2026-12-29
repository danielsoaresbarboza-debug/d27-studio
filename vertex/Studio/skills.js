import {readFileSync,readdirSync,writeFileSync,mkdirSync} from 'node:fs'
import {join,basename,dirname} from 'node:path'
import {execFileSync} from 'node:child_process'
const root=process.argv[2]
const read=file=>readFileSync(file,'utf8').replace(/\r/g,'')
const routes=Object.fromEntries([...read(join(root,'00-Agentes','ROTEAMENTO.md')).matchAll(/^\| \[([^\]]+)\].*?\| \[([^\]]+)\]/gm)].map(m=>[m[1],m[2]]))
const entries=[],profiles={},skills={}
for(const dir of ['00-Agentes','00-Skills']){
 const folder=join(root,dir)
 for(const file of readdirSync(folder,{recursive:true}).filter(f=>f.endsWith('.md'))){
  const body=read(join(folder,file))
  if(basename(file)==='SKILL.md')skills[basename(dirname(file))]=body
  else if(routes[basename(file,'.md')])profiles[basename(file,'.md')]=body
  entries.push({name:dir+'/'+file.replaceAll('\\','/'),source:'Acervo',body})
 }
}
const groups=['editor-chefe estrategista planejador','pesquisador tendencias verificador','contracapa corpo capa cta copywriter','copywriter narrador capa','reels roteirista estrategista-youtube narrador','stories narrador','legendas copywriter estatico','diretor canva embalagem estatico','planejador verificador','planejador','verificador tendencias','analista','stories legendas','estrategista copywriter','revisor verificador retencao','planejador analista editor-chefe']
const agents=(await (await fetch('http://127.0.0.1:42730/api')).json()).agents
const map=groups.map((g,id)=>{
 const names=g.split(' '),role=agents.find(a=>a.id===id).role
 const refs=[...new Set([...names.map(n=>routes[n]),...({0:['analisar-desempenho'],2:['escrever-com-voz-daniel'],4:['criar-titulos'],7:['planejar-thumbnail'],8:['escrever-com-voz-daniel']}[id]||[])])]
 if(names.some(n=>!profiles[n])||refs.some(s=>!skills[s]))throw Error('Perfil incompleto '+id)
 const rules=refs.map(name=>({name,steps:skills[name].split('\n').filter(x=>/^\d+\./.test(x)).join(' ')}))
 const bio=names.map(n=>profiles[n].split('\n').find(x=>x.length>30&&!x.includes('[')&&!x.startsWith('Referência'))||'').join(' ').slice(0,500)
 const body=['Função — '+role,'Perfis — '+g,bio,...rules.map(r=>r.name+' — '+r.steps)].join('\n')
 entries.push({name:'D27-ficha-'+id+'.md',body,source:'Acervo'})
 return {role,rules,bio}
})
const missing=Object.keys(skills).filter(s=>!map.some(a=>a.rules.some(r=>r.name===s)))
if(missing.length)throw Error(missing.join(','))
mkdirSync('runtime',{recursive:true})
writeFileSync('runtime/fichas.json',JSON.stringify(entries))
execFileSync(process.execPath,['ingest.js','runtime/fichas.json'],{stdio:'inherit'})
writeFileSync('runtime/skills.json',JSON.stringify(map))
console.log(Object.keys(skills).length,Object.keys(profiles).length,map.length)
