import {existsSync,readFileSync,writeFileSync,renameSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {homedir} from 'node:os'
const dia=86400000
/** Quantas contas cabem em cada serviço. O Gemini guarda uma só no Windows inteiro, por isso não está aqui. */
export const MAX_CONTAS=5, COM_CONTAS=['claude','codex','grok']
/** O começo e o fim do e-mail: dá para ele separar duas contas parecidas sem mostrar o endereço inteiro. */
export const mascara=email=>{const [a,b]=String(email||'').split('@');return a&&b?(a.length>8?a.slice(0,3)+'•••'+a.slice(-4):a[0]+'•••')+'@'+b:''}
const PASTA_ENV={claude:'CLAUDE_CONFIG_DIR',codex:'CODEX_HOME',grok:'GROK_HOME'}
export function perfis(arquivo,agora=Date.now){
 const salvar=()=>{if(arquivo){writeFileSync(arquivo+'.tmp',JSON.stringify(d));renameSync(arquivo+'.tmp',arquivo)}}
 const d=arquivo&&existsSync(arquivo)?JSON.parse(readFileSync(arquivo,'utf8')):{inicio:agora(),ativos:{claude:1,codex:1},dias:{},cotas:{},nomes:{}}
 d.ativos.grok??=1;d.contas??={};d.apelidos??={};d.pausa??={}
 if(arquivo&&!existsSync(arquivo))salvar()
 const id=(k,n=d.ativos[k])=>k+(n||'')
 function ambiente(k,n=d.ativos[k]){
   if(!(n>=2)||!PASTA_ENV[k])return {}
   const pasta=k==='grok'?join(process.env.D27_GROK||join(process.env.LOCALAPPDATA||homedir(),'Vertex-Grok'),'conta-'+n):join(process.env.LOCALAPPDATA||homedir(),'D27','perfis',id(k,n))
   mkdirSync(pasta,{recursive:true})
   return {[PASTA_ENV[k]]:pasta}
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
   guarda(k,n)
   salvar()
 }
 /** A conta 1 existe sempre: é o login que já estava neste PC. As outras entram quando ele adiciona. */
 const usada=(k,n)=>n===1||d.ativos[k]===n||!!d.nomes[id(k,n)]||!!d.cotas[id(k,n)]
 const lista=k=>[...new Set([1,...(d.contas[k]||[]),...[2,3,4,5].filter(n=>usada(k,n))])].filter(n=>!(d.fora||[]).includes(id(k,n))).sort((a,b)=>a-b)
 const guarda=(k,n)=>{d.fora=(d.fora||[]).filter(x=>x!==id(k,n));if(!(d.contas[k]||[]).includes(n))d.contas[k]=[...(d.contas[k]||[]),n]}
 function nova(k,apelido){
   const n=[2,3,4,5].find(x=>!lista(k).includes(x))
   if(!COM_CONTAS.includes(k)||!n)throw Error('Cabem até '+MAX_CONTAS+' contas.')
   guarda(k,n)
   delete d.nomes[id(k,n)];delete d.cotas[id(k,n)]
   if(apelido)d.apelidos[id(k,n)]=apelido;else delete d.apelidos[id(k,n)]
   salvar()
   return n
 }
 function tira(k,n){
   if(d.ativos[k]===n)throw Error('Essa conta está em uso. Escolha outra antes de tirar.')
   if(n===1)throw Error('A conta 1 é o login principal deste PC.')
   for(const o of [d.nomes,d.cotas,d.apelidos])delete o[id(k,n)]
   d.contas[k]=(d.contas[k]||[]).filter(x=>x!==n)
   d.fora=[...new Set([...(d.fora||[]),id(k,n)])]
   salvar()
 }
 const apelida=(k,n,t)=>{if(t)d.apelidos[id(k,n)]=t;else delete d.apelidos[id(k,n)];salvar()}
 const anota=(k,n,nome)=>{if(nome&&d.nomes[id(k,n)]!==nome){d.nomes[id(k,n)]=nome;salvar()}}
 const pausa=(k,sim)=>{if(sim===undefined)return !!d.pausa[k];if(sim)d.pausa[k]=true;else delete d.pausa[k];salvar()}
 const contasDe=k=>lista(k).map(n=>({n,apelido:d.apelidos[id(k,n)]||'',email:d.nomes[id(k,n)]||'',ativa:d.ativos[k]===n}))
 return {ambiente,medir,ativar,id,nova,tira,apelida,anota,pausa,lista,contasDe,numero:k=>d.ativos[k],resumo:()=>({...d,fim:d.inicio+7*dia})}
}
