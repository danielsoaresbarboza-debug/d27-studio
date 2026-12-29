export const flows={
 'Carrossel editorial':[1,2,7,6], 'Carrossel Twitter/X':[1,3,7,6], Reels:[1,4,7,6], Stories:[1,5,7], Comunidade:[11,12], Produtos:[1,13,7,6], 'Métricas':[10,11], 'Imagem única':[6,7,14],'Acervo':[10,1,8,14],'Reunião geral':[8,9,11,15],'Personalizado':[]
}
export const jobs=['Aprovar pauta','Reunir referências','Escrever slides','Criar sequência X','Preparar roteiro','Escrever Stories','Redigir legenda','Produzir arte no Canva','Documentar decisões','Organizar cronograma','Arquivar no Drive e GitHub','Analisar desempenho','Planejar respostas','Definir oferta','Revisar texto, fatos, fontes, clareza e tom da marca','Planejar o calendário, preparar publicação e conferir o feed após aprovação']
export const states=['Pendente','Em execução','Em revisão','Concluída','Ajustes']
export function suggest(s){
 return Object.keys(flows)[/twitter|\bx\b/i.test(s)?1:/reel|react|vídeo/i.test(s)?2:/stor/i.test(s)?3:/comunidade/i.test(s)?4:/produto|monetiz/i.test(s)?5:/métrica|performance/i.test(s)?6:0]
}
export function seed(){
 const rooms=['Direção','Redação','Audiovisual','Pesquisa','Criação','Operações','Inteligência','Negócios'].map((name,id)=>({name,id,flip:false}))
 const agents='Gerente|Pesquisa|Carrosséis|Twitter/X|Reels|Stories|Legendas|Design|Secretaria|Tarefas|Drive e GitHub|Métricas|Comunidade|Produtos|Revisor editorial|Social Media'.split('|').map((name,id)=>({id,name,role:jobs[id],room:[0,3,1,1,2,2,4,4,5,5,6,6,7,7,3,0][id],active:true,url:''}))
 return {agents,rooms,missions:[],layouts:[],meeting:null}
}

if(typeof window!=='undefined'){
 if(['42727','42728','42729'].includes(location.port))location.replace('http://127.0.0.1:42730/')
 else import('./app.js')
}
