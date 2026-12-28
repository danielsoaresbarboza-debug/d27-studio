import test from 'node:test';
import assert from 'node:assert/strict';
import {createD27Sync,extractCentralRecords} from '../src/d27-sync.mjs';
const rows=new Map(), ops=new Map();
function mock(user){
 let current=user,fail=false,loseAck=false;
 return {
 auth:{getUser:async()=>({data:{user:current?{id:current}:null}})},
 setUser:u=>current=u,
 setFail:v=>fail=v,
 loseAck:()=>{loseAck=true},
 rpc:async(name,p)=>{
   if(fail)return {error:{message:'offline'}};
   if(!current||p.p_expected_owner_id!==current)return {error:{message:'auth required'}};
   if(name==='d27_widget_snapshot')return {data:{pendingAgenda:[...rows.values()].filter(r=>r.owner===current&&r.kind==='agenda'&&!r.body.done).length}};
   let key=current+':'+p.p_kind+':'+p.p_record_id,op=current+':'+p.p_operation_id;
   if(ops.has(op))return {data:{...ops.get(op),replayed:true}};
   let prev=rows.get(key),res;
   if((prev?.revision||0)!==p.p_base_revision)res={status:'conflict',current:prev};
   else{let record={owner:current,kind:p.p_kind,record_id:p.p_record_id,body:p.p_body,revision:(prev?.revision||0)+1};rows.set(key,record);res={status:'applied',record}}
   ops.set(op,res);
   if(loseAck){loseAck=false;return {error:{message:'connection lost after commit'}}}return {data:res};
 },
 from:()=>{
   let owner=current;
   const q={select:()=>q,eq:(_field,value)=>{owner=value;return q},order:()=>q,
     range:async()=>({data:[...rows.values()].filter(r=>r.owner===current && r.owner===owner)})};
   return q;
 }
 };
}
const agenda=(id,done=false,title='Exemplo')=>({id,done,title});
test('Importação somente agenda e ideias, não roteiro ou segredos',()=>{
 const input={ideas:[{id:'i',text:'Ideia',token:'never'}],agenda:[agenda('a')],script:{text:'privado'},password:'never'};
 const out=extractCentralRecords(input);
 assert.equal(out.length,2);assert(!JSON.stringify(out).includes('never'));assert(!JSON.stringify(out).includes('privado'));
});
test('clientes do mesmo usuário, conflito e resolução explícita',async()=>{
 const a=await createD27Sync(mock('U1')),b=await createD27Sync(mock('U1'));
 await a.enqueue('agenda',agenda('x'));await a.flush();
 assert.equal((await b.list())[0].revision,1);
 await a.enqueue('agenda',agenda('x',true),1);await a.flush();
 await b.enqueue('agenda',agenda('x',false,'Outra edição'),1);
 const [r]=await b.flush();assert.equal(r.status,'conflict');assert.equal(r.current.revision,2);
 await b.resolveConflict(r.op,agenda('x',true,'Outra edição'),2);await b.flush();
 assert.equal((await a.list())[0].revision,3);
 assert.equal((await a.snapshot()).pendingAgenda,0);
});
test('repetição após perda de resposta não duplica alteração',async()=>{
 const c=mock('U2'),a=await createD27Sync(c);
 await a.enqueue('agenda',agenda('lost'));c.loseAck();
 await assert.rejects(a.flush(),/connection lost/);assert.equal(a.pending().length,1);
 const [r]=await a.flush();assert.equal(r.replayed,true);assert.equal(r.record.revision,1);assert.equal(a.pending().length,0);
});
test('fila persistente apenas em dispositivo confiável e retomada',async()=>{
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
 const c=mock('U3'),a=await createD27Sync(c,{storage,trustedDevice:true});
 await a.enqueue('agenda',agenda('offline'));c.setFail(true);
 await assert.rejects(a.flush(),/offline/);a.close();
 c.setFail(false);const b=await createD27Sync(c,{storage,trustedDevice:true});assert.equal(b.pending().length,1);await b.flush();
 assert.equal((await b.list()).length,1);
 const other=await createD27Sync(mock('U4'),{storage,trustedDevice:true});assert.equal(other.pending().length,0);assert.equal((await other.list()).length,0);
});
test('mudança de conta bloqueia envio',async()=>{
 const c=mock('U5'),a=await createD27Sync(c);await a.enqueue('agenda',agenda('x'));c.setUser('U6');
 await assert.rejects(a.flush(),/Conta desconectada/);assert.equal(a.pending().length,1);
});
