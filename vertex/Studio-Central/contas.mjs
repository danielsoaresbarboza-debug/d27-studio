import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
const dia=86400000
export function perfis(arquivo,agora=Date.now){
 const salvar=()=>{if(arquivo){writeFileSync(arquivo+'.tmp',JSON.stringify(d));renameSync(arquivo+'.tmp',arquivo)}}
 const d=arquivo&&existsSync(arquivo)?JSON.parse(readFileSync(arquivo,'utf8')):{inicio:agora(),ativos:{claude:1,codex:1},dias:{},cotas:{},nomes:{}}
 if(arquivo&&!existsSync(arquivo))salvar()
 const id=(k,n=d.ativos[k])=>k+(n||'')
 function ambiente(k,n=d.ativos[k]){
   if(n!==2)return {}
   const pasta=join(process.env.LOCALAPPDATA||homedir(),'D27','perfis',id(k,n))
   mkdirSync(pasta,{recursive:true})
   return {[k==='codex'?'CODEX_HOME':'CLAUDE_CONFIG_DIR']:pasta}
 }
 function medir(k,entrada,saida,estimado){
   const i=Math.floor((agora()-d.inicio)/dia)
   if(i<0||i>=7)return
   const x=((d.dias[i]??={})[id(k)]??={n:0,tokens:0})
   x.n++;x.tokens+=(entrada||0)+(saida||0)
   if(estimado)x.estimado=true
   salvar()
 }
 function ativar(k,n,limites,nome){
   const anterior=id(k),novo=id(k,n)
   d.cotas[anterior]=limites[k]||{}
   d.ativos[k]=n
   limites[k]=d.cotas[novo]||{}
   if(nome)d.nomes[novo]=nome
   salvar()
 }
 return {ambiente,medir,ativar,id,numero:k=>d.ativos[k],resumo:()=>({...d,fim:d.inicio+7*dia})}
}
