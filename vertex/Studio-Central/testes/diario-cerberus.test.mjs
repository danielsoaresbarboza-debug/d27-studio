import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {montar,integrarDiario} from '../dados.mjs'

function exemplo(){
 const notas=[{kind:'Referência',id:3,day:'2026-12-29',body:'texto reservado'},{kind:'Ideia',id:5,body:'ideia'}]
 const expediente=[{id:1,title:'Teste',status:'Aguardando Daniel',auto:{engine:'linked',lead:6,ticket:{prompt:'pedido'}}},
 {id:2,title:'Arquivo',status:'Concluído',auto:{lead:10,parts:[{id:10}],fontesComuns:[{id:3,dia:'2026-12-29',body:'não copiar'}]}}]
 const {painel:p}=montar({studio:{missions:[],agents:[],minutes:[]},notas,expediente,agora:10000})
 p.lia={agenda:[{id:'passado',ini:0,fim:100},{id:'feito',ini:12000,fim:13000,feito:true},
 {id:'post',tipo:'post',ini:11000,fim:12500},{id:'prazo',m:'EXP-1',ini:20000,fim:21000,titulo:'Prazo'},
 {id:'lia',ini:9000,fim:11000,titulo:'<teste>'}]}
 return p
}
test('Lia separa compromissos e prazos do trabalho em curso',()=>{
 const p=exemplo()
 integrarDiario(p)
 assert.deepEqual(p.proximosLia,['lia','prazo'])
 const a=p.equipe.find(x=>x.id===6)
 assert.equal(a.diario.proximo,'prazo')
 assert.equal(a.diario.estado,'Aguardando retorno do chat')
 assert.equal(p.equipe.find(x=>x.id===8).diario.estado,'Sem atividade registrada')
 p.falando=[6]; integrarDiario(p)
 assert.equal(a.diario.estado,'Em conversa')
 p.falando=[]; p.missoes[0].estado='running'; integrarDiario(p)
 assert.equal(a.diario.estado,'Em execução')
})
test('memória preserva a origem sem copiar o texto nem atribuir a fonte à equipe inteira',()=>{
 const p=exemplo()
 integrarDiario(p)
 assert.deepEqual(p.memoriaComum,[{id:3,dia:'2026-12-29'}])
 assert.deepEqual(p.concluidas[0].fontesComuns,p.memoriaComum)
 assert.deepEqual(p.equipe.find(x=>x.id===10).diario.fontes,[3])
 assert.deepEqual(p.equipe.find(x=>x.id===6).diario.fontes,[])
 p.concluidas[0].producao={docs:[{rel:'privado/teste.md',velho:true}]}
 const window={}
 runInNewContext(readFileSync(new URL('../web/diario.js',import.meta.url),'utf8'),{window,document:{addEventListener(){}}})
 const html=window.diarioD27(p)
 assert.match(html,/&lt;teste&gt;/)
 assert.match(html,/teste.md .*alterado/)
 assert.doesNotMatch(html,/privado/)
 assert.match(html,/Ref\. 3/)
 assert.doesNotMatch(html,/texto reservado|não copiar/)
 assert.equal((html.match(/data-diario=/g)||[]).length,6)
})
