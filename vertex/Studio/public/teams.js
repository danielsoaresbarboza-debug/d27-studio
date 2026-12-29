export const teams={
 'Carrossel editorial':[0,1,2,6,14,7,15],
 'Carrossel Twitter/X':[0,1,3,6,14,7,15],
 Reels:[0,1,4,6,14,15],Stories:[0,5,7,14,15],
 'Imagem única':[0,6,7,14,15],Acervo:[0,10,1,8,14],
 'Métricas':[0,11,15,9],Comunidade:[0,12,15,14],Produtos:[0,13,7,6,14],
 'Reunião geral':[0,8,9,11,15]
}
export const names=['Caio','Ravi','Nina','Theo','Davi','Clara','Mei','Bia','Lia','Leo','Otávio','Yasmin','Iara','Tom','Helena','Bruno']
export const nick=a=>a.nick||names[a.id]||a.name
export const shirts=['#f5ad36','#964957','#ed698d','#729762','#8a68cb','#6694dd','#9cb052','#ec8067','#26b3a4','#578ace','#534766','#e2b989','#e687bd','#4d5f72','#9b537b','#4592bb']
export const skins=['#d39269','#ce845a','#8e4c38','#ffd4aa','#894433','#fac3a2','#faccad','#fbb593','#b66a44','#fccfa3','#e6ad88','#b8734a','#914938','#f2b48f','#edb590','#d78956']
export const hairs=['#302032','#8e3744','#372433','#e2a548','#241b27','#b34b2d','#282435','#8a313c','#36202a','#ecae56','#bab1a6','#30212b','#352134','#b74c24','#d0c8c2','#543126']
export const presets=(a)=>({skin:a.skin||skins[a.id%16],shirt:a.shirt||shirts[a.id%16],hair:a.hair||hairs[a.id%16]})
