/* D27 Visual 1.1.0 — inclui three.js r188 (MIT). Licencas: THIRD_PARTY_LICENSES.md */
"use strict";var D27Visual=(()=>{var Ca=Object.defineProperty;var Xu=Object.getOwnPropertyDescriptor;var Yu=Object.getOwnPropertyNames;var Zu=Object.prototype.hasOwnProperty;var Ku=(s,t)=>{for(var e in t)Ca(s,e,{get:t[e],enumerable:!0})},Ju=(s,t,e,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of Yu(t))!Zu.call(s,n)&&n!==e&&Ca(s,n,{get:()=>t[n],enumerable:!(i=Xu(t,n))||i.enumerable});return s};var Qu=s=>Ju(Ca({},"__esModule",{value:!0}),s);var ux={};Ku(ux,{STATUS:()=>ge,mount:()=>hx});var Pa="d27.visual/0.1",qi=["operacao","orbital","memoria"],gc={operacao:"Opera\xE7\xE3o",orbital:"Orbital",memoria:"Mem\xF3ria"},ge={unknown:{label:"Desconhecido",color:"#6b767c",code:0},idle:{label:"Dispon\xEDvel",color:"#8fb3c4",code:1},queued:{label:"Na fila",color:"#7f9fe6",code:2},running:{label:"Executando",color:"#e4f7ff",code:3},reviewing:{label:"Em revis\xE3o",color:"#ff8b45",code:4},awaiting_approval:{label:"Aguardando Daniel",color:"#ffbf00",code:5},completed:{label:"Conclu\xEDdo",color:"#7ed3a4",code:6},failed:{label:"Falhou",color:"#f2544f",code:7},disconnected:{label:"Desconectado",color:"#596267",code:8}},Ce={orchestrator:{label:"Orquestrador",plural:"Orquestradores",code:0},project:{label:"Projeto",plural:"Projetos",code:1},department:{label:"\xC1rea",plural:"\xC1reas",code:2},agent:{label:"Agente",plural:"Agentes",code:3},mission:{label:"Miss\xE3o",plural:"Miss\xF5es",code:4},decision:{label:"Decis\xE3o",plural:"Decis\xF5es",code:5},document:{label:"Documento",plural:"Documentos",code:6},goal:{label:"Meta",plural:"Metas",code:7},tool:{label:"Ferramenta",plural:"Ferramentas",code:8},content:{label:"Conte\xFAdo",plural:"Conte\xFAdos",code:9},result:{label:"Resultado",plural:"Resultados",code:10}},Ii={contains:{out:"Cont\xE9m",in:"Faz parte de",line:0},depends_on:{out:"Depende de",in:"\xC9 depend\xEAncia de",line:0},assigned_to:{out:"Atribu\xEDdo a",in:"Atribu\xEDdo a",line:0},hands_off_to:{out:"Encaminha para",in:"Recebe de",line:1},references:{out:"Referencia",in:"Citado por",line:2},produces:{out:"Produz",in:"Produzido por",line:0},reviews:{out:"Revisa",in:"Revisado por",line:0},supports_goal:{out:"Contribui para",in:"Recebe contribui\xE7\xE3o de",line:0}},Ia=["#45cfc4","#5aa6ff","#a48bff","#e07fd8","#62d8ff","#7480ff","#f58bb4","#86aecb","#c0a8ff","#3fb4d9","#c96bff","#9fc3ff"];function qt(s){let t=2166136261;for(let e=0;e<s.length;e++)t^=s.charCodeAt(e),t=Math.imul(t,16777619);return t^=t>>>15,t=Math.imul(t,2246822507),t^=t>>>13,(t>>>0)/4294967296}function fi(s){let t=/^#?([0-9a-f]{6})$/i.exec(s||""),e=t?parseInt(t[1],16):8826571;return[(e>>16&255)/255,(e>>8&255)/255,(e&255)/255]}var La=s=>/^#[0-9a-f]{6}$/i.test(s||""),je=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();var xc=new Set(["label","status","parentId","role","description","assigneeId","step","attempt","cost","error","evidenceUrl","startedAt","updatedAt","dueAt","uri","tags","content","version","color","position"]),mn=s=>{let t=Date.parse(s);return Number.isFinite(t)?t:null},pr=class{constructor(){this.reset()}reset(){this.mode="live",this.connection="unknown",this.nodes=new Map,this.edges=new Map,this.seen=new Set,this.fieldTs=new Map,this.tomb=new Map,this.log=[],this.index()}setData(t){let e=[];if(!t||!Array.isArray(t.nodes)||!Array.isArray(t.edges))throw new TypeError("Snapshot inv\xE1lido: nodes e edges s\xE3o obrigat\xF3rios.");t.schemaVersion!==Pa&&e.push(`schemaVersion "${t.schemaVersion}" diferente de "${Pa}".`),this.reset(),this.mode=t.mode==="live"?"live":"demo",this.connection=["connected","disconnected"].includes(t.connection)?t.connection:"unknown";let i=mn(t.generatedAt);for(let n of t.nodes){let r=this.clean(n,e);if(!r)continue;if(this.nodes.has(r.id)){e.push(`ID repetido: ${r.id}`);continue}this.nodes.set(r.id,r);let o=mn(r.updatedAt)??i;o!=null&&this.fieldTs.set(r.id,{"*":o})}for(let n of t.edges)this.putEdge(n,e);return this.index(),{warnings:e}}clean(t,e=[]){if(!t||typeof t.id!="string"||!t.id||!Ce[t.type])return e.push(`N\xF3 ignorado: ${t&&t.id}`),null;let i={id:t.id,type:t.type,label:String(t.label??t.id),history:Array.isArray(t.history)?t.history.slice():[]};for(let n of xc)t[n]!==void 0&&n!=="label"&&(i[n]=t[n]);return i.status=this.status(t.status,t.id,e),i.color&&!La(i.color)&&delete i.color,i}status(t,e,i=[]){return t==null?"unknown":Object.hasOwn(ge,t)?t:(i.push(`Estado desconhecido "${t}" em ${e}`),"unknown")}putEdge(t,e=[]){return!t||typeof t.id!="string"||!Object.hasOwn(Ii,t.type)||!this.nodes.has(t.source)||!this.nodes.has(t.target)?(e.push(`Liga\xE7\xE3o ignorada: ${t&&t.id}`),!1):(this.edges.set(t.id,{id:t.id,source:t.source,target:t.target,type:t.type,origin:t.origin||"explicit"}),!0)}applyEvent(t){let e=t&&mn(t.timestamp);if(!t||typeof t.eventId!="string"||e==null||typeof t.type!="string")return{applied:!1,reason:"invalid"};if(this.seen.has(t.eventId))return{applied:!1,reason:"duplicate"};let i=t.payload||{},n=null,r=m=>(this.seen.add(t.eventId),this.seen.size>5e3&&this.seen.delete(this.seen.values().next().value),m&&(this.log.push({at:t.timestamp,ts:e,text:m,nodeId:t.nodeId}),this.log.sort((v,f)=>f.ts-v.ts),this.log.length=Math.min(this.log.length,60)),{applied:!0,effect:n});if(t.type==="connection.changed")return this.connection=["connected","disconnected"].includes(i.connection)?i.connection:"unknown",n={kind:"connection"},r();if(t.type==="edge.upsert")return this.putEdge(i)?(this.index(),n={kind:"structure"},r()):{applied:!1,reason:"invalid"};if(t.type==="edge.remove")return this.edges.delete(i.id)?(this.index(),n={kind:"structure"},r()):{applied:!1,reason:"unknown_node"};if(typeof t.nodeId!="string")return{applied:!1,reason:"invalid"};let o=this.tomb.get(t.nodeId);if(o!=null&&o>=e)return{applied:!1,reason:"stale"};let a=this.nodes.get(t.nodeId);if(t.type==="node.remove"){if(!a)return{applied:!1,reason:"unknown_node"};this.nodes.delete(t.nodeId),this.tomb.set(t.nodeId,e),this.fieldTs.delete(t.nodeId);for(let[m,v]of this.edges)(v.source===t.nodeId||v.target===t.nodeId)&&this.edges.delete(m);return this.index(),n={kind:"structure"},r(`${a.label} removido`)}if(t.type==="node.upsert"&&!a)return a=this.clean({...i,id:t.nodeId}),a?(this.nodes.set(a.id,a),this.fieldTs.set(a.id,{"*":e}),this.index(),n={kind:"structure",born:a.id},r(`${Ce[a.type].label} registrada: ${a.label}`.replace(/^(Agente|Documento|Projeto|Conteúdo|Resultado|Orquestrador) registrada/,"$1 registrado"))):{applied:!1,reason:"invalid"};if(!["node.upsert","node.patch","mission.handoff"].includes(t.type))return{applied:!1,reason:"invalid"};if(!a)return{applied:!1,reason:"unknown_node"};let l={...i},c=null;if(t.type==="mission.handoff"){if(typeof i.toId!="string"||!this.nodes.has(i.toId))return{applied:!1,reason:"invalid"};l.assigneeId=i.toId}let h=this.fieldTs.get(a.id)||{};this.fieldTs.set(a.id,h);let p={status:a.status,assigneeId:a.assigneeId,parentId:a.parentId},d=0;for(let[m,v]of Object.entries(l))xc.has(m)&&((h[m]??h["*"]??-1/0)>e||m==="color"&&!La(v)||(a[m]=m==="status"?this.status(v,a.id):m==="label"?String(v):v,h[m]=e,d++));if(!d&&Object.keys(l).length)return this.seen.add(t.eventId),{applied:!1,reason:"stale"};(mn(a.updatedAt)??-1/0)<e&&(a.updatedAt=t.timestamp);let u=i.note?String(i.note):null;if(a.assigneeId!==p.assigneeId){c=p.assigneeId;for(let[m,v]of this.edges)v.type==="assigned_to"&&(v.source===a.id||v.target===a.id)&&this.edges.delete(m);this.nodes.has(a.assigneeId)&&this.putEdge({id:`auto:assigned:${a.id}`,source:a.id,target:a.assigneeId,type:"assigned_to",origin:"record"}),u||=`Encaminhada para ${this.nodes.get(a.assigneeId)?.label??"respons\xE1vel desconhecido"}`,n={kind:"handoff",id:a.id,from:c,to:a.assigneeId}}else a.status!==p.status?(u||=ge[a.status].label,n={kind:"status",id:a.id}):n={kind:a.parentId!==p.parentId?"structure":"detail",id:a.id};return a.history.push({at:t.timestamp,text:u||"Dados atualizados"}),a.history.sort((m,v)=>(mn(m.at)??0)-(mn(v.at)??0)),this.index(),r(`${a.label}: ${u||"dados atualizados"}`)}index(){this.rev=(this.rev||0)+1,this.adj=new Map,this.children=new Map;for(let i of this.nodes.values())this.adj.set(i.id,[]),i.parentId&&this.nodes.has(i.parentId)&&(this.children.has(i.parentId)||this.children.set(i.parentId,[]),this.children.get(i.parentId).push(i.id));for(let i of this.edges.values())this.adj.get(i.source).push({e:i,other:i.target,dir:"out"}),this.adj.get(i.target).push({e:i,other:i.source,dir:"in"});this.area=new Map,this.project=new Map;let t=(i,n=0)=>{let r=this.nodes.get(i);if(!r||n>12)return;r.type==="department"&&(this._a||(this._a=i)),r.type==="project"&&(this._p||(this._p=i));let o=r.parentId||r.assigneeId;o&&t(o,n+1)};for(let i of this.nodes.keys())this._a=this._p=null,t(i),this._a&&this.area.set(i,this._a),this._p&&this.project.set(i,this._p);this.colors=new Map;let e=0;for(let i of this.nodes.values())i.type==="department"&&this.colors.set(i.id,i.color||Ia[e++%Ia.length])}colorOf(t){return this.nodes.get(t)?.color||this.colors.get(this.area.get(t))||"#8fb3c4"}pending(){let t=[...this.nodes.values()].filter(i=>(i.type==="decision"||i.type==="mission")&&i.status==="awaiting_approval"),e=new Set(t.filter(i=>i.type==="decision").flatMap(i=>this.adj.get(i.id).filter(n=>n.e.type==="depends_on"&&n.dir==="out").map(n=>n.other)));return t.filter(i=>!e.has(i.id))}byType(t){return[...this.nodes.values()].filter(e=>e.type===t)}counts(t){let e={agent:0,mission:0,document:0,open:0,awaiting:0};for(let i of this.nodes.values())this.area.get(i.id)===t&&i.id!==t&&(i.type in e&&e[i.type]++,i.type==="mission"&&!["completed"].includes(i.status)&&e.open++);return e.awaiting=this.pending().filter(i=>this.area.get(i.id)===t).length,e}search(t,e=12){let i=je(t).split(/\s+/).filter(Boolean);if(!i.length)return[];let n=[];for(let r of this.nodes.values()){let o=je(r.label),a=`${o} ${je(r.id)} ${je(r.role)} ${je((r.tags||[]).join(" "))} ${je(r.description)} ${je(r.content)}`;i.every(l=>a.includes(l))&&n.push({n:r,s:(o.startsWith(i[0])?4:0)+(i.every(l=>o.includes(l))?3:0)+(r.type==="document"?0:1)+qt(r.id)*.01})}return n.sort((r,o)=>o.s-r.s).slice(0,e).map(r=>r.n)}match(t,e){let i=this.nodes.get(t);if(!i||e.project&&i.id!==e.project&&this.project.get(t)!==e.project||e.area&&i.type!=="orchestrator"&&i.type!=="project"&&this.area.get(t)!==e.area)return!1;let n=i.type==="department"||i.type==="project"||i.type==="orchestrator";if(e.types?.size&&!n&&!e.types.has(i.type)||e.statuses?.size&&!n&&!e.statuses.has(i.status))return!1;if(e.sinceHours&&!n){let r=mn(i.updatedAt);if(r==null||r<(e.now??Date.now())-e.sinceHours*36e5)return!1}return!(e.dependsOf&&t!==e.dependsOf&&!this.flow(e.dependsOf).has(t))}flow(t){let e=new Set([t]),i=[[t,0]];for(;i.length;){let[n,r]=i.shift();if(!(r>=3))for(let{e:o,other:a}of this.adj.get(n)||[]){if(o.origin==="semantic"||o.type==="contains"||o.type==="references"&&r>0)continue;let l=this.nodes.get(a);e.has(a)||(e.add(a),l.type!=="agent"&&l.type!=="orchestrator"&&i.push([a,r+1]))}}return e}};var vc="http://www.w3.org/2000/svg";function mr(s,t,e,i=1.6){let n=document.createElementNS(vc,"svg");n.setAttribute("viewBox",t),n.setAttribute("width",s),n.setAttribute("height",s),n.setAttribute("fill","none"),n.setAttribute("stroke","currentColor"),n.setAttribute("stroke-width",i),n.setAttribute("stroke-linecap","round"),n.setAttribute("stroke-linejoin","round"),n.setAttribute("aria-hidden","true");for(let[r,o]of e){let a=document.createElementNS(vc,r);for(let l in o)a.setAttribute(l,o[l]);n.append(a)}return n}function Li(s,t=14){let e=(o,a={})=>["circle",{cx:8,cy:8,r:o,...a}],i={fill:"currentColor",stroke:"none"},n={unknown:[e(5.6,{"stroke-dasharray":"1 2.4"})],idle:[e(5.6)],queued:[e(5.6,{"stroke-dasharray":"3 2.8"})],running:[e(6),e(2.7,i)],reviewing:[["path",{d:"M3.4 11.6A5.8 5.8 0 0 1 8 2.2M12.6 4.4A5.8 5.8 0 0 1 8 13.8"}],e(1.6,i)],awaiting_approval:[["path",{d:"M8 1.8 14.2 8 8 14.2 1.8 8Z"}],["path",{d:"M8 5.2v3.2M8 10.8v.1"}]],completed:[e(6),["path",{d:"m5.3 8.2 1.9 1.9 3.6-4"}]],failed:[e(6),["path",{d:"m6 6 4 4m0-4-4 4"}]],disconnected:[e(5.6,{"stroke-dasharray":"1 2.4"}),["path",{d:"m3 13 10-10"}]]}[s],r=mr(t,"0 0 16 16",n,1.7);return r.style.color=ge[s].color,r.classList.add("d27v-si"),r}var ju={search:[["circle",{cx:9,cy:9,r:5.5}],["path",{d:"m13.2 13.2 4 4"}]],filter:[["path",{d:"M3 5h14M6 10h8M8.5 15h3"}]],plus:[["path",{d:"M10 4v12M4 10h12"}]],minus:[["path",{d:"M4 10h12"}]],links:[["circle",{cx:5,cy:14.5,r:2}],["circle",{cx:15,cy:14.5,r:2}],["circle",{cx:10,cy:5,r:2}],["path",{d:"M9 6.8 6 12.700M11 6.800l3 5.900M7 14.500h6"}]],home:[["path",{d:"M3.5 7V3.5H7M13 3.5h3.5V7M16.5 13v3.5H13M7 16.5H3.5V13"}]],frame:[["circle",{cx:10,cy:10,r:2.6}],["path",{d:"M10 2.5v3M10 14.5v3M2.5 10h3M14.5 10h3"}]],pause:[["path",{d:"M7 4.5v11M13 4.5v11"}]],play:[["path",{d:"M6.5 4.3v11.4L15.5 10Z"}]],list:[["path",{d:"M7.5 5H17M7.5 10H17M7.5 15H17M3.4 5h.1M3.4 10h.1M3.4 15h.1"}]],ambient:[["rect",{x:2.5,y:4,width:15,height:10,rx:1.6}],["path",{d:"M7 17h6"}]],close:[["path",{d:"m5 5 10 10M15 5 5 15"}]],help:[["circle",{cx:10,cy:10,r:7}],["path",{d:"M10 9.2v4.3M10 6.5v.1"}]],back:[["path",{d:"M12 4.5 6.5 10l5.5 5.5"}]]},Dn=(s,t=18)=>mr(t,"0 0 20 20",ju[s]);function Nn(s){return mr(38,"0 0 38 10",[["path",{d:"M2 5h34",...s===1?{"stroke-dasharray":"7 5"}:s===2?{"stroke-dasharray":".1 4.5"}:s===3?{"stroke-dasharray":".1 10"}:{}}]],1.8)}function Fn(s,t=14){let e={orchestrator:[["circle",{cx:8,cy:8,r:3,fill:"currentColor",stroke:"none"}],["ellipse",{cx:8,cy:8,rx:6.6,ry:3,transform:"rotate(-30 8 8)"}]],project:[["circle",{cx:8,cy:8,r:6,"stroke-dasharray":"6 3.4"}]],department:[["circle",{cx:8,cy:8,r:6}],["circle",{cx:8,cy:8,r:2,fill:"currentColor",stroke:"none"}]],agent:[["circle",{cx:8,cy:8,r:3.4,fill:"currentColor",stroke:"none"}],["circle",{cx:8,cy:8,r:6.2}]],mission:[["rect",{x:1.8,y:5.4,width:12.4,height:5.2,rx:2.6,transform:"rotate(-35 8 8)"}]],decision:[["path",{d:"M8 1.8 14.2 8 8 14.2 1.8 8Z"}]],document:[["path",{d:"M8 1.6 12.2 8 8 14.4 3.8 8ZM8 1.6v12.8"}]],goal:[["circle",{cx:8,cy:8,r:5.8}],["circle",{cx:8,cy:8,r:2}]],tool:[["rect",{x:2.6,y:2.6,width:10.8,height:10.8,rx:2.4}],["path",{d:"M8 6.4v3.2M6.4 8h3.2"}]],content:[["rect",{x:3.2,y:2,width:9.6,height:12,rx:1.6}]],result:[["rect",{x:3.2,y:2,width:9.6,height:12,rx:1.6}],["path",{d:"m5.8 8 1.6 1.6 2.8-3"}]]}[s];return mr(t,"0 0 16 16",e,1.4)}var $u=/^(https?:|mailto:)/i;function yc(s,{resolve:t,onLink:e}={}){let i=document.createElement("div");i.className="d27v-md";let n=String(s??"").replace(/\r\n?/g,`
`);n=n.replace(/^---\n[\s\S]*?\n---\n?/,"");let r=n.split(`
`),o=(l,c=i)=>c.appendChild(document.createElement(l)),a=(l,c)=>{let h=/(`[^`]+`)|\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*/g,p=0,d;for(;d=h.exec(l);)if(d.index>p&&c.append(l.slice(p,d.index)),p=h.lastIndex,d[1])o("code",c).textContent=d[1].slice(1,-1);else if(d[2]){let u=t?t(d[2].trim()):[],m=d[3]||d[2];if(u.length===1){let v=o("button",c);v.type="button",v.className="d27v-wikilink",v.textContent=m,v.onclick=()=>e?.(u[0])}else{let v=o("span",c);v.className="d27v-wikilink is-broken",v.textContent=m,v.title=u.length?"Nome repetido: use o ID":"Documento n\xE3o encontrado"}}else if(d[4])if($u.test(d[5])){let u=o("a",c);u.href=d[5],u.textContent=d[4],u.target="_blank",u.rel="noopener noreferrer"}else c.append(d[4]);else d[6]?a(d[6],o("strong",c)):a(d[7],o("em",c));p<l.length&&c.append(l.slice(p))};for(let l=0;l<r.length;){let c=r[l],h;if(!c.trim()){l++;continue}if(/^```/.test(c)){let d=[];for(l++;l<r.length&&!/^```/.test(r[l]);)d.push(r[l++]);l++,o("code",o("pre")).textContent=d.join(`
`);continue}if(h=/^(#{1,6})\s+(.*)/.exec(c)){a(h[2],o("h"+Math.min(6,h[1].length+2))),l++;continue}if(/^\s*([-*]|\d+\.)\s+/.test(c)){let d=o(/^\s*\d+\./.test(c)?"ol":"ul");for(;l<r.length&&(h=/^\s*(?:[-*]|\d+\.)\s+(?:\[([ xX])\]\s+)?(.*)/.exec(r[l]));){let u=o("li",d);if(h[1]!==void 0){u.className="is-check";let m=o("span",u);m.className="d27v-check",m.textContent=h[1]===" "?"\u2610 ":"\u2611 "}a(h[2],u),l++}continue}if(/^>\s?/.test(c)){let d=o("blockquote"),u=[];for(;l<r.length&&/^>\s?/.test(r[l]);)u.push(r[l++].replace(/^>\s?/,""));a(u.join(" "),d);continue}if(/^\s*\|/.test(c)){let d=o("table",Object.assign(o("div"),{className:"d27v-tablewrap"})),u=!0;for(;l<r.length&&/^\s*\|/.test(r[l]);){if(!/^\s*\|[\s:|-]+\|?\s*$/.test(r[l])){let m=o("tr",d);r[l].trim().replace(/^\||\|$/g,"").split("|").forEach(v=>a(v.trim(),o(u?"th":"td",m))),u=!1}l++}continue}if(/^(-{3,}|\*{3,})\s*$/.test(c)){o("hr"),l++;continue}let p=[];do p.push(r[l++]);while(l<r.length&&r[l].trim()&&!/^(#{1,6}\s|```|>|\s*\||\s*([-*]|\d+\.)\s)/.test(r[l]));a(p.join(" "),o("p"))}return i}function q(s,t,...e){let i=document.createElement(s);for(let[n,r]of Object.entries(t||{}))r==null||r===!1||(n.startsWith("on")?i.addEventListener(n.slice(2),r):n==="class"?i.className=r:i.setAttribute(n,r===!0?"":r));return i.append(...e.flat(1/0).filter(n=>n!=null&&n!==!1)),i}var td=new Intl.DateTimeFormat("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}),_c=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",minute:"2-digit"}),gn=s=>{let t=Date.parse(s);return Number.isFinite(t)?td.format(t).replace(",",""):"n\xE3o informado"},bc=["running","reviewing","queued","failed","disconnected","unknown","completed"],gr=class{constructor(t,e,i){this.root=t,this.store=e,this.app=i,this.tab="dec",this.f=this.blank(),this.req=new Map,this.histAll=!1;let n=(l,c,h,p="")=>q("button",{class:`d27v-ib ${p}`,type:"button","aria-label":c,title:c,onclick:h},Dn(l));this.project=q("select",{"aria-label":"Projeto",onchange:()=>{this.f.project=this.project.value,this.apply()}}),this.views=q("div",{class:"d27v-views",role:"group","aria-label":"Vista"},qi.map(l=>q("button",{type:"button","data-v":l,onclick:()=>i.setView(l)},gc[l]))),this.conn=q("div",{class:"d27v-conn"}),this.clock=q("div",{class:"d27v-clock"}),this.demo=q("div",{class:"d27v-demo"},"DEMONSTRA\xC7\xC3O \u2014 DADOS FICT\xCDCIOS"),this.top=q("header",{class:"d27v-top"},q("div",{class:"d27v-brand"},q("span",{class:"d27v-mark"},"D27"),this.project),this.views,q("div",{class:"d27v-right"},this.demo,this.conn,this.clock)),this.q=q("input",{type:"search",placeholder:"Nome, ID ou texto","aria-label":"Buscar",autocomplete:"off",oninput:()=>this.search(),onfocus:()=>this.search(),onkeydown:l=>{l.key==="Enter"&&this.results.querySelector("button")?.click(),l.key==="ArrowDown"&&(l.preventDefault(),this.results.querySelector("button")?.focus())}}),this.results=q("div",{class:"d27v-box d27v-pop",hidden:!0}),this.fpanel=q("div",{class:"d27v-box d27v-pop",hidden:!0}),this.fbtn=n("filter","Filtros",()=>{this.results.hidden=!0,this.fpanel.hidden=!this.fpanel.hidden,this.fbtn.setAttribute("aria-expanded",String(!this.fpanel.hidden)),this.fpanel.hidden||this.drawFilters()}),this.fbtn.classList.add("d27v-box"),this.lists=q("div",{class:"d27v-box d27v-lists"}),this.tabs=q("div",{class:"d27v-tabs",role:"tablist"},[["dec","Decis\xF5es"],["mis","Miss\xF5es"],["pra","Prazos"],["mud","Mudan\xE7as"]].map(([l,c])=>q("button",{type:"button",role:"tab","data-k":l,onclick:()=>{this.tab=l,this.drawLists()}},c))),this.side=q("aside",{class:"d27v-side","aria-label":"Trabalho"},q("div",{class:"d27v-searchrow"},q("label",{class:"d27v-box d27v-search"},Dn("search"),this.q),this.fbtn,this.results,this.fpanel),this.tabs,this.lists),this.bPause=n("pause","Pausar movimento",()=>i.setReducedMotion(!i.reduced)),this.bFrame=n("frame","Enquadrar sele\xE7\xE3o",()=>i.focus(i.selected)),this.bList=n("list","Ver como lista",()=>i.toggleList()),this.bHelp=n("help","Como ler o mapa",()=>{this.legend.hidden=!this.legend.hidden,this.bHelp.setAttribute("aria-expanded",String(!this.legend.hidden))}),this.b3d=[n("plus","Aproximar",()=>i.zoom(.72),"is-opt"),n("minus","Afastar",()=>i.zoom(1.38),"is-opt"),n("home","Voltar \xE0 vis\xE3o geral",()=>i.resetCamera()),this.bFrame],this.tools=q("div",{class:"d27v-box d27v-tools",role:"toolbar","aria-label":"Mapa"},this.b3d,q("hr",{class:"is-opt"}),this.bWires=n("links","Mostrar todas as liga\xE7\xF5es",()=>{let l=this.bWires.getAttribute("aria-pressed")!=="true";this.bWires.setAttribute("aria-pressed",String(l)),i.wires(l)}),this.bPause,this.bList,this.bHelp,n("ambient","Modo ambiente",()=>i.setMode("ambiente"),"is-opt")),this.legend=this.makeLegend(),this.detail=q("aside",{class:"d27v-box d27v-detail",hidden:!0,"aria-label":"Detalhes"}),this.tip=q("div",{class:"d27v-tip",hidden:!0}),this.live=q("div",{role:"status","aria-live":"polite"}),this.exit=q("button",{class:"d27v-btn d27v-exit",type:"button",onclick:()=>i.setMode("completo")},"Sair do modo ambiente"),this.ambClock=q("div",{class:"d27v-clock"}),this.ambDemo=this.demo.cloneNode(!0),this.amb=q("div",{class:"d27v-amb"},this.ambClock,this.ambDemo),this.note=q("div",{class:"d27v-box d27v-note",hidden:!0,role:"note"}),this.list=q("div",{class:"d27v-list",hidden:!0}),this.rooms=q("div",{class:"d27v-box d27v-rooms",role:"group","aria-label":"Setores"});let r=!1,o=l=>{let c=document.elementFromPoint(l.clientX,l.clientY)?.closest?.(".d27v-rooms [data-r]");c&&c.getAttribute("aria-pressed")!=="true"&&i.enter(c.dataset.r||null)};this.rooms.addEventListener("pointerdown",l=>{l.target.closest("[data-r]")&&(r=!0,o(l))}),addEventListener("pointermove",this.rm=l=>{r&&l.buttons&&o(l)}),addEventListener("pointerup",this.ru=()=>{r=!1});let a=0;this.rooms.addEventListener("wheel",l=>{l.preventDefault(),Date.now()-a>260&&(a=Date.now(),i.step(l.deltaY>0?1:-1))},{passive:!1}),this.rooms.addEventListener("click",l=>{let c=l.target.closest("[data-s]");c?i.step(+c.dataset.s):l.detail===0&&l.target.closest("[data-r]")&&i.enter(l.target.closest("[data-r]").dataset.r||null)}),t.append(this.rooms,this.list,this.side,this.tools,this.legend,this.detail,this.top,this.tip,this.amb,this.exit,this.note,this.live),this.away=l=>{l.target.closest?.(".d27v-searchrow")||(this.results.hidden=!0,this.fpanel.hidden=!0,this.fbtn.setAttribute("aria-expanded","false")),l.target.closest?.(".d27v-legend,.d27v-tools")||(this.legend.hidden=!0,this.bHelp.setAttribute("aria-expanded","false"))},t.addEventListener("pointerdown",this.away),this.tick(),this.timer=setInterval(()=>this.tick(),5e3)}drawRooms(){let t=this.app.sc,e=t&&!t.lost&&this.app.view==="operacao"&&t.L?.operacao;if(this.rooms.hidden=!e,!e)return;let i=this.store,n=this.rooms.contains(this.root.getRootNode().activeElement)&&this.root.getRootNode().activeElement.dataset,r=(o,a,l)=>q("button",{type:"button","data-r":o,"aria-pressed":String((t.room||"")===o),style:o?`--area:${i.colorOf(o)}`:""},q("span",{},a),l?q("i",{class:l.awaiting?"is-voce":"","aria-label":l.awaiting?`${l.awaiting} esperando voc\xEA`:`${l.open} abertas`},String(l.awaiting||l.open)):null);this.rooms.replaceChildren(q("button",{type:"button","data-s":"-1","aria-label":"Setor anterior"},"\u2039"),r("","Vis\xE3o geral"),...t.rooms().map(o=>{let a=i.counts(o);return r(o,i.nodes.get(o).label,a.open||a.awaiting?a:null)}),q("button",{type:"button","data-s":"1","aria-label":"Pr\xF3ximo setor"},"\u203A")),n&&this.rooms.querySelector(n.s?`[data-s="${n.s}"]`:`[data-r="${n.r}"]`)?.focus()}blank(){return{project:"",area:"",types:new Set,statuses:new Set,sinceHours:0,dependsOf:null}}tick(){let t=_c.format(new Date);this.clock.textContent=t,this.ambClock.textContent=t}makeLegend(){let t=(e,i)=>q("li",{},e,i);return q("div",{class:"d27v-box d27v-legend",hidden:!0,role:"region","aria-label":"Como ler o mapa"},q("div",{},q("h3",{},"Estado"),q("ul",{},Object.entries(ge).map(([e,i])=>t(Li(e,16),i.label)))),q("div",{},q("h3",{},"O que \xE9 cada forma"),q("ul",{},["orchestrator","department","agent","mission","decision","document","goal","tool"].map(e=>t(Fn(e,16),Ce[e].label)))),q("div",{},q("h3",{},"Linhas"),q("ul",{},t(Nn(0),"Liga\xE7\xE3o direta"),t(Nn(1),"Encaminhamento entre agentes"),t(Nn(2),"Refer\xEAncia a documento"),t(Nn(3),"Sugest\xE3o autom\xE1tica, n\xE3o confirmada")),q("p",{style:"margin-top:10px;font-size:13.5px;color:#9db0b6"},"Uma luz s\xF3 percorre a linha quando chega um registro de encaminhamento.")))}all(){let t=this.store,e=this.project.value;this.project.replaceChildren(q("option",{value:""},"Todos os projetos"),...t.byType("project").map(i=>q("option",{value:i.id},i.label))),this.project.value=t.nodes.has(e)?e:"",this.project.value!==this.f.project&&(this.f.project=this.project.value,this.apply()),this.demo.hidden=this.ambDemo.hidden=t.mode!=="demo",this.refresh()}refresh(){let t=this.store,e={connected:["completed","Conectado"],disconnected:["disconnected","Desconectado"],unknown:["unknown","Conex\xE3o n\xE3o informada"]}[t.connection];this.conn.replaceChildren(Li(e[0],14),q("span",{},e[1])),this.conn.title=e[1],this.drawLists(),this.detail.hidden||this.drawDetail(),this.list.hidden||this.drawList()}setView(t){this.views.querySelectorAll("button").forEach(e=>e.setAttribute("aria-pressed",String(e.dataset.v===t)))}setStill(t){this.bPause.setAttribute("aria-pressed",String(t));let e=t?"Retomar movimento":"Pausar movimento";this.bPause.title=e,this.bPause.setAttribute("aria-label",e),this.bPause.replaceChildren(Dn(t?"play":"pause"))}row(t,e,i){return q("button",{class:"d27v-row",type:"button","data-id":t.id,"aria-current":this.app.selected===t.id?"true":null,onclick:()=>this.app.go(t.id)},t.type==="document"?Fn("document",15):Li(t.status,15),q("b",{},t.label),i?q("em",{},i):q("i"),e?q("small",{},e):null)}drawLists(){let t=this.store,e=u=>t.nodes.get(u.assigneeId)?.label,i=u=>t.match(u.id,this.f),n=this.lists.scrollTop,r=t.byType("mission").filter(i),o=t.pending(),a=new Set(o),l=o.filter(i).sort((u,m)=>String(u.dueAt).localeCompare(String(m.dueAt))),c=r.filter(u=>u.status!=="awaiting_approval").sort((u,m)=>bc.indexOf(u.status)-bc.indexOf(m.status)||String(m.updatedAt).localeCompare(String(u.updatedAt))),h=[...t.byType("decision"),...r].filter(u=>i(u)&&Date.parse(u.dueAt)&&u.status!=="completed"&&(u.status!=="awaiting_approval"||a.has(u))).sort((u,m)=>Date.parse(u.dueAt)-Date.parse(m.dueAt)),p=(u,m,v,f,g=!0)=>q("section",{class:`d27v-sec${this.tab===u?" is-tab":""}`},q("h3",{},m,g?q("span",{},String(v.length)):null),v.length?v:q("p",{class:"d27v-empty"},f)),d=this.root.classList.contains("is-stack");this.lists.replaceChildren(p("dec","Aguardando Daniel",l.map(u=>this.row(u,e(u),u.dueAt&&gn(u.dueAt))),"Nenhuma decis\xE3o pendente."),p("mis","Miss\xF5es",c.map(u=>this.row(u,[ge[u.status].label,e(u)].filter(Boolean).join(", "))),"Nenhuma miss\xE3o recebida."),d?p("pra","Prazos",h.map(u=>this.row(u,[Ce[u.type].label,e(u)].filter(Boolean).join(", "),gn(u.dueAt))),"Nenhum prazo informado."):"",p("mud","\xDAltimas mudan\xE7as",t.log.slice(0,d?30:6).map(u=>{let m=t.nodes.get(u.nodeId);return q("button",{class:"d27v-row",type:"button",style:"grid-template-columns:42px 1fr",onclick:()=>m&&this.app.go(m.id)},q("time",{},_c.format(u.ts)),q("span",{style:"font-size:13.5px"},u.text))}),"Nenhum evento recebido ainda.",!1)),this.lists.scrollTop=n,this.tabs.querySelectorAll("button").forEach(u=>u.setAttribute("aria-selected",String(u.dataset.k===this.tab)))}search(){this.fpanel.hidden=!0;let t=this.q.value.trim();if(!t){this.results.hidden=!0;return}let e=this.store.search(t),i=this.store;this.results.replaceChildren(...e.length?e.map(n=>{let r=this.row(n,[Ce[n.type].label,i.nodes.get(i.area.get(n.id))?.label].filter(Boolean).join(", "));return r.addEventListener("click",()=>{this.results.hidden=!0}),r}):[q("p",{class:"d27v-empty",style:"padding-top:12px"},`Nada encontrado para "${t}".`)]),this.results.hidden=!1}apply(){let t=this.f;this.store.mode==="demo"?t.now=Math.max(0,...[...this.store.nodes.values()].map(i=>Date.parse(i.updatedAt)||0)):delete t.now;let e=t.types.size+t.statuses.size+(t.area?1:0)+(t.sinceHours?1:0)+(t.dependsOf?1:0);this.fbtn.querySelector(".d27v-badge")?.remove(),e&&this.fbtn.append(q("span",{class:"d27v-badge"},String(e))),this.app.filter(t),this.drawLists(),this.list.hidden||this.drawList(),this.fpanel.hidden||this.drawFilters()}drawFilters(){let t=this.f,e=this.store,i=a=>[...e.nodes.values()].some(l=>l.type===a),n=(a,l)=>()=>{a.has(l)?a.delete(l):a.add(l),this.apply()},r=[...e.nodes.keys()].filter(a=>e.match(a,t)).length,o=e.nodes.get(this.app.selected);this.fpanel.replaceChildren(q("div",{class:"d27v-filters"},q("label",{},"\xC1rea",q("select",{onchange:a=>{t.area=a.target.value,this.apply()}},q("option",{value:""},"Todas"),e.byType("department").map(a=>q("option",{value:a.id,selected:t.area===a.id},a.label)))),q("div",{class:"d27v-chips",role:"group","aria-label":"Tipo"},["agent","mission","decision","document","goal","tool","content","result"].filter(i).map(a=>q("button",{type:"button","aria-pressed":String(t.types.has(a)),onclick:n(t.types,a)},Fn(a,13),Ce[a].plural))),q("div",{class:"d27v-chips",role:"group","aria-label":"Estado"},Object.keys(ge).map(a=>q("button",{type:"button","aria-pressed":String(t.statuses.has(a)),onclick:n(t.statuses,a)},Li(a,13),ge[a].label))),q("label",{},"Atualizado",q("select",{onchange:a=>{t.sinceHours=+a.target.value,this.apply()}},[[0,"Em qualquer data"],[24,"\xDAltimas 24 horas"],[168,"\xDAltimos 7 dias"],[720,"\xDAltimos 30 dias"]].map(([a,l])=>q("option",{value:a,selected:t.sinceHours===a},l)))),q("label",{class:"is-check"},q("input",{type:"checkbox",checked:!!t.dependsOf,disabled:!o&&!t.dependsOf,onchange:a=>{t.dependsOf=a.target.checked?this.app.selected:null,this.apply()}}),t.dependsOf?`S\xF3 o fluxo de ${e.nodes.get(t.dependsOf)?.label}`:o?`S\xF3 o fluxo de ${o.label}`:"S\xF3 o fluxo da sele\xE7\xE3o"),q("div",{class:"d27v-foot"},`${r} de ${e.nodes.size} itens`,q("button",{class:"d27v-btn",type:"button",onclick:()=>{let a=t.project;this.f=this.blank(),this.f.project=a,this.apply()}},"Limpar filtros"))))}select(t,e){this.edge=e,this.histAll=!1;let i=!!(t||e);this.detail.hidden=!i,this.bFrame.disabled=!t,i&&(this.drawDetail(),this.detail.querySelector(".d27v-dbody").scrollTop=0),this.lists.querySelectorAll("[data-id]").forEach(n=>n.dataset.id===t?n.setAttribute("aria-current","true"):n.removeAttribute("aria-current"))}close(){return q("button",{class:"d27v-ib",type:"button","aria-label":"Fechar ficha",title:"Fechar",onclick:()=>this.app.select(null)},Dn("close"))}drawDetail(){let t=this.store,e=this.detail,i=e.querySelector(".d27v-dbody")?.scrollTop||0;if(this.edge){let f=this.edge,g=t.nodes.get(f.source),S=t.nodes.get(f.target);if(!g||!S){this.app.select(null);return}e.replaceChildren(q("div",{class:"d27v-dhead"},q("div",{class:"d27v-kind"},Nn(Ii[f.type].line),"Liga\xE7\xE3o"),q("h2",{},Ii[f.type].out),this.close()),q("div",{class:"d27v-dbody"},q("div",{},this.row(g,Ce[g.type].label),this.row(S,Ce[S.type].label)),q("p",{},f.origin==="semantic"?"Sugest\xE3o autom\xE1tica por semelhan\xE7a. N\xE3o \xE9 uma refer\xEAncia confirmada.":f.origin==="record"?"V\xEDnculo registrado pelo sistema.":"V\xEDnculo declarado nos dados.")));return}let n=t.nodes.get(this.app.selected);if(!n){e.hidden=!0;return}e.style.setProperty("--area",n.type==="orchestrator"?"var(--accent)":t.colorOf(n.id));let r=t.nodes.get(t.area.get(n.id)),o=t.nodes.get(n.assigneeId),a=t.adj.get(n.id),l=[];if((["agent","mission","decision","orchestrator","content","result","tool"].includes(n.type)||n.status!=="unknown")&&l.push(q("div",{class:"d27v-state"},Li(n.status,18),ge[n.status].label)),n.error&&l.push(q("p",{class:"d27v-err"},n.error)),(n.role||n.description)&&l.push(q("p",{},[n.role,n.description].filter(Boolean).join(". "))),n.type==="department"){let f=t.counts(n.id);l.push(q("p",{},`${f.agent} ${f.agent===1?"agente":"agentes"}, ${f.open} ${f.open===1?"miss\xE3o aberta":"miss\xF5es abertas"} e ${f.document} ${f.document===1?"documento":"documentos"} recebidos nos dados.`))}if(n.type==="agent"||n.type==="orchestrator"){let f=[...t.nodes.values()].filter(g=>g.assigneeId===n.id&&g.status!=="completed");l.push(q("div",{},q("h3",{},"Com este agente agora"),f.length?f.map(g=>this.row(g,[g.step,ge[g.status].label].filter(Boolean).join(", "))):q("p",{class:"d27v-empty",style:"padding:0"},"Nenhuma miss\xE3o registrada.")))}let h=[["Etapa",n.step],["\xC1rea",r&&r!==n&&r.label],["Tentativa",n.attempt],["In\xEDcio",n.startedAt&&gn(n.startedAt)],["Prazo",n.dueAt&&gn(n.dueAt)],["Atualizado",n.updatedAt&&gn(n.updatedAt)],["Custo",n.cost],["Vers\xE3o",n.version],["Temas",n.tags?.join(", ")],["ID",n.id]].filter(f=>f[1]!==void 0&&f[1]!==!1&&f[1]!==null&&f[1]!=="");o&&l.push(q("div",{},q("h3",{},"Respons\xE1vel"),this.row(o,o.role))),l.push(q("dl",{class:"d27v-facts"},h.map(([f,g])=>[q("dt",{},f),q("dd",{},String(g))]))),n.evidenceUrl&&/^https?:\/\//i.test(n.evidenceUrl)&&l.push(q("p",{},q("a",{href:n.evidenceUrl,target:"_blank",rel:"noopener noreferrer",style:"color:#8fd3ff"},"Abrir evid\xEAncia")));let p=(t.children.get(n.id)||[]).map(f=>t.nodes.get(f));if(n.type==="department"||n.type==="project")for(let f of["department","agent","document"]){let g=p.filter(S=>S.type===f);g.length&&l.push(this.group(Ce[f].plural,g.map(S=>this.row(S,f==="agent"?S.role:null))))}let d=new Map;for(let f of a){if(f.e.type==="contains"||f.e.type==="assigned_to"&&(f.other===n.assigneeId||n.type==="agent"||n.type==="orchestrator"))continue;let g=f.e.origin==="semantic"?"Sugest\xF5es autom\xE1ticas (n\xE3o confirmadas)":Ii[f.e.type][f.dir];d.has(g)||d.set(g,new Map),d.get(g).set(f.other,t.nodes.get(f.other))}if(d.size&&l.push(q("div",{class:"d27v-rel"},q("h3",{},"Liga\xE7\xF5es"),[...d].map(([f,g])=>[q("span",{},f),[...g.values()].map(S=>this.row(S))]))),n.history?.length){let f=n.history.slice().reverse(),g=this.histAll?f:f.slice(0,5);l.push(q("div",{class:"d27v-hist"},q("h3",{},"Hist\xF3rico"),q("ul",{},g.map(S=>q("li",{},q("time",{},gn(S.at)),q("span",{},S.text)))),f.length>g.length?q("button",{class:"d27v-more",type:"button",onclick:()=>{this.histAll=!0,this.drawDetail()}},`Mostrar os ${f.length} registros`):null))}let u=[],m=(f,g,S)=>{let R=this.req.get(`${n.id}|${g}`);return q("button",{class:`d27v-btn${S?" is-main":""}`,type:"button",disabled:R?.state==="pending",onclick:()=>this.request(n.id,g)},f)};(n.type==="document"||n.type==="content")&&u.push(q("button",{class:"d27v-btn is-main",type:"button",onclick:()=>this.read(n.id)},"Abrir documento")),(n.type==="mission"||n.type==="decision")&&n.status==="awaiting_approval"&&u.push(m("Aprovar","approve",!0),m("Recusar","reject")),n.type==="mission"&&u.push(q("button",{class:"d27v-btn",type:"button",onclick:()=>this.app.openTask(n.id)},"Abrir tarefa")),["mission","decision","agent"].includes(n.type)&&u.push(q("button",{class:"d27v-btn",type:"button","aria-pressed":String(this.app.flowing()),onclick:()=>this.app.viewFlow(n.id)},"Ver fluxo")),n.type==="mission"&&!["reviewing","awaiting_approval"].includes(n.status)&&u.push(m("Pedir revis\xE3o","request_review"));let v=[...this.req].filter(([f])=>f.startsWith(`${n.id}|`)).map(([,f])=>f.msg).at(-1);e.replaceChildren(q("div",{class:"d27v-dhead"},q("div",{class:"d27v-kind"},Fn(n.type,15),Ce[n.type].label),q("h2",{},n.label),this.close()),q("div",{class:"d27v-dbody",tabindex:0},l),u.length?q("div",{class:"d27v-acts"},v?q("p",{role:"status"},v):null,u):""),e.querySelector(".d27v-dbody").scrollTop=i}group(t,e){let i=q("div",{},q("h3",{},`${t} (${e.length})`),e.slice(0,6));if(e.length>6){let n=q("button",{class:"d27v-more",type:"button",onclick:()=>{n.replaceWith(...e.slice(6))}},`Mostrar mais ${e.length-6}`);i.append(n)}return i}async request(t,e){let i=`${t}|${e}`,n=(r,o)=>{this.req.set(i,{state:r,msg:o}),this.app.alive&&this.app.selected===t&&this.drawDetail()};if(!this.app.opts.onRequestAction){n("failed","Nenhum sistema conectado para receber este pedido.");return}n("pending","Enviando o pedido\u2026");try{let r=await this.app.opts.onRequestAction({id:t,action:e});r&&r.ok===!1?n("failed",r.message||"O sistema recusou o pedido."):r&&r.ok?n("sent",r.message||"Pedido recebido. O estado muda quando o sistema confirmar."):n("sent","Pedido enviado, ainda sem resposta do sistema.")}catch{n("failed","O pedido n\xE3o foi entregue. Tente de novo.")}}async read(t){let e=this.store,i=e.nodes.get(t);if(!i)return;this.app.opts.onOpenDocument?.(t),this.reader?.remove();let n=this.root.getRootNode().activeElement,r=this.readKey={},o=q("div",{class:"d27v-dbody",style:"padding:22px 28px 30px"},q("p",{},"Carregando\u2026")),a=()=>{this.reader?.remove(),this.reader=null,this.readKey=null,n?.isConnected&&n.focus?.()};this.closeReader=a;let l=q("button",{class:"d27v-ib",type:"button","aria-label":"Fechar documento",onclick:a},Dn("close"));this.reader=q("div",{class:"d27v-reader",role:"dialog","aria-modal":"true","aria-label":i.label,onclick:f=>{f.target===this.reader&&a()},onkeydown:f=>{if(f.key!=="Tab")return;let g=[...this.reader.querySelectorAll("button,a[href]")],S=g.indexOf(f.target);f.shiftKey&&S<=0?(f.preventDefault(),g.at(-1).focus()):!f.shiftKey&&S===g.length-1&&(f.preventDefault(),g[0].focus())}},q("div",{},q("div",{class:"d27v-dhead"},q("div",{class:"d27v-kind"},Fn("document",15),i.uri||i.id),q("h2",{},i.label),l),o)),this.root.append(this.reader),l.focus();let c;try{c=this.app.opts.loadDocument?await this.app.opts.loadDocument(t):i.content}catch{c=null}if(this.readKey!==r)return;let h=f=>e.nodes.has(f)?[f]:[...e.nodes.values()].filter(g=>g.type==="document"&&je(g.label)===je(f)).map(g=>g.id),p=e.adj.get(t).filter(f=>f.dir==="in"&&f.e.type==="references"),d=p.filter(f=>f.e.origin!=="semantic"),u=f=>{this.app.go(f),e.nodes.get(f)?.type==="document"?this.read(f):a()},m=c?yc(c,{resolve:h,onLink:u}):q("p",{},c===null?"O documento n\xE3o p\xF4de ser aberto agora.":"O conte\xFAdo deste documento n\xE3o foi enviado para a visualiza\xE7\xE3o.");c&&m.firstChild?.tagName==="H3"&&je(m.firstChild.textContent)===je(i.label)&&m.firstChild.remove();let v=d.map(f=>{let g=this.row(e.nodes.get(f.other),Ce[e.nodes.get(f.other).type].label),S=g.cloneNode(!0);return S.addEventListener("click",()=>u(f.other)),S});o.replaceChildren(m,q("div",{},q("h3",{},`Citado por (${v.length})`),v.length?v:q("p",{class:"d27v-empty",style:"padding:0"},"Nenhum documento ou miss\xE3o cita este.")))}drawList(){let t=this.store,e=[...t.nodes.values()].filter(l=>t.match(l.id,this.f)&&l.type!=="department"&&l.type!=="project"),i=new Map;for(let l of e){let c=t.area.get(l.id)||"";i.has(c)||i.set(c,[]),i.get(c).push(l)}let n=["orchestrator","decision","mission","agent","goal","content","result","tool","document"],r=this.list.scrollTop,o=400,a=o;this.list.replaceChildren(...[...i].map(([l,c])=>{let h=c.sort((p,d)=>n.indexOf(p.type)-n.indexOf(d.type)||p.label.localeCompare(d.label)).slice(0,Math.max(0,a));return a-=h.length,h.length?q("table",{},q("caption",{},t.nodes.get(l)?.label||"Geral"),q("thead",{},q("tr",{},["Nome","Tipo","Estado","Respons\xE1vel","Atualizado"].map(p=>q("th",{scope:"col"},p)))),q("tbody",{},h.map(p=>q("tr",{},q("td",{},q("button",{type:"button",onclick:()=>this.app.go(p.id)},p.label)),q("td",{},Ce[p.type].label),q("td",{},p.type==="document"||p.type==="goal"?"":[Li(p.status,14),ge[p.status].label]),q("td",{},t.nodes.get(p.assigneeId)?.label||""),q("td",{},p.updatedAt?gn(p.updatedAt):""))))):""}),e.length>o?q("p",{class:"d27v-empty",style:"text-align:center;padding:24px"},`Mostrando ${o} de ${e.length}. Use a busca ou os filtros.`):e.length?"":q("p",{class:"d27v-empty",style:"text-align:center;padding:24px"},"Nenhum item com estes filtros.")),this.list.scrollTop=r}toast(t){this.live.replaceChildren(q("div",{class:"d27v-toast"},t)),clearTimeout(this.tt),this.tt=setTimeout(()=>this.live.replaceChildren(),4200)}hint(t,e,i){if(!t){this.tip.hidden=!0;return}let n=t.edge,r=this.store;this.tip.textContent=`${r.nodes.get(n.source).label} \u2192 ${r.nodes.get(n.target).label}: ${Ii[n.type].out.toLowerCase()}${n.origin==="semantic"?" (sugest\xE3o)":""}`,this.tip.hidden=!1,this.tip.style.left=`${e+14}px`,this.tip.style.top=`${i+14}px`}dispose(){removeEventListener("pointermove",this.rm),removeEventListener("pointerup",this.ru),clearInterval(this.timer),clearTimeout(this.tt),this.readKey=null,this.root.removeEventListener("pointerdown",this.away)}};var xr=class{constructor(t){this.root=t,this.map=new Map,this.p={}}faces(t,e){if(this.fb=[],!this.pics)return;this.fm||=new Map;let i=new Set,n=t.view;for(let r=0;r<t.n;r++){let o=t.ids[r],a=e.nodes.get(o);if(!a||a.type!=="agent"&&a.type!=="orchestrator")continue;let l=a.type==="orchestrator",c=this.pics[l?"orchestrator":a.parentId];if(!c)continue;let h=t.project(r,{});if(!h.ok||h.a<.05||h.x<-90||h.y<-90||h.x>t.W+90||h.y>t.H+90)continue;let p=this.fm.get(o);if(!p){let v=document.createElement("div"),f=document.createElement("i");v.className="d27v-face"+(l?" is-boss":""),f.style.backgroundImage=`url("${c}")`;let g=0;for(let S of o)g=(g*31+S.charCodeAt(0))%997;l||(f.style.cssText+=`;filter:hue-rotate(${g%5*9-18}deg) brightness(${.94+g%3*.07});transform:scaleX(${g%2?-1:1})`),v.style.setProperty("--area",l?"#ffbf00":e.colorOf(o)),v.append(f),this.root.prepend(v),p={el:v,st:""},this.fm.set(o,p)}let d=!t.room&&n!=="memoria"&&["idle","disconnected"].includes(a.status)&&o!==t.hover&&o!==t.sel,u=d?Math.min(30,Math.max(16,h.r*2.2)):l?Math.min(240,Math.max(58,h.r*3.6)):Math.min(170,Math.max(n==="memoria"?20:34,h.r*5.2));i.add(o),h.r=u/3.4,u>40&&this.fb.push([h.x-u*.44,h.y-u*.44,h.x+u*.44,h.y+u*.44]),p.st!==a.status&&(p.st=a.status,p.el.dataset.st=a.status,p.el.style.setProperty("--st",ge[a.status].color));let m=t.reduced||a.status!=="running"?0:Math.sin(t.time*1.5+r)*u*.03;p.el.style.cssText+=`;display:block;width:${u.toFixed(1)}px;height:${u.toFixed(1)}px;z-index:${Math.max(0,900-Math.round(h.z*4))};opacity:${Math.min(1,h.a*(d?.62:1)).toFixed(2)};transform:translate3d(${(h.x-u/2).toFixed(1)}px,${(h.y-u/2+m).toFixed(1)}px,0)`,p.el.classList.toggle("is-sel",o===t.sel||o===t.hover)}for(let[r,o]of this.fm)i.has(r)||(o.el.style.display="none")}clear(){this.fm?.forEach(t=>t.el.remove()),this.fm?.clear(),this.map.forEach(t=>t.el.remove()),this.map.clear()}make(t,e,i){let n=document.createElement("div");n.className=`d27v-label is-${e.type}`,n.style.setProperty("--area",i.colorOf(t));let r=document.createElement("span");r.className="d27v-label-name",r.textContent=e.label,n.append(r);let o=document.createElement("span");o.className="d27v-label-sub",n.append(o),this.root.append(n);let a={el:n,a:r,b:o,w:0,h:0,key:""};return this.map.set(t,a),a}sub(t,e,i){if(t.type==="department"){if(this.small)return"";this.rev!==e.rev&&(this.rev=e.rev,this.cnt=new Map),this.cnt.has(t.id)||this.cnt.set(t.id,e.counts(t.id));let n=this.cnt.get(t.id),r=[];return n.agent&&r.push(`${n.agent} ${n.agent===1?"agente":"agentes"}`),n.open&&r.push(`${n.open} ${n.open===1?"miss\xE3o":"miss\xF5es"}`),n.awaiting&&r.push(`${n.awaiting} a decidir`),r.join(", ")}return t.type==="orchestrator"?ge[t.status].label:t.type==="agent"?i?[t.role,ge[t.status].label].filter(Boolean).join(", "):"":t.type==="mission"||t.type==="decision"?i?[t.step,ge[t.status].label].filter(Boolean).join(", "):"":i&&t.type!=="project"?Ce[t.type].label:""}update(t,e){this.faces(t,e);let{lod:i,view:n}=t,r=t.ambient,o=t.sel,a=t.near,l=[];this.small=t.W<560;for(let p=0;p<t.n;p++){if(!t.pass[p])continue;let d=t.ids[p],u=e.nodes.get(d);if(!u)continue;let m=0,v=a&&a.has(d);if(d===o?m=100:d===t.hover?m=99:t.room&&(u.type==="department"||u.type==="orchestrator")?m=0:u.type==="orchestrator"?m=60:u.type==="department"?m=55:u.type==="project"?m=n==="memoria"||(e.children.get(d)||[]).some(g=>e.nodes.get(g).type==="orchestrator")?0:40:n!=="memoria"&&!t.room&&!a&&u.type!=="decision"||t.room&&(t.fx[p*4]<.3||u.type==="department")?m=0:t.room&&!a?m=u.type==="agent"?45:u.type==="decision"||u.type==="mission"?40:u.type==="document"?18:24:r?m=0:v&&a.size<60?m=u.type==="document"?n==="memoria"||i.a>.2?28:0:45:a?m=0:u.type==="agent"?m=n==="memoria"?i.a>.4?22:0:i.a>.3?30:0:u.type==="decision"?m=i.a>.15?32:0:u.type==="mission"?m=i.a>.7?24:0:u.type==="goal"?m=i.a>.4?20:0:m=i.b>(n==="memoria"?.1:.45)?12:0,!m)continue;let f=t.project(p,{});!f.ok||f.x<-40||f.y<0||f.x>t.W+40||f.y>t.H+20||!r&&t.inset.l>200&&(f.x<t.inset.l-20||f.x>t.W-t.inset.r+30)||l.push({id:d,n:u,p:f,pr:m-f.z*.001})}l.sort((p,d)=>d.pr-p.pr);let c=t.room?[...this.fb||[]]:[],h=new Set;for(let p of l){if(h.size>70)break;let{n:d,p:u,id:m}=p,v=this.map.get(m)||this.make(m,d,e),f=m===o||m===t.hover||d.type!=="document"&&(!!t.room||i.b>.35),g=this.sub(d,e,f),S=`${d.label}|${g}|${d.status}`;v.key!==S&&(v.key=S,v.a.textContent=d.label,["agent","mission","decision","orchestrator"].includes(d.type)&&d.status!=="idle"&&v.a.prepend(Li(d.status,12)),v.b.textContent=g,v.el.style.display="block",v.w=v.el.offsetWidth,v.h=v.el.offsetHeight);let R=d.type==="department"||d.type==="orchestrator"||d.type==="project",A,w,y=!1,x=this.pics&&(d.type==="agent"||d.type==="orchestrator")?(d.type==="agent"?Math.min(85,Math.max(n==="memoria"?10:17,u.r*2.6)):Math.min(120,Math.max(29,u.r*1.8)))+6:u.r*(d.type==="orchestrator"?3.05:d.type==="department"?n==="orbital"?1.35:1.9:1.7)+5;for(let[M,C]of R?[[-v.w/2,x],[-v.w/2,-x-v.h]]:[[x,-9],[-x-v.w,-9],[-v.w/2,x],[-v.w/2,-x-v.h]])if(A=u.x+M,w=u.y+C,y=!c.some(T=>A<T[2]+4&&A+v.w>T[0]-4&&w<T[3]+1&&w+v.h>T[1]-1),y)break;!y&&p.pr<90||(c.push([A,w,A+v.w,w+v.h]),h.add(m),v.el.style.display="block",v.el.style.transform=`translate3d(${A.toFixed(1)}px,${w.toFixed(1)}px,0)`,v.el.classList.toggle("is-sel",m===o),v.el.style.opacity=Math.min(1,a&&!a.has(m)?.4:1))}for(let[p,d]of this.map)h.has(p)||(e.nodes.has(p)?d.el.style.display="none":(d.el.remove(),this.map.delete(p)))}};var Mc=`@font-face{font-family:D27 Saira;src:url(data:font/woff2;base64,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) format("woff2");font-weight:100 900;font-display:swap}@font-face{font-family:D27 Texto;src:url(data:font/woff2;base64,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) format("woff2");font-weight:400 700;font-display:swap}.d27v{--accent:#ffbf00;--bg:#04090c;--panel:rgba(8,15,19,.95);--panel2:#101b20;--line:rgba(150,190,202,.16);--line2:rgba(150,190,202,.3);--txt:#e6eff1;--mut:#9db0b6;--ui:"D27 Saira","Segoe UI",sans-serif;--body:"D27 Texto","Segoe UI",sans-serif;--ease:cubic-bezier(.2,.7,.2,1);position:relative;width:100%;height:100%;min-height:320px;overflow:hidden;background:var(--bg);color:var(--txt);font:400 14px/1.45 var(--body);-webkit-font-smoothing:antialiased;color-scheme:dark;container-type:size}.d27v *,.d27v *:before{box-sizing:border-box}.d27v [hidden]{display:none!important}:where(.d27v) :where(h2,h3,p,ul,dl,dd){margin:0;padding:0}:where(.d27v) ul{list-style:none}.d27v button,.d27v select,.d27v input{font:inherit;color:inherit}.d27v button{background:none;border:0;padding:0;cursor:pointer;text-align:left}.d27v :focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}.d27v-canvas{display:block;width:100%;height:100%;touch-action:none;outline-offset:-3px!important;cursor:grab}.d27v-canvas:active{cursor:grabbing}.d27v-canvas.is-hit{cursor:pointer}.d27v-map{position:absolute;inset:0;overflow:hidden}.d27v-labels{z-index:0;isolation:isolate;position:absolute;inset:0;pointer-events:none;overflow:hidden}.d27v-label{position:absolute;left:0;top:0;white-space:nowrap;font-family:var(--ui);text-shadow:0 0 3px #04090c,0 0 9px #04090c,0 1px 2px #04090c;will-change:transform}.d27v-label span{display:block}.d27v-label-name{font-size:13px;line-height:18px;font-weight:450;color:#dbe8eb}.d27v-label .d27v-si{margin:0 5px -1.5px 0}.d27v-label-sub{font-size:12px;line-height:15px;color:#a9bcc2}.is-department{text-align:center}.is-department .d27v-label-name{font-size:17px;line-height:22px;font-weight:560;color:color-mix(in srgb,var(--area) 38%,#fff)}.is-project,.is-orchestrator{text-align:center}.is-orchestrator .d27v-label-name{font-size:17px;line-height:22px;font-weight:600;color:#ffe7a6}.is-project .d27v-label-name{font-size:14px;font-weight:500;color:#b9ccd2}.is-document .d27v-label-name{font-size:12.5px;color:#c3d3d8}.d27v-label.is-sel .d27v-label-name{color:#fff;font-weight:650}.d27v-top{position:absolute;left:0;right:0;top:0;height:64px;display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:20px;padding:0 24px;background:linear-gradient(#04090ce6,#04090c00);pointer-events:none}.d27v-top>*{pointer-events:auto}.d27v-brand{display:flex;align-items:center;gap:12px;min-width:0}.d27v-mark{font:750 19px/1 var(--ui);letter-spacing:-.02em;color:#0b0d0e;background:var(--accent);padding:7px 8px 6px;border-radius:7px}.d27v-brand select{appearance:none;background:none;border:0;font:500 16px var(--ui);padding:6px 4px;border-radius:6px;cursor:pointer;max-width:220px;text-overflow:ellipsis}.d27v option{background:#101b20;color:var(--txt)}.d27v-views{display:flex;gap:2px;padding:3px;border:1px solid var(--line);border-radius:10px;background:var(--panel)}.d27v-views button{font:500 15px var(--ui);padding:7px 18px;border-radius:7px;color:var(--mut);transition:background .2s,color .2s}.d27v-views button:hover{color:var(--txt)}.d27v-views button[aria-pressed=true]{background:#1c2b31;color:#fff}.d27v-right{display:flex;justify-content:flex-end;align-items:center;gap:18px;white-space:nowrap}.d27v-demo{font:600 12px var(--ui);letter-spacing:.02em;color:#ffd968;border:1px solid #ffbf0066;background:#1d1804e6;border-radius:6px;padding:5px 9px}.d27v-conn{display:flex;align-items:center;gap:7px;color:var(--mut);font-size:13px}.d27v-clock{font:500 18px var(--ui);font-variant-numeric:tabular-nums}.d27v-side{position:absolute;left:24px;top:76px;bottom:calc(24px + var(--bottom,0px));width:300px;display:flex;flex-direction:column;gap:12px;pointer-events:none}.d27v-side>*{pointer-events:auto}.d27v-box{background:var(--panel);border:1px solid var(--line);border-radius:12px}.d27v-searchrow{display:flex;gap:8px;position:relative;z-index:3}.d27v-search{flex:1;display:flex;align-items:center;gap:9px;height:44px;padding:0 12px;color:var(--mut);min-width:0}.d27v-search:focus-within{border-color:var(--accent)}.d27v-search input{flex:1;min-width:0;background:none;border:0;outline:0!important;height:100%;color:var(--txt);font-size:15px}.d27v-search input::placeholder{color:#8a9da3}.d27v-ib{width:44px;height:44px;display:grid!important;place-items:center;color:#c4d3d7;border-radius:9px;transition:background .18s,color .18s;flex:none;position:relative}.d27v-ib:hover{background:#18262c;color:#fff}.d27v-ib[aria-pressed=true],.d27v-ib[aria-expanded=true]{color:var(--accent)}.d27v-ib:disabled{opacity:.35;cursor:default}.d27v-badge{position:absolute;right:5px;top:4px;min-width:16px;height:16px;border-radius:8px;background:var(--accent);color:#0b0d0e;font:700 11px/16px var(--ui);text-align:center;padding:0 4px}.d27v-pop{position:absolute;top:50px;left:0;right:0;max-height:min(560px,70cqh);overflow:auto;padding:6px;background:#0b1418;border-color:var(--line2);box-shadow:0 18px 50px #000a}.d27v-lists{flex:1;min-height:0;overflow:auto;padding:4px 0 8px;scrollbar-width:thin;scrollbar-color:#2a3d44 transparent}.d27v-tabs{display:none}.d27v-sec h3{font:560 15px var(--ui);padding:14px 16px 6px;display:flex;justify-content:space-between}.d27v-sec h3 span{color:var(--mut);font-weight:450;font-variant-numeric:tabular-nums}.d27v-row{display:grid!important;grid-template-columns:18px 1fr auto;gap:2px 9px;align-items:start;width:100%;padding:8px 16px!important;min-height:44px;transition:background .15s}.d27v-row:hover{background:#15232999}.d27v-row[aria-current=true]{background:#1a2a30}.d27v-row>svg{margin-top:3px}.d27v-row b{font-weight:500;line-height:1.35;overflow-wrap:anywhere}.d27v-row small{grid-column:2/4;font-size:12.5px;color:var(--mut)}.d27v-row time,.d27v-row em{font-style:normal;font-size:12.5px;color:var(--mut);font-variant-numeric:tabular-nums;padding-top:1px;white-space:nowrap}.d27v-empty{padding:4px 16px 12px;color:var(--mut)}.d27v-filters{padding:14px 14px 12px;display:grid;gap:12px}.d27v-filters label{display:grid;gap:5px;font-size:13px;color:var(--mut)}.d27v-filters label.is-check{grid-template-columns:20px 1fr;align-items:center;color:var(--txt);min-height:32px}.d27v-filters input[type=checkbox]{accent-color:var(--accent);width:17px;height:17px;margin:0}.d27v-filters select{height:38px;background:var(--panel2);border:1px solid var(--line);border-radius:8px;padding:0 9px;color:var(--txt)}.d27v-chips{display:flex;flex-wrap:wrap;gap:6px}.d27v-chips button{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:7px;padding:5px 9px;font-size:13px;color:#c2d1d6;min-height:32px}.d27v-chips button[aria-pressed=true]{border-color:var(--accent);color:#fff;background:#2a2304}.d27v-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:13px;color:var(--mut)}.d27v-btn{border:1px solid var(--line2)!important;border-radius:8px!important;padding:9px 14px!important;font:520 14px var(--ui)!important;min-height:40px;text-align:center!important;transition:background .18s,border-color .18s}.d27v-btn:hover{background:#1a2a30;border-color:#6d8890!important}.d27v-btn.is-main{background:var(--accent);border-color:var(--accent)!important;color:#0b0d0e}.d27v-btn.is-main:hover{background:color-mix(in srgb,var(--accent) 86%,#fff)}.d27v-btn:disabled{opacity:.5;cursor:default}.d27v-tools{position:absolute;left:50%;transform:translate(-50%);bottom:calc(20px + var(--bottom,0px));display:flex;padding:3px}.d27v-tools hr{width:1px;height:24px;border:0;background:var(--line);margin:auto 4px}.d27v-legend{position:absolute;left:50%;transform:translate(-50%);bottom:calc(80px + var(--bottom,0px));width:min(620px,calc(100% - 32px));padding:18px 20px;background:#0b1418;border-color:var(--line2);display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:18px;box-shadow:0 18px 50px #000a;z-index:5;max-height:calc(100% - 100px);overflow:auto}.d27v-legend h3{font:560 15px var(--ui);margin-bottom:8px}.d27v-legend li{display:flex;align-items:center;gap:10px;padding:3px 0;font-size:13.5px;color:#c9d7db}.d27v-legend li svg{flex:none}.d27v-detail{position:absolute;right:24px;top:76px;bottom:calc(24px + var(--bottom,0px));width:372px;display:flex;flex-direction:column;overflow:hidden;animation:d27v-in .35s var(--ease)}@keyframes d27v-in{0%{opacity:0;transform:translate(14px)}}.d27v-dhead{padding:16px 12px 14px 20px;display:grid;grid-template-columns:1fr auto;gap:4px 8px;border-bottom:1px solid var(--line)}.d27v-dhead h2{font:600 21px/1.22 var(--ui);overflow-wrap:anywhere}.d27v-kind{display:flex;align-items:center;gap:7px;font-size:13px;color:var(--mut)}.d27v-kind svg{color:var(--area)}.d27v-dhead .d27v-ib{grid-column:2;grid-row:1/3;margin-top:-6px}.d27v-dbody{overflow:auto;padding:16px 20px 20px;display:grid;gap:18px;align-content:start;scrollbar-width:thin;scrollbar-color:#2a3d44 transparent;flex:1}.d27v-state{display:flex;align-items:center;gap:9px;font:520 15px var(--ui)}.d27v-dbody>p{color:#c9d7db;max-width:60ch}.d27v-err{color:#ffb3ae!important;border:1px solid #f2544f55;background:#2a0f0e;border-radius:8px;padding:9px 12px}.d27v-facts{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;font-size:13.5px}.d27v-facts dt{color:var(--mut)}.d27v-facts dd{overflow-wrap:anywhere;font-variant-numeric:tabular-nums}.d27v-dbody h3{font:560 14.5px var(--ui);margin-bottom:4px}.d27v-dbody .d27v-row{padding:7px 0!important;grid-template-columns:18px 1fr auto}.d27v-dbody .d27v-row:hover{background:none}.d27v-dbody .d27v-row:hover b{color:#fff;text-decoration:underline;text-underline-offset:3px}.d27v-rel>span{display:block;font-size:13px;color:var(--mut);padding-top:7px}.d27v-hist li{display:grid;grid-template-columns:92px 1fr;gap:10px;padding:4px 0;font-size:13.5px}.d27v-hist time{color:var(--mut);font-variant-numeric:tabular-nums}.d27v-acts{display:flex;flex-wrap:wrap;gap:8px;padding:14px 20px;border-top:1px solid var(--line)}.d27v-acts p{flex-basis:100%;font-size:13px;color:#c9d7db}.d27v-more{color:var(--accent)!important;font-size:13.5px!important;padding:8px 0!important}.d27v-reader{position:absolute;inset:0;background:#02060899;display:grid;place-items:center;z-index:20;padding:24px}.d27v-reader>div{width:min(780px,100%);max-height:100%;background:#0c1519;border:1px solid var(--line2);border-radius:14px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 90px #000c}.d27v-md{font-size:16px;line-height:1.62;max-width:66ch;display:grid;gap:12px}.d27v-md h3,.d27v-md h4,.d27v-md h5{font:600 21px/1.25 var(--ui);margin:6px 0 0}.d27v-md h4{font-size:17.5px}.d27v-md ul,.d27v-md ol{padding-left:22px;list-style:disc}.d27v-md ol{list-style:decimal}.d27v-md li.is-check{list-style:none;margin-left:-20px}.d27v-md a,.d27v-wikilink{color:#8fd3ff!important;text-decoration:underline;text-underline-offset:3px}.d27v-wikilink.is-broken{color:var(--mut)!important;text-decoration-style:dotted}.d27v-md pre{overflow:auto;background:#050b0e;padding:12px;border-radius:8px}.d27v-md blockquote{margin:0;padding:10px 14px;background:#111d22;border-radius:8px}.d27v-tablewrap{overflow:auto}.d27v-md td,.d27v-md th{border-bottom:1px solid var(--line);padding:6px 12px 6px 0;text-align:left}.d27v-list{position:absolute;inset:0;overflow:auto;background:var(--bg)}.d27v-list table{width:100%;border-collapse:collapse;max-width:1100px;margin:0 auto}.d27v-list caption{text-align:left;font:600 18px var(--ui);padding:22px 0 8px}.d27v-list th{font-weight:500;color:var(--mut);font-size:13px;text-align:left;padding:6px 12px 6px 0;border-bottom:1px solid var(--line)}.d27v-list td{padding:4px 12px 4px 0;border-bottom:1px solid #96beca14;font-size:14px;vertical-align:middle}.d27v-list td button{min-height:36px;font-weight:500}.d27v-list td button:hover{text-decoration:underline;text-underline-offset:3px}.d27v-list td svg{vertical-align:-2px;margin-right:7px}.d27v-note{position:absolute;left:50%;transform:translate(-50%);top:74px;z-index:6;padding:9px 14px;font-size:13.5px;max-width:calc(100% - 32px)}.d27v-toast{position:absolute;left:50%;bottom:calc(84px + var(--bottom,0px));transform:translate(-50%);background:#e6eff1;color:#0a1114;padding:11px 16px;border-radius:9px;font-weight:500;z-index:30;max-width:calc(100% - 32px);animation:d27v-up .3s var(--ease)}@keyframes d27v-up{0%{opacity:0;transform:translate(-50%,10px)}}.d27v-tip{position:absolute;pointer-events:none;background:#0b1418;border:1px solid var(--line2);border-radius:7px;padding:5px 9px;font-size:13px;z-index:4;white-space:nowrap}.d27v-exit{position:absolute;right:20px;top:20px;z-index:9;background:var(--panel)!important;opacity:0;transition:opacity .3s}.d27v-exit.is-on,.d27v-exit:focus-visible{opacity:1}.d27v-amb{position:absolute;left:36px;bottom:calc(32px + var(--bottom,0px));display:grid;gap:8px;justify-items:start}.d27v-amb .d27v-clock{font-size:56px;font-weight:300;line-height:1}.d27v.is-ambiente :is(.d27v-top,.d27v-side,.d27v-tools,.d27v-detail,.d27v-legend,.d27v-tip){display:none}.d27v:not(.is-ambiente) :is(.d27v-exit,.d27v-amb){display:none}.d27v.is-compact .d27v-side{width:264px;left:16px}.d27v.is-compact .d27v-detail{width:330px;right:16px}.d27v.is-compact .d27v-top{padding:0 16px;gap:12px}.d27v.is-compact .d27v-conn span{display:none}.d27v.is-compact .d27v-views button{padding:7px 13px}.d27v.is-stack:not(.is-ambiente) .d27v-map{inset:112px 0 auto;height:calc(52% - 112px)}.d27v.is-stack .d27v-top{height:112px;grid-template-columns:1fr auto;grid-template-rows:56px 48px;gap:0 12px;padding:4px 16px;background:var(--bg)}.d27v.is-stack .d27v-views{grid-row:2;grid-column:1/3;justify-self:stretch}.d27v.is-stack .d27v-views button{flex:1;text-align:center;padding:8px 4px}.d27v.is-stack .d27v-right{gap:12px}.d27v.is-stack .d27v-side,.d27v.is-stack .d27v-detail{left:0;right:0;width:auto;top:52%;bottom:var(--bottom,0px)}.d27v.is-stack .d27v-side{padding:12px 16px 0;gap:10px;background:var(--bg);border-top:1px solid var(--line)}.d27v.is-stack .d27v-detail{border-radius:0;border-width:1px 0 0;background:#081014;z-index:4;animation-name:d27v-up2}@keyframes d27v-up2{0%{opacity:0;transform:translateY(14px)}}.d27v.is-phone .d27v-tabs{display:flex;gap:4px}.d27v.is-stack .d27v-tabs button{flex:1;text-align:center;font:500 14.5px var(--ui);padding:10px 4px;border-radius:8px;color:var(--mut)}.d27v.is-stack .d27v-tabs button[aria-selected=true]{background:#1c2b31;color:#fff}.d27v.is-stack .d27v-lists{background:none;border:0;padding:0}.d27v.is-stack .d27v-lists{columns:2;column-gap:28px}.d27v.is-stack .d27v-sec{break-inside:auto}.d27v.is-stack .d27v-sec h3{padding:12px 4px 6px}.d27v.is-stack .d27v-sec .d27v-row{break-inside:avoid}.d27v.is-phone .d27v-lists{columns:1}.d27v.is-phone .d27v-lists .d27v-sec{display:none}.d27v.is-phone .d27v-lists .d27v-sec.is-tab{display:block}.d27v.is-phone .d27v-sec h3{display:none}.d27v.is-stack .d27v-sec .d27v-row{padding:10px 4px!important;border-bottom:1px solid #96beca14}.d27v.is-stack .d27v-pop{max-height:36cqh}.d27v.is-stack .d27v-tools{left:auto;right:12px;transform:none;top:calc(52% - 62px);bottom:auto}.d27v.is-stack .d27v-legend{bottom:auto;top:120px;z-index:15}.d27v.is-stack .d27v-toast{bottom:calc(24px + var(--bottom,0px))}.d27v.is-stack .d27v-list{padding:0 16px 70px}.d27v:not(.is-stack) .d27v-list{padding:76px 400px 90px 350px}.d27v.is-phone .d27v-right .d27v-demo{position:absolute;left:12px;top:120px;font-size:11.5px;padding:4px 7px}.d27v.is-phone .is-department .d27v-label-name,.d27v.is-phone .is-orchestrator .d27v-label-name{font-size:14px;line-height:18px}.d27v.is-phone .d27v-conn,.d27v.is-phone .d27v-tools .is-opt{display:none!important}.d27v.is-phone .d27v-brand select{max-width:190px;font-size:15px}.d27v.is-phone .d27v-clock{font-size:15px}.d27v.is-phone .d27v-list :is(td,th):nth-child(n+4){display:none}.d27v.is-phone .d27v-reader{padding:0}.d27v.is-phone .d27v-reader>div{height:100%;border-radius:0;border:0}.d27v.is-phone .d27v-amb .d27v-clock{font-size:44px}@media(prefers-reduced-motion:reduce){.d27v *{animation:none!important;transition:none!important}}.d27v.is-still *{animation:none!important;transition:none!important}.d27v-face{position:absolute;left:0;top:0;border-radius:50%;box-sizing:border-box;border:1.5px solid color-mix(in srgb,var(--area) 70%,#fff 10%);background:#04080b;box-shadow:0 0 14px -2px var(--area),0 6px 16px -4px #000;will-change:transform}.d27v-face i{display:block;width:100%;height:100%;border-radius:50%;background-size:cover;background-position:50% 20%}.d27v-face:after{content:"";position:absolute;right:4%;bottom:4%;width:20%;height:20%;min-width:8px;min-height:8px;border-radius:50%;background:var(--st);box-shadow:0 0 0 2px #04080b}.d27v-face[data-st=idle] i,.d27v-face[data-st=disconnected] i{opacity:.55}.d27v-face[data-st=disconnected] i{filter:grayscale(1)!important}.d27v-face[data-st=idle]:after{display:none}.d27v-face.is-boss{border-width:2px;border-color:#ffce4a}.d27v-face.is-sel{border-color:#fff;box-shadow:0 0 26px 0 var(--area)}.d27v-label{z-index:950}.d27v-rooms{position:absolute;left:50%;transform:translate(-50%);bottom:calc(76px + var(--bottom,0px));display:flex;gap:2px;padding:4px;max-width:calc(100% - 24px);overflow:auto;scrollbar-width:none;touch-action:none;user-select:none}.d27v-rooms[hidden]{display:none}.d27v-rooms button{display:flex;align-items:center;gap:7px;height:40px;padding:0 14px;border-radius:9px;font:540 14px/1 var(--ui);color:#a9bcc2;white-space:nowrap;flex:none}.d27v-rooms button:hover{background:#1b282f;color:#e8f0f2}.d27v-rooms [data-s]{font-size:22px;padding:0 12px 3px}.d27v-rooms [aria-pressed=true]{color:#fff;background:color-mix(in srgb,var(--area,#6b828c) 26%,#131d23);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--area,#8fa6af) 60%,transparent)}.d27v-rooms i{font-style:normal;font-size:12px;min-width:18px;height:18px;line-height:18px;padding:0 5px;border-radius:9px;text-align:center;background:#2a3a43;color:#dbe8eb}.d27v-rooms i.is-voce{background:var(--accent);color:#161002}.d27v.is-ambiente .d27v-rooms{display:none}.d27v.is-stack .d27v-rooms{bottom:auto;top:calc(52% - 116px)}.d27v.is-stack .d27v-rooms button{padding:0 10px;font-size:13px}.d27v-ib[aria-pressed=true]{color:var(--accent)}
`;var on={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},an={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Jc=0,al=1,Qc=2;var Xs=1,jc=2,hs=3,ln=0,Ie=1,Ye=2,Vi=0,us=1,Ys=2,ll=3,cl=4,Mo=5;var Tn=100,$c=101,th=102,eh=103,ih=104,So=200,ds=201,nh=202,sh=203,hl=204,Zs=205,rh=206,oh=207,ah=208,lh=209,ch=210,hh=211,uh=212,dh=213,fh=214,Yr=0,Zr=1,Kr=2,Jn=3,Jr=4,Qr=5,jr=6,$r=7,ul=0,ph=1,mh=2,hi=0,dl=1,fl=2,pl=3,ml=4,gl=5,xl=6,vl=7;var yl=300,Hi=301,cn=302,Ks=303,Js=304,Qn=1e3,Ai=1001,to=1002,fe=1003,wo=1004;var _l=1005;var Xe=1006,gh=1007;var Rn=1008;var ri=1009,bl=1010,Ml=1011,fs=1012,Ao=1013,_i=1014,Je=1015,Me=1016,Eo=1017,To=1018,Cn=1020,Sl=35902,wl=35899,Al=1021,El=1022,oi=1023,Ti=1026,Ri=1027,Tl=1028,Ro=1029,hn=1030,Co=1031;var Po=1033,Qs=33776,js=33777,$s=33778,tr=33779,Io=35840,Lo=35841,Do=35842,No=35843,Fo=36196,Uo=37492,Oo=37496,Bo=37488,zo=37489,er=37490,ko=37491,Vo=37808,Ho=37809,Go=37810,Wo=37811,qo=37812,Xo=37813,Yo=37814,Zo=37815,Ko=37816,Jo=37817,Qo=37818,jo=37819,$o=37820,ta=37821,ea=36492,ia=36494,na=36495,sa=36283,ra=36284,ir=36285,oa=36286;var Ps=2300,eo=2301,qr=2302,tl=2303,el=2400,il=2401,nl=2402;var xh=3200;var Rl=0,vh=1,Gi="",ei="srgb",Mn="srgb-linear",Is="linear",jt="srgb";var Xr=7680;var yh=519,_h=512,bh=513,Mh=514,Cl=515,Sh=516,wh=517,Pl=518,Il=519,Ah=35044,aa=35048;var nr="300 es",ci=2e3,Ls=2001;function id(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}var nd={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(nd.Float16Array=Float16Array);function sd(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Ds(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Eh(){let s=Ds("canvas");return s.style.display="block",s}var Sc={},jn=null;function Ll(...s){let t="THREE."+s.shift();jn?jn("log",t,...s):console.log(t,...s)}function Th(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ft(...s){s=Th(s);let t="THREE."+s.shift();if(jn)jn("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function Nt(...s){s=Th(s);let t="THREE."+s.shift();if(jn)jn("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function Ei(...s){let t=s.join(" ");t in Sc||(Sc[t]=!0,Ft(...s))}function Rh(s,t,e){return new Promise(function(i,n){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:n();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:i()}}setTimeout(r,e)})}var Ch={[Yr]:Yr,[Kr]:jr,[Jr]:Jr,[Jn]:Qr,[Zr]:Zr,[jr]:Kr,[$r]:$r,[Qr]:Jn},vi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let r=n.indexOf(e);r!==-1&&n.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let r=0,o=n.length;r<o;r++)n[r].call(this,t);t.target=null}}},ze=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],wc=1234567,Rs=Math.PI/180,$n=180/Math.PI;function ps(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(ze[s&255]+ze[s>>8&255]+ze[s>>16&255]+ze[s>>24&255]+"-"+ze[t&255]+ze[t>>8&255]+"-"+ze[t>>16&15|64]+ze[t>>24&255]+"-"+ze[e&63|128]+ze[e>>8&255]+"-"+ze[e>>16&255]+ze[e>>24&255]+ze[i&255]+ze[i>>8&255]+ze[i>>16&255]+ze[i>>24&255]).toLowerCase()}function Gt(s,t,e){return Math.max(t,Math.min(e,s))}function Dl(s,t){return(s%t+t)%t}function rd(s,t,e,i,n){return i+(s-t)*(n-i)/(e-t)}function od(s,t,e){return s!==t?(e-s)/(t-s):0}function Cs(s,t,e){return(1-e)*s+e*t}function ad(s,t,e,i){return Cs(s,t,1-Math.exp(-e*i))}function ld(s,t=1){return t-Math.abs(Dl(s,t*2)-t)}function cd(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function hd(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function ud(s,t){return s+Math.floor(Math.random()*(t-s+1))}function dd(s,t){return s+Math.random()*(t-s)}function fd(s){return s*(.5-Math.random())}function pd(s){s!==void 0&&(wc=s);let t=wc+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function md(s){return s*Rs}function gd(s){return s*$n}function xd(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function vd(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function sr(s){return Math.pow(2,Math.floor(Math.log2(s)))}function yd(s,t,e,i,n){let r=Math.cos,o=Math.sin,a=r(e/2),l=o(e/2),c=r((t+i)/2),h=o((t+i)/2),p=r((t-i)/2),d=o((t-i)/2),u=r((i-t)/2),m=o((i-t)/2);switch(n){case"XYX":s.set(a*h,l*p,l*d,a*c);break;case"YZY":s.set(l*d,a*h,l*p,a*c);break;case"ZXZ":s.set(l*p,l*d,a*h,a*c);break;case"XZX":s.set(a*h,l*m,l*u,a*c);break;case"YXY":s.set(l*u,a*h,l*m,a*c);break;case"ZYZ":s.set(l*m,l*u,a*h,a*c);break;default:Ft("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function Nl(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ph(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Nl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Ih(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Nl(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var Fl={DEG2RAD:Rs,RAD2DEG:$n,generateUUID:ps,clamp:Gt,euclideanModulo:Dl,mapLinear:rd,inverseLerp:od,lerp:Cs,damp:ad,pingpong:ld,smoothstep:cd,smootherstep:hd,randInt:ud,randFloat:dd,randFloatSpread:fd,seededRandom:pd,degToRad:md,radToDeg:gd,isPowerOfTwo:xd,ceilPowerOfTwo:vd,floorPowerOfTwo:sr,setQuaternionFromProperEuler:yd,normalize:Ih,denormalize:Ph},wt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Gt(this.x,t.x,e.x),this.y=Gt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Gt(this.x,t,e),this.y=Gt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Gt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Gt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*i-o*n+t.x,this.y=r*n+o*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ni=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,r,o,a){let l=i[n+0],c=i[n+1],h=i[n+2],p=i[n+3],d=r[o+0],u=r[o+1],m=r[o+2],v=r[o+3];if(p!==v||l!==d||c!==u||h!==m){let f=l*d+c*u+h*m+p*v;f<0&&(d=-d,u=-u,m=-m,v=-v,f=-f);let g=1-a;if(f<.9995){let S=Math.acos(f),R=Math.sin(S);g=Math.sin(g*S)/R,a=Math.sin(a*S)/R,l=l*g+d*a,c=c*g+u*a,h=h*g+m*a,p=p*g+v*a}else{l=l*g+d*a,c=c*g+u*a,h=h*g+m*a,p=p*g+v*a;let S=1/Math.sqrt(l*l+c*c+h*h+p*p);l*=S,c*=S,h*=S,p*=S}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=p}static multiplyQuaternionsFlat(t,e,i,n,r,o){let a=i[n],l=i[n+1],c=i[n+2],h=i[n+3],p=r[o],d=r[o+1],u=r[o+2],m=r[o+3];return t[e]=a*m+h*p+l*u-c*d,t[e+1]=l*m+h*d+c*p-a*u,t[e+2]=c*m+h*u+a*d-l*p,t[e+3]=h*m-a*p-l*d-c*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,r=t._z,o=t._order,a=Math.cos,l=Math.sin,c=a(i/2),h=a(n/2),p=a(r/2),d=l(i/2),u=l(n/2),m=l(r/2);switch(o){case"XYZ":this._x=d*h*p+c*u*m,this._y=c*u*p-d*h*m,this._z=c*h*m+d*u*p,this._w=c*h*p-d*u*m;break;case"YXZ":this._x=d*h*p+c*u*m,this._y=c*u*p-d*h*m,this._z=c*h*m-d*u*p,this._w=c*h*p+d*u*m;break;case"ZXY":this._x=d*h*p-c*u*m,this._y=c*u*p+d*h*m,this._z=c*h*m+d*u*p,this._w=c*h*p-d*u*m;break;case"ZYX":this._x=d*h*p-c*u*m,this._y=c*u*p+d*h*m,this._z=c*h*m-d*u*p,this._w=c*h*p+d*u*m;break;case"YZX":this._x=d*h*p+c*u*m,this._y=c*u*p+d*h*m,this._z=c*h*m-d*u*p,this._w=c*h*p-d*u*m;break;case"XZY":this._x=d*h*p-c*u*m,this._y=c*u*p-d*h*m,this._z=c*h*m+d*u*p,this._w=c*h*p+d*u*m;break;default:Ft("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],r=e[8],o=e[1],a=e[5],l=e[9],c=e[2],h=e[6],p=e[10],d=i+a+p;if(d>0){let u=.5/Math.sqrt(d+1);this._w=.25/u,this._x=(h-l)*u,this._y=(r-c)*u,this._z=(o-n)*u}else if(i>a&&i>p){let u=2*Math.sqrt(1+i-a-p);this._w=(h-l)/u,this._x=.25*u,this._y=(n+o)/u,this._z=(r+c)/u}else if(a>p){let u=2*Math.sqrt(1+a-i-p);this._w=(r-c)/u,this._x=(n+o)/u,this._y=.25*u,this._z=(l+h)/u}else{let u=2*Math.sqrt(1+p-i-a);this._w=(o-n)/u,this._x=(r+c)/u,this._y=(l+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Gt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+o*a+n*c-r*l,this._y=n*h+o*l+r*a-i*c,this._z=r*h+o*c+i*l-n*a,this._w=o*h-i*a-n*l-r*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,r=t._z,o=t._w,a=this.dot(t);a<0&&(i=-i,n=-n,r=-r,o=-o,a=-a);let l=1-e;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+r*e,this._w=this._w*l+o*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),r=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Ac.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Ac.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[3]*i+r[6]*n,this.y=r[1]*e+r[4]*i+r[7]*n,this.z=r[2]*e+r[5]*i+r[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=t.elements,o=1/(r[3]*e+r[7]*i+r[11]*n+r[15]);return this.x=(r[0]*e+r[4]*i+r[8]*n+r[12])*o,this.y=(r[1]*e+r[5]*i+r[9]*n+r[13])*o,this.z=(r[2]*e+r[6]*i+r[10]*n+r[14])*o,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,r=t.x,o=t.y,a=t.z,l=t.w,c=2*(o*n-a*i),h=2*(a*e-r*n),p=2*(r*i-o*e);return this.x=e+l*c+o*p-a*h,this.y=i+l*h+a*c-r*p,this.z=n+l*p+r*h-o*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,r=t.elements;return this.x=r[0]*e+r[4]*i+r[8]*n,this.y=r[1]*e+r[5]*i+r[9]*n,this.z=r[2]*e+r[6]*i+r[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Gt(this.x,t.x,e.x),this.y=Gt(this.y,t.y,e.y),this.z=Gt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Gt(this.x,t,e),this.y=Gt(this.y,t,e),this.z=Gt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Gt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,r=t.z,o=e.x,a=e.y,l=e.z;return this.x=n*l-r*a,this.y=r*o-i*l,this.z=i*a-n*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Da.copy(this).projectOnVector(t),this.sub(Da)}reflect(t){return this.sub(Da.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Gt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Da=new U,Ac=new ni,Ot=class{static{this.prototype.isMatrix3=!0}constructor(t,e,i,n,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c)}set(t,e,i,n,r,o,a,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=a,h[3]=e,h[4]=r,h[5]=l,h[6]=i,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[3],l=i[6],c=i[1],h=i[4],p=i[7],d=i[2],u=i[5],m=i[8],v=n[0],f=n[3],g=n[6],S=n[1],R=n[4],A=n[7],w=n[2],y=n[5],x=n[8];return r[0]=o*v+a*S+l*w,r[3]=o*f+a*R+l*y,r[6]=o*g+a*A+l*x,r[1]=c*v+h*S+p*w,r[4]=c*f+h*R+p*y,r[7]=c*g+h*A+p*x,r[2]=d*v+u*S+m*w,r[5]=d*f+u*R+m*y,r[8]=d*g+u*A+m*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8];return e*o*h-e*a*c-i*r*h+i*a*l+n*r*c-n*o*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],p=h*o-a*c,d=a*l-h*r,u=c*r-o*l,m=e*p+i*d+n*u;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/m;return t[0]=p*v,t[1]=(n*c-h*i)*v,t[2]=(a*i-n*o)*v,t[3]=d*v,t[4]=(h*e-n*l)*v,t[5]=(n*r-a*e)*v,t[6]=u*v,t[7]=(i*l-c*e)*v,t[8]=(o*e-i*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(i*l,i*c,-i*(l*o+c*a)+o+t,-n*c,n*l,-n*(-c*o+l*a)+a+e,0,0,1),this}scale(t,e){return Ei("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Na.makeScale(t,e)),this}rotate(t){return Ei("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Na.makeRotation(-t)),this}translate(t,e){return Ei("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Na.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Na=new Ot,Ec=new Ot().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Tc=new Ot().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function _d(){let s={enabled:!0,workingColorSpace:Mn,spaces:{},convert:function(n,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===jt&&(n.r=zi(n.r),n.g=zi(n.g),n.b=zi(n.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(n.applyMatrix3(this.spaces[r].toXYZ),n.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===jt&&(n.r=Kn(n.r),n.g=Kn(n.g),n.b=Kn(n.b))),n},workingToColorSpace:function(n,r){return this.convert(n,this.workingColorSpace,r)},colorSpaceToWorking:function(n,r){return this.convert(n,r,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Gi?Is:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,r=this.workingColorSpace){return n.fromArray(this.spaces[r].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,r,o){return n.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return s.define({[Mn]:{primaries:t,whitePoint:i,transfer:Is,toXYZ:Ec,fromXYZ:Tc,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:ei},outputColorSpaceConfig:{drawingBufferColorSpace:ei}},[ei]:{primaries:t,whitePoint:i,transfer:jt,toXYZ:Ec,fromXYZ:Tc,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:ei}}}),s}var Yt=_d();function zi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Kn(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Un,io=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Un===void 0&&(Un=Ds("canvas")),Un.width=t.width,Un.height=t.height;let n=Un.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Un}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Ds("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),r=n.data;for(let o=0;o<r.length;o++)r[o]=zi(r[o]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(zi(e[i]/255)*255):e[i]=zi(e[i]);return{data:e,width:t.width,height:t.height}}else return Ft("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},bd=0,ts=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:bd++}),this.uuid=ps(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let r;if(Array.isArray(n)){r=[];for(let o=0,a=n.length;o<a;o++)n[o].isDataTexture?r.push(Fa(n[o].image)):r.push(Fa(n[o]))}else r=Fa(n);i.url=r}return e||(t.images[this.uuid]=i),i}};function Fa(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?io.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ft("Texture: Unable to serialize Texture."),{})}var Md=0,Ua=new U,Ke=class s extends vi{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,i=Ai,n=Ai,r=Xe,o=Rn,a=oi,l=ri,c=s.DEFAULT_ANISOTROPY,h=Gi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Md++}),this.uuid=ps(),this.name="",this.source=new ts(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new wt(0,0),this.repeat=new wt(1,1),this.center=new wt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Ot,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ua).x}get height(){return this.source.getSize(Ua).y}get depth(){return this.source.getSize(Ua).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){Ft(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ft(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==yl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Qn:t.x=t.x-Math.floor(t.x);break;case Ai:t.x=t.x<0?0:1;break;case to:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Qn:t.y=t.y-Math.floor(t.y);break;case Ai:t.y=t.y<0?0:1;break;case to:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Ke.DEFAULT_IMAGE=null;Ke.DEFAULT_MAPPING=yl;Ke.DEFAULT_ANISOTROPY=1;var oe=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*i+o[8]*n+o[12]*r,this.y=o[1]*e+o[5]*i+o[9]*n+o[13]*r,this.z=o[2]*e+o[6]*i+o[10]*n+o[14]*r,this.w=o[3]*e+o[7]*i+o[11]*n+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Gt(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,n,r,l=t.elements,c=l[0],h=l[4],p=l[8],d=l[1],u=l[5],m=l[9],v=l[2],f=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(p-v)<.01&&Math.abs(m-f)<.01){if(Math.abs(h+d)<.1&&Math.abs(p+v)<.1&&Math.abs(m+f)<.1&&Math.abs(c+u+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let R=(c+1)/2,A=(u+1)/2,w=(g+1)/2,y=(h+d)/4,x=(p+v)/4,M=(m+f)/4;return R>A&&R>w?R<.01?(i=0,n=.707106781,r=.707106781):(i=Math.sqrt(R),n=y/i,r=x/i):A>w?A<.01?(i=.707106781,n=0,r=.707106781):(n=Math.sqrt(A),i=y/n,r=M/n):w<.01?(i=.707106781,n=.707106781,r=0):(r=Math.sqrt(w),i=x/r,n=M/r),this.set(i,n,r,e),this}let S=Math.sqrt((f-m)*(f-m)+(p-v)*(p-v)+(d-h)*(d-h));return Math.abs(S)<.001&&(S=1),this.x=(f-m)/S,this.y=(p-v)/S,this.z=(d-h)/S,this.w=Math.acos((c+u+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Gt(this.x,t.x,e.x),this.y=Gt(this.y,t.y,e.y),this.z=Gt(this.z,t.z,e.z),this.w=Gt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Gt(this.x,t,e),this.y=Gt(this.y,t,e),this.z=Gt(this.z,t,e),this.w=Gt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Gt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},no=class extends vi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Xe,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new oe(0,0,t,e),this.scissorTest=!1,this.viewport=new oe(0,0,t,e),this.textures=[];let n=i.count;for(let r=0;r<n;r++)this.textures[r]=new Ke({width:t,height:e,depth:i.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Xe,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let r=0,o=this.textures.length;r<o;r++){let a=this.textures[r],l=a.images?a.images[0]:a.image;l.width=t,l.height=e,l.depth=i,a.isData3DTexture!==!0&&(a.isArrayTexture=l.depth>1)}let n=this._depthTexture;this.textures.length===0&&n!==null&&n.renderTarget===this&&(n.image.width=t,n.image.height=e,n.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new ts(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},xe=class extends no{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},Ns=class extends Ke{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=fe,this.minFilter=fe,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var so=class extends Ke{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=fe,this.minFilter=fe,this.wrapR=Ai,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var de=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,i,n,r,o,a,l,c,h,p,d,u,m,v,f){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,r,o,a,l,c,h,p,d,u,m,v,f)}set(t,e,i,n,r,o,a,l,c,h,p,d,u,m,v,f){let g=this.elements;return g[0]=t,g[4]=e,g[8]=i,g[12]=n,g[1]=r,g[5]=o,g[9]=a,g[13]=l,g[2]=c,g[6]=h,g[10]=p,g[14]=d,g[3]=u,g[7]=m,g[11]=v,g[15]=f,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/On.setFromMatrixColumn(t,0).length(),r=1/On.setFromMatrixColumn(t,1).length(),o=1/On.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*r,e[5]=i[5]*r,e[6]=i[6]*r,e[7]=0,e[8]=i[8]*o,e[9]=i[9]*o,e[10]=i[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,r=t.z,o=Math.cos(i),a=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(r),p=Math.sin(r);if(t.order==="XYZ"){let d=o*h,u=o*p,m=a*h,v=a*p;e[0]=l*h,e[4]=-l*p,e[8]=c,e[1]=u+m*c,e[5]=d-v*c,e[9]=-a*l,e[2]=v-d*c,e[6]=m+u*c,e[10]=o*l}else if(t.order==="YXZ"){let d=l*h,u=l*p,m=c*h,v=c*p;e[0]=d+v*a,e[4]=m*a-u,e[8]=o*c,e[1]=o*p,e[5]=o*h,e[9]=-a,e[2]=u*a-m,e[6]=v+d*a,e[10]=o*l}else if(t.order==="ZXY"){let d=l*h,u=l*p,m=c*h,v=c*p;e[0]=d-v*a,e[4]=-o*p,e[8]=m+u*a,e[1]=u+m*a,e[5]=o*h,e[9]=v-d*a,e[2]=-o*c,e[6]=a,e[10]=o*l}else if(t.order==="ZYX"){let d=o*h,u=o*p,m=a*h,v=a*p;e[0]=l*h,e[4]=m*c-u,e[8]=d*c+v,e[1]=l*p,e[5]=v*c+d,e[9]=u*c-m,e[2]=-c,e[6]=a*l,e[10]=o*l}else if(t.order==="YZX"){let d=o*l,u=o*c,m=a*l,v=a*c;e[0]=l*h,e[4]=v-d*p,e[8]=m*p+u,e[1]=p,e[5]=o*h,e[9]=-a*h,e[2]=-c*h,e[6]=u*p+m,e[10]=d-v*p}else if(t.order==="XZY"){let d=o*l,u=o*c,m=a*l,v=a*c;e[0]=l*h,e[4]=-p,e[8]=c*h,e[1]=d*p+v,e[5]=o*h,e[9]=u*p-m,e[2]=m*p-u,e[6]=a*h,e[10]=v*p+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Sd,t,wd)}lookAt(t,e,i){let n=this.elements;return $e.subVectors(t,e),$e.lengthSq()===0&&($e.z=1),$e.normalize(),Xi.crossVectors(i,$e),Xi.lengthSq()===0&&(Math.abs(i.z)===1?$e.x+=1e-4:$e.z+=1e-4,$e.normalize(),Xi.crossVectors(i,$e)),Xi.normalize(),vr.crossVectors($e,Xi),n[0]=Xi.x,n[4]=vr.x,n[8]=$e.x,n[1]=Xi.y,n[5]=vr.y,n[9]=$e.y,n[2]=Xi.z,n[6]=vr.z,n[10]=$e.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,r=this.elements,o=i[0],a=i[4],l=i[8],c=i[12],h=i[1],p=i[5],d=i[9],u=i[13],m=i[2],v=i[6],f=i[10],g=i[14],S=i[3],R=i[7],A=i[11],w=i[15],y=n[0],x=n[4],M=n[8],C=n[12],T=n[1],N=n[5],O=n[9],L=n[13],P=n[2],B=n[6],X=n[10],z=n[14],G=n[3],k=n[7],K=n[11],nt=n[15];return r[0]=o*y+a*T+l*P+c*G,r[4]=o*x+a*N+l*B+c*k,r[8]=o*M+a*O+l*X+c*K,r[12]=o*C+a*L+l*z+c*nt,r[1]=h*y+p*T+d*P+u*G,r[5]=h*x+p*N+d*B+u*k,r[9]=h*M+p*O+d*X+u*K,r[13]=h*C+p*L+d*z+u*nt,r[2]=m*y+v*T+f*P+g*G,r[6]=m*x+v*N+f*B+g*k,r[10]=m*M+v*O+f*X+g*K,r[14]=m*C+v*L+f*z+g*nt,r[3]=S*y+R*T+A*P+w*G,r[7]=S*x+R*N+A*B+w*k,r[11]=S*M+R*O+A*X+w*K,r[15]=S*C+R*L+A*z+w*nt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[12],o=t[1],a=t[5],l=t[9],c=t[13],h=t[2],p=t[6],d=t[10],u=t[14],m=t[3],v=t[7],f=t[11],g=t[15],S=l*u-c*d,R=a*u-c*p,A=a*d-l*p,w=o*u-c*h,y=o*d-l*h,x=o*p-a*h;return e*(v*S-f*R+g*A)-i*(m*S-f*w+g*y)+n*(m*R-v*w+g*x)-r*(m*A-v*y+f*x)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],r=t[1],o=t[5],a=t[9],l=t[2],c=t[6],h=t[10];return e*(o*h-a*c)-i*(r*h-a*l)+n*(r*c-o*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],r=t[3],o=t[4],a=t[5],l=t[6],c=t[7],h=t[8],p=t[9],d=t[10],u=t[11],m=t[12],v=t[13],f=t[14],g=t[15],S=e*a-i*o,R=e*l-n*o,A=e*c-r*o,w=i*l-n*a,y=i*c-r*a,x=n*c-r*l,M=h*v-p*m,C=h*f-d*m,T=h*g-u*m,N=p*f-d*v,O=p*g-u*v,L=d*g-u*f,P=S*L-R*O+A*N+w*T-y*C+x*M;if(P===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let B=1/P;return t[0]=(a*L-l*O+c*N)*B,t[1]=(n*O-i*L-r*N)*B,t[2]=(v*x-f*y+g*w)*B,t[3]=(d*y-p*x-u*w)*B,t[4]=(l*T-o*L-c*C)*B,t[5]=(e*L-n*T+r*C)*B,t[6]=(f*A-m*x-g*R)*B,t[7]=(h*x-d*A+u*R)*B,t[8]=(o*O-a*T+c*M)*B,t[9]=(i*T-e*O-r*M)*B,t[10]=(m*y-v*A+g*S)*B,t[11]=(p*A-h*y-u*S)*B,t[12]=(a*C-o*N-l*M)*B,t[13]=(e*N-i*C+n*M)*B,t[14]=(v*R-m*w-f*S)*B,t[15]=(h*w-p*R+d*S)*B,this}scale(t){let e=this.elements,i=t.x,n=t.y,r=t.z;return e[0]*=i,e[4]*=n,e[8]*=r,e[1]*=i,e[5]*=n,e[9]*=r,e[2]*=i,e[6]*=n,e[10]*=r,e[3]*=i,e[7]*=n,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),r=1-i,o=t.x,a=t.y,l=t.z,c=r*o,h=r*a;return this.set(c*o+i,c*a-n*l,c*l+n*a,0,c*a+n*l,h*a+i,h*l-n*o,0,c*l-n*a,h*l+n*o,r*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,r,o){return this.set(1,i,r,0,t,1,o,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,r=e._x,o=e._y,a=e._z,l=e._w,c=r+r,h=o+o,p=a+a,d=r*c,u=r*h,m=r*p,v=o*h,f=o*p,g=a*p,S=l*c,R=l*h,A=l*p,w=i.x,y=i.y,x=i.z;return n[0]=(1-(v+g))*w,n[1]=(u+A)*w,n[2]=(m-R)*w,n[3]=0,n[4]=(u-A)*y,n[5]=(1-(d+g))*y,n[6]=(f+S)*y,n[7]=0,n[8]=(m+R)*x,n[9]=(f-S)*x,n[10]=(1-(d+v))*x,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let r=this.determinantAffine();if(r===0)return i.set(1,1,1),e.identity(),this;let o=On.set(n[0],n[1],n[2]).length(),a=On.set(n[4],n[5],n[6]).length(),l=On.set(n[8],n[9],n[10]).length();r<0&&(o=-o),pi.copy(this);let c=1/o,h=1/a,p=1/l;return pi.elements[0]*=c,pi.elements[1]*=c,pi.elements[2]*=c,pi.elements[4]*=h,pi.elements[5]*=h,pi.elements[6]*=h,pi.elements[8]*=p,pi.elements[9]*=p,pi.elements[10]*=p,e.setFromRotationMatrix(pi),i.x=o,i.y=a,i.z=l,this}makePerspective(t,e,i,n,r,o,a=ci,l=!1){let c=this.elements,h=2*r/(e-t),p=2*r/(i-n),d=(e+t)/(e-t),u=(i+n)/(i-n),m,v;if(l)m=r/(o-r),v=o*r/(o-r);else if(a===ci)m=-(o+r)/(o-r),v=-2*o*r/(o-r);else if(a===Ls)m=-o/(o-r),v=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=p,c[9]=u,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,r,o,a=ci,l=!1){let c=this.elements,h=2/(e-t),p=2/(i-n),d=-(e+t)/(e-t),u=-(i+n)/(i-n),m,v;if(l)m=1/(o-r),v=o/(o-r);else if(a===ci)m=-2/(o-r),v=-(o+r)/(o-r);else if(a===Ls)m=-1/(o-r),v=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=p,c[9]=0,c[13]=u,c[2]=0,c[6]=0,c[10]=m,c[14]=v,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}},On=new U,pi=new de,Sd=new U(0,0,0),wd=new U(1,1,1),Xi=new U,vr=new U,$e=new U,Rc=new de,Cc=new ni,Ji=class s{constructor(t=0,e=0,i=0,n=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,r=n[0],o=n[4],a=n[8],l=n[1],c=n[5],h=n[9],p=n[2],d=n[6],u=n[10];switch(e){case"XYZ":this._y=Math.asin(Gt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Gt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(Gt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-p,u),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Gt(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(d,u),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Gt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-Gt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:Ft("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Rc.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Rc,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Cc.setFromEuler(this),this.setFromQuaternion(Cc,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ji.DEFAULT_ORDER="XYZ";var Fs=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Ad=0,Pc=new U,Bn=new ni,Di=new de,yr=new U,ws=new U,Ed=new U,Td=new ni,Ic=new U(1,0,0),Lc=new U(0,1,0),Dc=new U(0,0,1),Nc={type:"added"},Rd={type:"removed"},zn={type:"childadded",child:null},Oa={type:"childremoved",child:null},Ba=!0,za=!0,yi=class s extends vi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Ad++}),this.uuid=ps(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new U,e=new Ji,i=new ni,n=new U(1,1,1);function r(){i.setFromEuler(e,!1)}function o(){e.setFromQuaternion(i,void 0,!1)}e._onChange(r),i._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new de},normalMatrix:{value:new Ot}}),this.matrix=new de,this.matrixWorld=new de,this.matrixAutoUpdate=Ba,this.matrixWorldAutoUpdate=za,this.matrixWorldNeedsUpdate=!1,this.layers=new Fs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Bn.setFromAxisAngle(t,e),this.quaternion.multiply(Bn),this}rotateOnWorldAxis(t,e){return Bn.setFromAxisAngle(t,e),this.quaternion.premultiply(Bn),this}rotateX(t){return this.rotateOnAxis(Ic,t)}rotateY(t){return this.rotateOnAxis(Lc,t)}rotateZ(t){return this.rotateOnAxis(Dc,t)}translateOnAxis(t,e){return Pc.copy(t).applyQuaternion(this.quaternion),this.position.add(Pc.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Ic,t)}translateY(t){return this.translateOnAxis(Lc,t)}translateZ(t){return this.translateOnAxis(Dc,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Di.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?yr.copy(t):yr.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),ws.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Di.lookAt(ws,yr,this.up):Di.lookAt(yr,ws,this.up),this.quaternion.setFromRotationMatrix(Di),n&&(Di.extractRotation(n.matrixWorld),Bn.setFromRotationMatrix(Di),this.quaternion.premultiply(Bn.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Nt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Nc),zn.child=t,this.dispatchEvent(zn),zn.child=null):Nt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Rd),Oa.child=t,this.dispatchEvent(Oa),Oa.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Di.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Di.multiply(t.parent.matrixWorld)),t.applyMatrix4(Di),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Nc),zn.child=t,this.dispatchEvent(zn),zn.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let o=this.children[i].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let r=0,o=n.length;r<o;r++)n[r].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ws,t,Ed),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ws,Td,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*i-r[8]*n,r[13]+=i-r[1]*e-r[5]*i-r[9]*n,r[14]+=n-r[2]*e-r[6]*i-r[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,n.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(n.count=this.count),this.isInstancedMesh&&(n.type="InstancedMesh",n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(n.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(a=>({...a})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let p=l[c];r(t.shapes,p)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(t.materials,this.material[l]));n.material=a}else n.material=r(t.materials,this.material);if(this.children.length>0){n.children=[];for(let a=0;a<this.children.length;a++)n.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];n.animations.push(r(t.animations,l))}}if(e){let a=o(t.geometries),l=o(t.materials),c=o(t.textures),h=o(t.images),p=o(t.shapes),d=o(t.skeletons),u=o(t.animations),m=o(t.nodes);a.length>0&&(i.geometries=a),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),p.length>0&&(i.shapes=p),d.length>0&&(i.skeletons=d),u.length>0&&(i.animations=u),m.length>0&&(i.nodes=m)}return i.object=n,i;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ei('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ba}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Ei('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),Ba=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ei('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),za}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Ei('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),za=t}};yi.DEFAULT_UP=new U(0,1,0);var Bi=class extends yi{constructor(){super(),this.isGroup=!0,this.type="Group"}},Cd={type:"move"},es=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Bi,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Bi,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Bi,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){o=!0;for(let v of t.hand.values()){let f=e.getJointPose(v,i),g=this._getHandJoint(c,v);f!==null&&(g.matrix.fromArray(f.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=f.radius),g.visible=f!==null}let h=c.joints["index-finger-tip"],p=c.joints["thumb-tip"],d=h.position.distanceTo(p.position),u=.02,m=.005;c.inputState.pinching&&d>u+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=u-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,i),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));a!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&r!==null&&(n=r),n!==null&&(a.matrix.fromArray(n.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,n.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(n.linearVelocity)):a.hasLinearVelocity=!1,n.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(n.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(Cd)))}return a!==null&&(a.visible=n!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Bi;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},Lh={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mi={h:0,s:0,l:0},xn={h:0,s:0,l:0};function ka(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var zt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ei){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Yt.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=Yt.workingColorSpace){return this.r=t,this.g=e,this.b=i,Yt.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=Yt.workingColorSpace){if(t=Dl(t,1),e=Gt(e,0,1),i=Gt(i,0,1),e===0)this.r=this.g=this.b=i;else{let r=i<=.5?i*(1+e):i+e-i*e,o=2*i-r;this.r=ka(o,r,t+1/3),this.g=ka(o,r,t),this.b=ka(o,r,t-1/3)}return Yt.colorSpaceToWorking(this,n),this}setStyle(t,e=ei){function i(r){r!==void 0&&parseFloat(r)<1&&Ft("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=n[1],a=n[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return i(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:Ft("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=n[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);Ft("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ei){let i=Lh[t.toLowerCase()];return i!==void 0?this.setHex(i,e):Ft("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=zi(t.r),this.g=zi(t.g),this.b=zi(t.b),this}copyLinearToSRGB(t){return this.r=Kn(t.r),this.g=Kn(t.g),this.b=Kn(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ei){return Yt.workingToColorSpace(ke.copy(this),t),Math.round(Gt(ke.r*255,0,255))*65536+Math.round(Gt(ke.g*255,0,255))*256+Math.round(Gt(ke.b*255,0,255))}getHexString(t=ei){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Yt.workingColorSpace){Yt.workingToColorSpace(ke.copy(this),e);let i=ke.r,n=ke.g,r=ke.b,o=Math.max(i,n,r),a=Math.min(i,n,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let p=o-a;switch(c=h<=.5?p/(o+a):p/(2-o-a),o){case i:l=(n-r)/p+(n<r?6:0);break;case n:l=(r-i)/p+2;break;case r:l=(i-n)/p+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Yt.workingColorSpace){return Yt.workingToColorSpace(ke.copy(this),e),t.r=ke.r,t.g=ke.g,t.b=ke.b,t}getStyle(t=ei){Yt.workingToColorSpace(ke.copy(this),t);let e=ke.r,i=ke.g,n=ke.b;return t!==ei?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(mi),this.setHSL(mi.h+t,mi.s+e,mi.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(mi),t.getHSL(xn),mi.s===0&&(mi.h=xn.h),xn.s===0&&(xn.h=mi.h);let i=Cs(mi.h,xn.h,e),n=Cs(mi.s,xn.s,e),r=Cs(mi.l,xn.l,e);return this.setHSL(i,n,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,r=t.elements;return this.r=r[0]*e+r[3]*i+r[6]*n,this.g=r[1]*e+r[4]*i+r[7]*n,this.b=r[2]*e+r[5]*i+r[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ke=new zt;zt.NAMES=Lh;var is=class extends yi{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Ji,this.environmentIntensity=1,this.environmentRotation=new Ji,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},gi=new U,Ni=new U,Va=new U,Fi=new U,kn=new U,Vn=new U,Fc=new U,Ha=new U,Ga=new U,Wa=new U,qa=new oe,Xa=new oe,Ya=new oe,Us=class s{constructor(t=new U,e=new U,i=new U){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),gi.subVectors(t,e),n.cross(gi);let r=n.lengthSq();return r>0?n.multiplyScalar(1/Math.sqrt(r)):n.set(0,0,0)}static getBarycoord(t,e,i,n,r){gi.subVectors(n,e),Ni.subVectors(i,e),Va.subVectors(t,e);let o=gi.dot(gi),a=gi.dot(Ni),l=gi.dot(Va),c=Ni.dot(Ni),h=Ni.dot(Va),p=o*c-a*a;if(p===0)return r.set(0,0,0),null;let d=1/p,u=(c*l-a*h)*d,m=(o*h-a*l)*d;return r.set(1-u-m,m,u)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,Fi)===null?!1:Fi.x>=0&&Fi.y>=0&&Fi.x+Fi.y<=1}static getInterpolation(t,e,i,n,r,o,a,l){return this.getBarycoord(t,e,i,n,Fi)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,Fi.x),l.addScaledVector(o,Fi.y),l.addScaledVector(a,Fi.z),l)}static getInterpolatedAttribute(t,e,i,n,r,o){return qa.setScalar(0),Xa.setScalar(0),Ya.setScalar(0),qa.fromBufferAttribute(t,e),Xa.fromBufferAttribute(t,i),Ya.fromBufferAttribute(t,n),o.setScalar(0),o.addScaledVector(qa,r.x),o.addScaledVector(Xa,r.y),o.addScaledVector(Ya,r.z),o}static isFrontFacing(t,e,i,n){return gi.subVectors(i,e),Ni.subVectors(t,e),gi.cross(Ni).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return gi.subVectors(this.c,this.b),Ni.subVectors(this.a,this.b),gi.cross(Ni).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,r){return s.getInterpolation(t,this.a,this.b,this.c,e,i,n,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,r=this.c,o,a;kn.subVectors(n,i),Vn.subVectors(r,i),Ha.subVectors(t,i);let l=kn.dot(Ha),c=Vn.dot(Ha);if(l<=0&&c<=0)return e.copy(i);Ga.subVectors(t,n);let h=kn.dot(Ga),p=Vn.dot(Ga);if(h>=0&&p<=h)return e.copy(n);let d=l*p-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),e.copy(i).addScaledVector(kn,o);Wa.subVectors(t,r);let u=kn.dot(Wa),m=Vn.dot(Wa);if(m>=0&&u<=m)return e.copy(r);let v=u*c-l*m;if(v<=0&&c>=0&&m<=0)return a=c/(c-m),e.copy(i).addScaledVector(Vn,a);let f=h*m-u*p;if(f<=0&&p-h>=0&&u-m>=0)return Fc.subVectors(r,n),a=(p-h)/(p-h+(u-m)),e.copy(n).addScaledVector(Fc,a);let g=1/(f+v+d);return o=v*g,a=d*g,e.copy(i).addScaledVector(kn,o).addScaledVector(Vn,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Qi=class{constructor(t=new U(1/0,1/0,1/0),e=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(xi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(xi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=xi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let r=i.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,xi):xi.fromBufferAttribute(r,o),xi.applyMatrix4(t.matrixWorld),this.expandByPoint(xi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),_r.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),_r.copy(i.boundingBox)),_r.applyMatrix4(t.matrixWorld),this.union(_r)}let n=t.children;for(let r=0,o=n.length;r<o;r++)this.expandByObject(n[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,xi),xi.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(As),br.subVectors(this.max,As),Hn.subVectors(t.a,As),Gn.subVectors(t.b,As),Wn.subVectors(t.c,As),!Za(Pd,Hn,Gn,Wn,br)))return!1;Yi.subVectors(Gn,Hn),Zi.subVectors(Wn,Gn),vn.subVectors(Hn,Wn);let e=[0,-Yi.z,Yi.y,0,-Zi.z,Zi.y,0,-vn.z,vn.y,Yi.z,0,-Yi.x,Zi.z,0,-Zi.x,vn.z,0,-vn.x,-Yi.y,Yi.x,0,-Zi.y,Zi.x,0,-vn.y,vn.x,0];return Za(e,Hn,Gn,Wn,br)?(Mr.crossVectors(Yi,Zi),e=[Mr.x,Mr.y,Mr.z],Za(e,Hn,Gn,Wn,br)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,xi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(xi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Ui[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Ui[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Ui[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Ui[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Ui[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Ui[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Ui[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Ui[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Ui),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Ui=[new U,new U,new U,new U,new U,new U,new U,new U],xi=new U,_r=new Qi,Hn=new U,Gn=new U,Wn=new U,Yi=new U,Zi=new U,vn=new U,As=new U,br=new U,Mr=new U,yn=new U,Pd=[1,0,0,0,1,0,0,0,1];function Za(s,t,e,i,n){for(let r=0,o=s.length-3;r<=o;r+=3){yn.fromArray(s,r);let a=n.x*Math.abs(yn.x)+n.y*Math.abs(yn.y)+n.z*Math.abs(yn.z),l=t.dot(yn),c=e.dot(yn),h=i.dot(yn);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var be=new U,Sr=new wt,Id=0,Ze=class extends vi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Id++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Ah,this.updateRanges=[],this.gpuType=Je,this.version=0,this._normalizationScale=t!==void 0?Nl(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,r=this.itemSize;n<r;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)Sr.fromBufferAttribute(this,e),Sr.applyMatrix3(t),this.setXY(e,Sr.x,Sr.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)be.fromBufferAttribute(this,e),be.applyMatrix3(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)be.fromBufferAttribute(this,e),be.applyMatrix4(t),this.setXYZ(e,be.x,be.y,be.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)be.fromBufferAttribute(this,e),be.applyNormalMatrix(t),this.setXYZ(e,be.x,be.y,be.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)be.fromBufferAttribute(this,e),be.transformDirection(t),this.setXYZ(e,be.x,be.y,be.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Ph(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ih(t,this.array)}};var Os=class extends Ze{constructor(t,e,i){super(new Uint16Array(t),e,i)}};var Bs=class extends Ze{constructor(t,e,i){super(new Uint32Array(t),e,i)}};var te=class extends Ze{constructor(t,e,i){super(new Float32Array(t),e,i)}},Ld=new Qi,Es=new U,Ka=new U,Sn=class{constructor(t=new U,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):Ld.setFromPoints(t).getCenter(i);let n=0;for(let r=0,o=t.length;r<o;r++)n=Math.max(n,i.distanceToSquared(t[r]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Es.subVectors(t,this.center);let e=Es.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(Es,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ka.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Es.copy(t.center).add(Ka)),this.expandByPoint(Es.copy(t.center).sub(Ka))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Dd=0,li=new de,Ja=new yi,qn=new U,ti=new Qi,Ts=new Qi,Si=new U,wr=new U,Ar=new U,we=class s extends vi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Dd++}),this.uuid=ps(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(id(t)?Bs:Os)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let r=new Ot().getNormalMatrix(t);i.applyNormalMatrix(r),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return li.makeRotationFromQuaternion(t),this.applyMatrix4(li),this}rotateX(t){return li.makeRotationX(t),this.applyMatrix4(li),this}rotateY(t){return li.makeRotationY(t),this.applyMatrix4(li),this}rotateZ(t){return li.makeRotationZ(t),this.applyMatrix4(li),this}translate(t,e,i){return li.makeTranslation(t,e,i),this.applyMatrix4(li),this}scale(t,e,i){return li.makeScale(t,e,i),this.applyMatrix4(li),this}lookAt(t){return Ja.lookAt(t),Ja.updateMatrix(),this.applyMatrix4(Ja.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(qn).negate(),this.translate(qn.x,qn.y,qn.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,r=t.length;n<r;n++){let o=t[n];i.push(o.x,o.y,o.z||0)}this.setAttribute("position",new te(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&Ft("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Nt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let r=e[i];ti.setFromBufferAttribute(r),this.morphTargetsRelative?(wr.addVectors(this.boundingBox.min,ti.min),Ar.addVectors(this.boundingBox.max,ti.max),this.boundingBox.expandByPoint(wr),this.boundingBox.expandByPoint(Ar)):(this.boundingBox.expandByPoint(ti.min),this.boundingBox.expandByPoint(ti.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Nt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Sn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Nt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(t){let i=this.boundingSphere.center;if(ti.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Ts.setFromBufferAttribute(a),this.morphTargetsRelative?(wr.addVectors(ti.min,Ts.min),Ar.addVectors(ti.max,Ts.max),ti.expandByPoint(wr),ti.expandByPoint(Ar)):(ti.expandByPoint(Ts.min),ti.expandByPoint(Ts.max))}ti.getCenter(i);let n=0;for(let r=0,o=t.count;r<o;r++)Si.fromBufferAttribute(t,r),n=Math.max(n,i.distanceToSquared(Si));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Si.fromBufferAttribute(a,c),l&&(qn.fromBufferAttribute(t,c),Si.add(qn)),n=Math.max(n,i.distanceToSquared(Si))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Nt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Nt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,r=e.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==i.count)&&(o=new Ze(new Float32Array(4*i.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(i.count);for(let C=0;C<i.count;C++)a[C]=new U,l[C]=new U;let h=new U,p=new U,d=new U,u=new wt,m=new wt,v=new wt,f=new U,g=new U;function S(C,T,N){c[C]=c[T]=c[N]=1,h.fromBufferAttribute(i,C),p.fromBufferAttribute(i,T),d.fromBufferAttribute(i,N),u.fromBufferAttribute(r,C),m.fromBufferAttribute(r,T),v.fromBufferAttribute(r,N),p.sub(h),d.sub(h),m.sub(u),v.sub(u);let O=1/(m.x*v.y-v.x*m.y);isFinite(O)&&(f.copy(p).multiplyScalar(v.y).addScaledVector(d,-m.y).multiplyScalar(O),g.copy(d).multiplyScalar(m.x).addScaledVector(p,-v.x).multiplyScalar(O),a[C].add(f),a[T].add(f),a[N].add(f),l[C].add(g),l[T].add(g),l[N].add(g))}let R=this.groups;R.length===0&&(R=[{start:0,count:t.count}]);for(let C=0,T=R.length;C<T;++C){let N=R[C],O=N.start,L=N.count;for(let P=O,B=Math.min(t.count,O+L);P<B;P+=3)S(t.getX(P+0),t.getX(P+1),t.getX(P+2))}let A=new U,w=new U,y=new U,x=new U;function M(C){y.fromBufferAttribute(n,C),x.copy(y);let T=a[C];A.copy(T),A.sub(y.multiplyScalar(y.dot(T))).normalize(),A.lengthSq()===0&&(Math.abs(x.x)<.9?A.set(1,0,0):A.set(0,1,0),A.crossVectors(x,A).normalize()),w.crossVectors(x,T);let O=w.dot(l[C])<0?-1:1;o.setXYZW(C,A.x,A.y,A.z,O)}for(let C=0,T=i.count;C<T;++C)c[C]&&M(C);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new Ze(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let d=0,u=i.count;d<u;d++)i.setXYZ(d,0,0,0);let n=new U,r=new U,o=new U,a=new U,l=new U,c=new U,h=new U,p=new U;if(t)for(let d=0,u=t.count;d<u;d+=3){let m=t.getX(d+0),v=t.getX(d+1),f=t.getX(d+2);n.fromBufferAttribute(e,m),r.fromBufferAttribute(e,v),o.fromBufferAttribute(e,f),h.subVectors(o,r),p.subVectors(n,r),h.cross(p),a.fromBufferAttribute(i,m),l.fromBufferAttribute(i,v),c.fromBufferAttribute(i,f),a.add(h),l.add(h),c.add(h),i.setXYZ(m,a.x,a.y,a.z),i.setXYZ(v,l.x,l.y,l.z),i.setXYZ(f,c.x,c.y,c.z)}else for(let d=0,u=e.count;d<u;d+=3)n.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),o.fromBufferAttribute(e,d+2),h.subVectors(o,r),p.subVectors(n,r),h.cross(p),i.setXYZ(d+0,h.x,h.y,h.z),i.setXYZ(d+1,h.x,h.y,h.z),i.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)Si.fromBufferAttribute(t,e),Si.normalize(),t.setXYZ(e,Si.x,Si.y,Si.z)}toNonIndexed(){function t(a,l){let c=a.array,h=a.itemSize,p=a.normalized,d=new c.constructor(l.length*h),u=0,m=0;for(let v=0,f=l.length;v<f;v++){a.isInterleavedBufferAttribute?u=l[v]*a.data.stride+a.offset:u=l[v]*h;for(let g=0;g<h;g++)d[m++]=c[u++]}return new Ze(d,h,p)}if(this.index===null)return Ft("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,i=this.index.array,n=this.attributes;for(let a in n){let l=n[a],c=t(l,i);e.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,p=c.length;h<p;h++){let d=c[h],u=t(d,i);l.push(u)}e.morphAttributes[a]=l}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let p=0,d=c.length;p<d;p++){let u=c[p];h.push(u.toJSON(t.data))}h.length>0&&(n[l]=h,r=!0)}r&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere=a.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],p=r[c];for(let d=0,u=p.length;d<u;d++)h.push(p[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let c=0,h=o.length;c<h;c++){let p=o[c];this.addGroup(p.start,p.count,p.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Qa=new U,Nd=new U,Fd=new Ot,ii=class{constructor(t=new U(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=Qa.subVectors(i,e).cross(Nd.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(Qa),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let o=-(t.start.dot(this.normal)+this.constant)/r;return i===!0&&(o<0||o>1)?null:e.copy(t.start).addScaledVector(n,o)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||Fd.getNormalMatrix(t),n=this.coplanarPoint(Qa).applyMatrix4(t),r=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Ud=0,ji=class extends vi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Ud++}),this.uuid=ps(),this.name="",this.type="Material",this.blending=us,this.side=ln,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=hl,this.blendDst=Zs,this.blendEquation=Tn,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new zt(0,0,0),this.blendAlpha=0,this.depthFunc=Jn,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=yh,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Xr,this.stencilZFail=Xr,this.stencilZPass=Xr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){Ft(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){Ft(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(e){let r=n(t.textures),o=n(t.images);r.length>0&&(i.textures=r),o.length>0&&(i.images=o)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new zt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new ii().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new wt().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new wt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let r=0;r!==n;++r)i[r]=e[r].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Oi=new U,ja=new U,Er=new U,Tr=new U,wn=class{constructor(t=new U,e=new U(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Oi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Oi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Oi.copy(this.origin).addScaledVector(this.direction,e),Oi.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){ja.copy(t).add(e).multiplyScalar(.5),Er.copy(e).sub(t).normalize(),Tr.copy(this.origin).sub(ja);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Er),a=Tr.dot(this.direction),l=-Tr.dot(Er),c=Tr.lengthSq(),h=Math.abs(1-o*o),p,d,u,m;if(h>0)if(p=o*l-a,d=o*a-l,m=r*h,p>=0)if(d>=-m)if(d<=m){let v=1/h;p*=v,d*=v,u=p*(p+o*d+2*a)+d*(o*p+d+2*l)+c}else d=r,p=Math.max(0,-(o*d+a)),u=-p*p+d*(d+2*l)+c;else d=-r,p=Math.max(0,-(o*d+a)),u=-p*p+d*(d+2*l)+c;else d<=-m?(p=Math.max(0,-(-o*r+a)),d=p>0?-r:Math.min(Math.max(-r,-l),r),u=-p*p+d*(d+2*l)+c):d<=m?(p=0,d=Math.min(Math.max(-r,-l),r),u=d*(d+2*l)+c):(p=Math.max(0,-(o*r+a)),d=p>0?r:Math.min(Math.max(-r,-l),r),u=-p*p+d*(d+2*l)+c);else d=o>0?-r:r,p=Math.max(0,-(o*d+a)),u=-p*p+d*(d+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,p),n&&n.copy(ja).addScaledVector(Er,d),u}intersectSphere(t,e){if(t.radius<0)return null;Oi.subVectors(t.center,this.origin);let i=Oi.dot(this.direction),n=Oi.dot(Oi)-i*i,r=t.radius*t.radius;if(n>r)return null;let o=Math.sqrt(r-n),a=i-o,l=i+o;return l<0?null:a<0?this.at(l,e):this.at(a,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,d=this.origin;return c>=0?(i=(t.min.x-d.x)*c,n=(t.max.x-d.x)*c):(i=(t.max.x-d.x)*c,n=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,o=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,o=(t.min.y-d.y)*h),i>o||r>n||((r>i||isNaN(i))&&(i=r),(o<n||isNaN(n))&&(n=o),p>=0?(a=(t.min.z-d.z)*p,l=(t.max.z-d.z)*p):(a=(t.max.z-d.z)*p,l=(t.min.z-d.z)*p),i>l||a>n)||((a>i||i!==i)&&(i=a),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,Oi)!==null}intersectTriangle(t,e,i,n,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,p=t.x-o.x,d=t.y-o.y,u=t.z-o.z,m=e.x-o.x,v=e.y-o.y,f=e.z-o.z,g=i.x-o.x,S=i.y-o.y,R=i.z-o.z,A=Math.abs(l),w=Math.abs(c),y=Math.abs(h),x,M,C,T,N,O,L,P,B,X,z,G;if(A>=w&&A>=y?(C=l,O=p,B=m,G=g,l>=0?(x=c,M=h,T=d,N=u,L=v,P=f,X=S,z=R):(x=h,M=c,T=u,N=d,L=f,P=v,X=R,z=S)):w>=y?(C=c,O=d,B=v,G=S,c>=0?(x=h,M=l,T=u,N=p,L=f,P=m,X=R,z=g):(x=l,M=h,T=p,N=u,L=m,P=f,X=g,z=R)):(C=h,O=u,B=f,G=R,h>=0?(x=l,M=c,T=p,N=d,L=m,P=v,X=g,z=S):(x=c,M=l,T=d,N=p,L=v,P=m,X=S,z=g)),C===0)return null;let k=x/C,K=M/C,nt=1/C,ut=T-k*O,At=N-K*O,Z=L-k*B,st=P-K*B,dt=X-k*G,_t=z-K*G,lt=dt*st-_t*Z,Rt=ut*_t-At*dt,$t=Z*At-st*ut;if(n){if(lt<0||Rt<0||$t<0)return null}else if((lt<0||Rt<0||$t<0)&&(lt>0||Rt>0||$t>0))return null;let It=lt+Rt+$t;if(It===0)return null;let Zt=nt*(lt*O+Rt*B+$t*G);return(It>0?Zt<0:Zt>0)?null:this.at(Zt/It,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$i=class extends ji{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new zt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Ji,this.combine=ul,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Uc=new de,_n=new wn,Rr=new Sn,Oc=new U,Cr=new U,Pr=new U,Ir=new U,Bc=new U,zc=new U,kc=new U,Lr=new wt,Dr=new wt,Nr=new wt,$a=new oe,Fr=new oe,Vc=new U,Ur=new U,Ve=class extends yi{constructor(t=new we,e=new $i){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let n=this.geometry,r=n.attributes[t],o=n.morphAttributes[t],a=n.morphTargetsRelative;i.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(o&&l){Fr.setScalar(0);for(let c=0,h=o.length;c<h;c++){let p=l[c];p!==0&&($a.fromBufferAttribute(o[c],e),a?Fr.addScaledVector($a,p):Fr.addScaledVector($a.sub(i),p))}i.add(Fr)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,r=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),Rr.copy(i.boundingSphere),Rr.applyMatrix4(r),_n.copy(t.ray).recast(t.near),!(Rr.containsPoint(_n.origin)===!1&&(_n.intersectSphere(Rr,Oc)===null||_n.origin.distanceToSquared(Oc)>(t.far-t.near)**2))&&(Uc.copy(r).invert(),_n.copy(t.ray).applyMatrix4(Uc),!(i.boundingBox!==null&&_n.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,_n)))}_computeIntersections(t,e,i){let n,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,p=r.attributes.normal,d=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,v=d.length;m<v;m++){let f=d[m],g=o[f.materialIndex],S=Math.max(f.start,u.start),R=Math.min(a.count,Math.min(f.start+f.count,u.start+u.count));for(let A=S,w=R;A<w;A+=3){let y=a.getX(A),x=a.getX(A+1),M=a.getX(A+2);n=Or(this,g,t,i,c,h,p,y,x,M),n&&(n.faceIndex=Math.floor(A/3),n.face.materialIndex=f.materialIndex,e.push(n))}}else{let m=Math.max(0,u.start),v=Math.min(a.count,u.start+u.count);for(let f=m,g=v;f<g;f+=3){let S=a.getX(f),R=a.getX(f+1),A=a.getX(f+2);n=Or(this,o,t,i,c,h,p,S,R,A),n&&(n.faceIndex=Math.floor(f/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,v=d.length;m<v;m++){let f=d[m],g=o[f.materialIndex],S=Math.max(f.start,u.start),R=Math.min(l.count,Math.min(f.start+f.count,u.start+u.count));for(let A=S,w=R;A<w;A+=3){let y=A,x=A+1,M=A+2;n=Or(this,g,t,i,c,h,p,y,x,M),n&&(n.faceIndex=Math.floor(A/3),n.face.materialIndex=f.materialIndex,e.push(n))}}else{let m=Math.max(0,u.start),v=Math.min(l.count,u.start+u.count);for(let f=m,g=v;f<g;f+=3){let S=f,R=f+1,A=f+2;n=Or(this,o,t,i,c,h,p,S,R,A),n&&(n.faceIndex=Math.floor(f/3),e.push(n))}}}};function Od(s,t,e,i,n,r,o,a){let l;if(t.side===Ie?l=i.intersectTriangle(o,r,n,!0,a):l=i.intersectTriangle(n,r,o,t.side===ln,a),l===null)return null;Ur.copy(a),Ur.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Ur);return c<e.near||c>e.far?null:{distance:c,point:Ur.clone(),object:s}}function Or(s,t,e,i,n,r,o,a,l,c){s.getVertexAttribute("position",a,Cr),s.getVertexAttribute("position",l,Pr),s.getVertexAttribute("position",c,Ir);let h=Od(s,t,e,i,Cr,Pr,Ir,Vc);if(h){let p=new U;Us.getBarycoord(Vc,Cr,Pr,Ir,p),n&&(s.getVertexAttribute("uv",a,Lr),s.getVertexAttribute("uv",l,Dr),s.getVertexAttribute("uv",c,Nr),h.uv=new wt().addScaledVector(Lr,p.x).addScaledVector(Dr,p.y).addScaledVector(Nr,p.z)),r&&(s.getVertexAttribute("uv1",a,Lr),s.getVertexAttribute("uv1",l,Dr),s.getVertexAttribute("uv1",c,Nr),h.uv1=new wt().addScaledVector(Lr,p.x).addScaledVector(Dr,p.y).addScaledVector(Nr,p.z)),o&&(s.getVertexAttribute("normal",a,Bc),s.getVertexAttribute("normal",l,zc),s.getVertexAttribute("normal",c,kc),h.normal=new U().addScaledVector(Bc,p.x).addScaledVector(zc,p.y).addScaledVector(kc,p.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new U,materialIndex:0};Us.getNormal(Cr,Pr,Ir,d.normal),h.face=d,h.barycoord=p}return h}var ns=class extends Ke{constructor(t=null,e=1,i=1,n,r,o,a,l,c=fe,h=fe,p,d){super(null,o,a,l,c,h,n,r,p,d),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ss=class extends Ze{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}};var bn=new Sn,Bd=new wt(.5,.5),Br=new U,An=class{constructor(t=new ii,e=new ii,i=new ii,n=new ii,r=new ii,o=new ii){this.planes=[t,e,i,n,r,o]}set(t,e,i,n,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(i),a[3].copy(n),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=ci,i=!1){let n=this.planes,r=t.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],p=r[5],d=r[6],u=r[7],m=r[8],v=r[9],f=r[10],g=r[11],S=r[12],R=r[13],A=r[14],w=r[15];if(n[0].setComponents(c-o,u-h,g-m,w-S).normalize(),n[1].setComponents(c+o,u+h,g+m,w+S).normalize(),n[2].setComponents(c+a,u+p,g+v,w+R).normalize(),n[3].setComponents(c-a,u-p,g-v,w-R).normalize(),i)n[4].setComponents(l,d,f,A).normalize(),n[5].setComponents(c-l,u-d,g-f,w-A).normalize();else if(n[4].setComponents(c-l,u-d,g-f,w-A).normalize(),e===ci)n[5].setComponents(c+l,u+d,g+f,w+A).normalize();else if(e===Ls)n[5].setComponents(l,d,f,A).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),bn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),bn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(bn)}intersectsSprite(t){bn.center.set(0,0,0);let e=Bd.distanceTo(t.center);return bn.radius=.7071067811865476+e,bn.applyMatrix4(t.matrixWorld),this.intersectsSphere(bn)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Br.x=n.normal.x>0?t.max.x:t.min.x,Br.y=n.normal.y>0?t.max.y:t.min.y,Br.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Br)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Hc=new de,ro=class s{constructor(){this.coordinateSystem=ci,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let r=e[n];Hc.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),i[n]===void 0&&(i[n]=new An),i[n].setFromProjectionMatrix(Hc,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new An),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new s().copy(this)}};var oo=class extends ji{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new zt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Gc=new de,sl=new wn,zr=new Sn,kr=new U,rs=class extends yi{constructor(t=new we,e=new oo){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,r=t.params.Points.threshold,o=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),zr.copy(i.boundingSphere),zr.applyMatrix4(n),zr.radius+=r,t.ray.intersectsSphere(zr)===!1)return;Gc.copy(n).invert(),sl.copy(t.ray).applyMatrix4(Gc);let a=r/n.getMaxScaleOnAxis(),l=a*a,c=i.index,p=i.attributes.position;if(c!==null){let d=Math.max(0,o.start),u=Math.min(c.count,o.start+o.count);for(let m=d,v=u;m<v;m++){let f=c.getX(m);kr.fromBufferAttribute(p,f),Wc(kr,f,l,n,t,e,this)}}else{let d=Math.max(0,o.start),u=Math.min(p.count,o.start+o.count);for(let m=d,v=u;m<v;m++)kr.fromBufferAttribute(p,m),Wc(kr,m,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=n.length;r<o;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Wc(s,t,e,i,n,r,o){let a=sl.distanceSqToPoint(s);if(a<e){let l=new U;sl.closestPointToPoint(s,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var zs=class extends Ke{constructor(t=[],e=Hi,i,n,r,o,a,l,c,h){super(t,e,i,n,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var ki=class extends Ke{constructor(t,e,i=_i,n,r,o,a=fe,l=fe,c,h=Ti,p=1){if(h!==Ti&&h!==Ri)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:p};super(d,n,r,o,a,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new ts(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ks=class extends ki{constructor(t,e=_i,i=Hi,n,r,o=fe,a=fe,l,c=Ti){let h={width:t,height:t,depth:1},p=[h,h,h,h,h,h];super(t,t,e,i,n,r,o,a,l,c),this.image=p,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Vs=class extends Ke{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},os=class s extends we{constructor(t=1,e=1,i=1,n=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:r,depthSegments:o};let a=this;n=Math.floor(n),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],p=[],d=0,u=0;m("z","y","x",-1,-1,i,e,t,o,r,0),m("z","y","x",1,-1,i,e,-t,o,r,1),m("x","z","y",1,1,t,i,e,n,o,2),m("x","z","y",1,-1,t,i,-e,n,o,3),m("x","y","z",1,-1,t,e,i,n,r,4),m("x","y","z",-1,-1,t,e,-i,n,r,5),this.setIndex(l),this.setAttribute("position",new te(c,3)),this.setAttribute("normal",new te(h,3)),this.setAttribute("uv",new te(p,2));function m(v,f,g,S,R,A,w,y,x,M,C){let T=A/x,N=w/M,O=A/2,L=w/2,P=y/2,B=x+1,X=M+1,z=0,G=0,k=new U;for(let K=0;K<X;K++){let nt=K*N-L;for(let ut=0;ut<B;ut++){let At=ut*T-O;k[v]=At*S,k[f]=nt*R,k[g]=P,c.push(k.x,k.y,k.z),k[v]=0,k[f]=0,k[g]=y>0?1:-1,h.push(k.x,k.y,k.z),p.push(ut/x),p.push(1-K/M),z+=1}}for(let K=0;K<M;K++)for(let nt=0;nt<x;nt++){let ut=d+nt+B*K,At=d+nt+B*(K+1),Z=d+(nt+1)+B*(K+1),st=d+(nt+1)+B*K;l.push(ut,At,st),l.push(At,Z,st),G+=6}a.addGroup(u,G,C),u+=G,d+=z}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var tn=class s extends we{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let r=t/2,o=e/2,a=Math.floor(i),l=Math.floor(n),c=a+1,h=l+1,p=t/a,d=e/l,u=[],m=[],v=[],f=[];for(let g=0;g<h;g++){let S=g*d-o;for(let R=0;R<c;R++){let A=R*p-r;m.push(A,-S,0),v.push(0,0,1),f.push(R/a),f.push(1-g/l)}}for(let g=0;g<l;g++)for(let S=0;S<a;S++){let R=S+c*g,A=S+c*(g+1),w=S+1+c*(g+1),y=S+1+c*g;u.push(R,A,y),u.push(A,w,y)}this.setIndex(u),this.setAttribute("position",new te(m,3)),this.setAttribute("normal",new te(v,3)),this.setAttribute("uv",new te(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}};var Hs=class s extends we{constructor(t=1,e=32,i=16,n=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(o+a,Math.PI),c=0,h=[],p=new U,d=new U,u=[],m=[],v=[],f=[];for(let g=0;g<=i;g++){let S=[],R=g/i,A=o+R*a,w=t*Math.cos(A),y=Math.sqrt(t*t-w*w),x=0;g===0&&o===0?x=.5/e:g===i&&l===Math.PI&&(x=-.5/e);for(let M=0;M<=e;M++){let C=M/e,T=n+C*r;p.x=-y*Math.cos(T),p.y=w,p.z=y*Math.sin(T),m.push(p.x,p.y,p.z),d.copy(p).normalize(),v.push(d.x,d.y,d.z),f.push(C+x,1-R),S.push(c++)}h.push(S)}for(let g=0;g<i;g++)for(let S=0;S<e;S++){let R=h[g][S+1],A=h[g][S],w=h[g+1][S],y=h[g+1][S+1];(g!==0||o>0)&&u.push(R,A,y),(g!==i-1||l<Math.PI)&&u.push(A,w,y)}this.setIndex(u),this.setAttribute("position",new te(m,3)),this.setAttribute("normal",new te(v,3)),this.setAttribute("uv",new te(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function Pn(s){let t={};for(let e in s){t[e]={};for(let i in s[e]){let n=s[e][i];if(qc(n))n.isRenderTargetTexture?(Ft("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(qc(n[0])){let r=[];for(let o=0,a=n.length;o<a;o++)r[o]=n[o].clone();t[e][i]=r}else t[e][i]=n.slice();else t[e][i]=n}}return t}function He(s){let t={};for(let e=0;e<s.length;e++){let i=Pn(s[e]);for(let n in i)t[n]=i[n]}return t}function qc(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function zd(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Ul(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Yt.workingColorSpace}var In={clone:Pn,merge:He},kd=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vd=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,pe=class extends ji{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=kd,this.fragmentShader=Vd,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Pn(t.uniforms),this.uniformsGroups=zd(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let o=this.uniforms[n].value;o&&o.isTexture?e.uniforms[n]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[n]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[n]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[n]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[n]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[n]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[n]={type:"m4",value:o.toArray()}:e.uniforms[n]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new zt().setHex(n.value);break;case"v2":this.uniforms[i].value=new wt().fromArray(n.value);break;case"v3":this.uniforms[i].value=new U().fromArray(n.value);break;case"v4":this.uniforms[i].value=new oe().fromArray(n.value);break;case"m3":this.uniforms[i].value=new Ot().fromArray(n.value);break;case"m4":this.uniforms[i].value=new de().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},ao=class extends pe{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}};var lo=class extends ji{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=xh,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},co=class extends ji{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Xn(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Vr(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}var en=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],r=e[i-1];i:{t:{let o;e:{n:if(!(t<n)){for(let a=i+2;;){if(n===void 0){if(t<r)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===a)break;if(r=n,n=e[++i],t<n)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(i=2,r=a);for(let l=i-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=r,r=e[--i-1],t>=r)break t}o=i,i=0;break e}break i}for(;i<o;){let a=i+o>>>1;t<e[a]?o=a:i=a+1}if(n=e[i],r=e[i-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,r,n)}return this.interpolate_(i,r,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,r=t*n;for(let o=0;o!==n;++o)e[o]=i[r+o];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ho=class extends en{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:el,endingEnd:el}}intervalChanged_(t,e,i){let n=this.parameterPositions,r=t-2,o=t+1,a=n[r],l=n[o];if(a===void 0)switch(this.getSettings_().endingStart){case il:r=t,a=2*e-i;break;case nl:r=n.length-2,a=e+n[r]-n[r+1];break;default:r=t,a=i}if(l===void 0)switch(this.getSettings_().endingEnd){case il:o=t,l=2*i-e;break;case nl:o=1,l=i+n[1]-n[0];break;default:o=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-a),this._weightNext=c/(l-i),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this._offsetPrev,p=this._offsetNext,d=this._weightPrev,u=this._weightNext,m=(i-e)/(n-e),v=m*m,f=v*m,g=-d*f+2*d*v-d*m,S=(1+d)*f+(-1.5-2*d)*v+(-.5+d)*m+1,R=(-1-u)*f+(1.5+u)*v+.5*m,A=u*f-u*v;for(let w=0;w!==a;++w)r[w]=g*o[h+w]+S*o[c+w]+R*o[l+w]+A*o[p+w];return r}},uo=class extends en{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=(i-e)/(n-e),p=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*p+o[l+d]*h;return r}},fo=class extends en{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},po=class extends en{interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=t*a,c=l-a,h=this.inTangents,p=this.outTangents;if(!h||!p){let m=(i-e)/(n-e),v=1-m;for(let f=0;f!==a;++f)r[f]=o[c+f]*v+o[l+f]*m;return r}let d=a*2,u=t-1;for(let m=0;m!==a;++m){let v=o[c+m],f=o[l+m],g=u*d+m*2,S=p[g],R=p[g+1],A=t*d+m*2,w=h[A],y=h[A+1],x=Gd(i,e,S,w,n);r[m]=Dh(x,v,R,y,f)}return r}};function Dh(s,t,e,i,n){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*i+s*s*s*n}function Hd(s,t,e,i,n){let r=1-s;return 3*r*r*(e-t)+6*r*s*(i-e)+3*s*s*(n-i)}function Gd(s,t,e,i,n){let r=(s-t)/(n-t);for(let o=0;o<8;o++){let a=Dh(r,t,e,i,n)-s;if(Math.abs(a)<1e-10)break;let l=Hd(r,t,e,i,n);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var si=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Xn(e,this.TimeBufferType),this.values=Xn(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:Xn(t.times,Array),values:Xn(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),Vr(t.settings)&&(i.settings={inTangents:Xn(t.settings.inTangents,Array),outTangents:Xn(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new fo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new uo(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new ho(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new po(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Ps:e=this.InterpolantFactoryMethodDiscrete;break;case eo:e=this.InterpolantFactoryMethodLinear;break;case qr:e=this.InterpolantFactoryMethodSmooth;break;case tl:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return Ft("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Ps;case this.InterpolantFactoryMethodLinear:return eo;case this.InterpolantFactoryMethodSmooth:return qr;case this.InterpolantFactoryMethodBezier:return tl}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;Vr(this.settings)&&(Xc(this.settings.inTangents,t),Xc(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;Vr(this.settings)&&(Yc(this.settings.inTangents,t),Yc(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,r=0,o=n-1;for(;r!==n&&i[r]<t;)++r;for(;o!==-1&&i[o]>e;)--o;if(++o,r!==0||o!==n){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=i.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Nt("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,r=i.length;r===0&&(Nt("KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let l=i[a];if(typeof l=="number"&&isNaN(l)){Nt("KeyframeTrack: Time is not a valid number.",this,a,l),t=!1;break}if(o!==null&&o>l){Nt("KeyframeTrack: Out of order keys.",this,a,l,o),t=!1;break}o=l}if(n!==void 0&&sd(n))for(let a=0,l=n.length;a!==l;++a){let c=n[a];if(isNaN(c)){Nt("KeyframeTrack: Value is not a valid number.",this,a,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===qr,r=t.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=t[a],h=t[a+1];if(c!==h&&(a!==1||c!==t[0]))if(n)l=!0;else{let p=a*i,d=p-i,u=p+i;for(let m=0;m!==i;++m){let v=e[p+m];if(v!==e[d+m]||v!==e[u+m]){l=!0;break}}}if(l){if(a!==o){t[o]=t[a];let p=a*i,d=o*i;for(let u=0;u!==i;++u)e[d+u]=e[p+u]}++o}}if(r>0){t[o]=t[r];for(let a=r*i,l=o*i,c=0;c!==i;++c)e[l+c]=e[a+c];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,Vr(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Xc(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]+=t}function Yc(s,t){for(let e=0,i=s.length;e!==i;e+=2)s[e]*=t}si.prototype.ValueTypeName="";si.prototype.TimeBufferType=Float32Array;si.prototype.ValueBufferType=Float32Array;si.prototype.DefaultInterpolation=eo;var nn=class extends si{constructor(t,e,i){super(t,e,i)}};nn.prototype.ValueTypeName="bool";nn.prototype.ValueBufferType=Array;nn.prototype.DefaultInterpolation=Ps;nn.prototype.InterpolantFactoryMethodLinear=void 0;nn.prototype.InterpolantFactoryMethodSmooth=void 0;var mo=class extends si{constructor(t,e,i,n){super(t,e,i,n)}};mo.prototype.ValueTypeName="color";var go=class extends si{constructor(t,e,i,n){super(t,e,i,n)}};go.prototype.ValueTypeName="number";var xo=class extends en{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(i-e)/(n-e),c=t*a;for(let h=c+a;c!==h;c+=4)ni.slerpFlat(r,0,o,c-a,o,c,l);return r}},Gs=class extends si{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new xo(this.times,this.values,this.getValueSize(),t)}};Gs.prototype.ValueTypeName="quaternion";Gs.prototype.InterpolantFactoryMethodSmooth=void 0;var sn=class extends si{constructor(t,e,i){super(t,e,i)}};sn.prototype.ValueTypeName="string";sn.prototype.ValueBufferType=Array;sn.prototype.DefaultInterpolation=Ps;sn.prototype.InterpolantFactoryMethodLinear=void 0;sn.prototype.InterpolantFactoryMethodSmooth=void 0;var vo=class extends si{constructor(t,e,i,n){super(t,e,i,n)}};vo.prototype.ValueTypeName="vector";var yo=class{constructor(t,e,i){let n=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){a++,r===!1&&n.onStart!==void 0&&n.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,n.onProgress!==void 0&&n.onProgress(h,o,a),o===a&&(r=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,p){return c.push(h,p),this},this.removeHandler=function(h){let p=c.indexOf(h);return p!==-1&&c.splice(p,2),this},this.getHandler=function(h){for(let p=0,d=c.length;p<d;p+=2){let u=c[p],m=c[p+1];if(u.global&&(u.lastIndex=0),u.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Nh=new yo,_o=class{constructor(t){this.manager=t!==void 0?t:Nh,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,r){i.load(t,n,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};_o.DEFAULT_MATERIAL_NAME="__DEFAULT";var Hr=new U,Gr=new ni,wi=new U,En=class extends yi{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new de,this.projectionMatrix=new de,this.projectionMatrixInverse=new de,this.coordinateSystem=ci,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Hr,Gr,wi),wi.x===1&&wi.y===1&&wi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Hr,Gr,wi.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let n=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(Hr,Gr,wi),wi.x===1&&wi.y===1&&wi.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Hr,Gr,wi.set(1,1,1)).invert(),n}clone(){return new this.constructor().copy(this)}},Ki=new U,Zc=new wt,Kc=new wt,qe=class extends En{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=$n*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Rs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return $n*2*Math.atan(Math.tan(Rs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Ki.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Ki.x,Ki.y).multiplyScalar(-t/Ki.z),Ki.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Ki.x,Ki.y).multiplyScalar(-t/Ki.z)}getViewSize(t,e){return this.getViewBounds(t,Zc,Kc),e.subVectors(Kc,Zc)}setViewOffset(t,e,i,n,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Rs*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,r=-.5*n,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*n/l,e-=o.offsetY*i/c,n*=o.width/l,i*=o.height/c}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var as=class extends En{constructor(t=-1,e=1,i=1,n=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,r=i-t,o=i+t,a=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}};var ls=class extends we{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var Yn=-90,Zn=1,cs=class extends yi{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new qe(Yn,Zn,t,e);n.layers=this.layers,this.add(n);let r=new qe(Yn,Zn,t,e);r.layers=this.layers,this.add(r);let o=new qe(Yn,Zn,t,e);o.layers=this.layers,this.add(o);let a=new qe(Yn,Zn,t,e);a.layers=this.layers,this.add(a);let l=new qe(Yn,Zn,t,e);l.layers=this.layers,this.add(l);let c=new qe(Yn,Zn,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,r,o,a,l]=e;for(let c of e)this.remove(c);if(t===ci)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ls)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,p=t.getRenderTarget(),d=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let v=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let f=!1;t.isWebGLRenderer===!0?f=t.state.buffers.depth.getReversed():f=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(i,1,n),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,2,n),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,3,n),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=v,t.setRenderTarget(i,5,n),f&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(p,d,u),t.xr.enabled=m,i.texture.needsPMREMUpdate=!0}},bo=class extends qe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},Ws=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=Wd.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Wd(){this._document.hidden===!1&&this.reset()}var Ol="\\[\\]\\.:\\/",qd=new RegExp("["+Ol+"]","g"),Bl="[^"+Ol+"]",Xd="[^"+Ol.replace("\\.","")+"]",Yd=/((?:WC+[\/:])*)/.source.replace("WC",Bl),Zd=/(WCOD+)?/.source.replace("WCOD",Xd),Kd=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Bl),Jd=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Bl),Qd=new RegExp("^"+Yd+Zd+Kd+Jd+"$"),jd=["material","materials","bones","map"],Wr=["__proto__","constructor","prototype"],rl=class{constructor(t,e,i){let n=i||ue.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=i.length;n!==r;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},ue=class s{constructor(t,e,i){this.path=e,this.parsedPath=i||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,i):new s(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(qd,"")}static parseTrackName(t){let e=Qd.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let r=i.nodeName.substring(n+1);jd.indexOf(r)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=r)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let l=i(a.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,r=i.length;n!==r;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){Ft("PropertyBinding: No target node found for track: "+this.path+".");return}if(Wr.includes(i)||Wr.includes(e.objectIndex)||Wr.includes(n)||Wr.includes(r)){Nt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Nt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Nt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Nt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Nt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Nt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Nt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Nt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let o=t[n];if(o===void 0){let c=e.nodeName;Nt("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?a=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Nt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Nt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(o[r]===void 0){Nt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ue.Composite=rl;ue.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ue.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ue.prototype.GetterByBindingType=[ue.prototype._getValue_direct,ue.prototype._getValue_array,ue.prototype._getValue_arrayElement,ue.prototype._getValue_toArray];ue.prototype.SetterByBindingTypeAndVersioning=[[ue.prototype._setValue_direct,ue.prototype._setValue_direct_setNeedsUpdate,ue.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ue.prototype._setValue_array,ue.prototype._setValue_array_setNeedsUpdate,ue.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ue.prototype._setValue_arrayElement,ue.prototype._setValue_arrayElement_setNeedsUpdate,ue.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ue.prototype._setValue_fromArray,ue.prototype._setValue_fromArray_setNeedsUpdate,ue.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Tx=new Float32Array(1);var rn=class{constructor(t=1,e=0,i=0){this.radius=t,this.phi=e,this.theta=i}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Gt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Gt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var ol=class{static{this.prototype.isMatrix2=!0}constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let r=this.elements;return r[0]=t,r[2]=e,r[1]=i,r[3]=n,this}};var qs=class extends vi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}};function zl(s,t,e,i){let n=$d(i);switch(e){case Al:return s*t;case Tl:return s*t/n.components*n.byteLength;case Ro:return s*t/n.components*n.byteLength;case hn:return s*t*2/n.components*n.byteLength;case Co:return s*t*2/n.components*n.byteLength;case El:return s*t*3/n.components*n.byteLength;case oi:return s*t*4/n.components*n.byteLength;case Po:return s*t*4/n.components*n.byteLength;case Qs:case js:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case $s:case tr:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Lo:case No:return Math.max(s,16)*Math.max(t,8)/4;case Io:case Do:return Math.max(s,8)*Math.max(t,8)/2;case Fo:case Uo:case Bo:case zo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Oo:case er:case ko:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Vo:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ho:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case Go:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Wo:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case qo:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Xo:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Zo:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case Ko:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case Jo:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case Qo:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case jo:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case $o:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case ta:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ea:case ia:case na:return Math.ceil(s/4)*Math.ceil(t/4)*16;case sa:case ra:return Math.ceil(s/4)*Math.ceil(t/4)*8;case ir:case oa:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function $d(s){switch(s){case ri:case bl:return{byteLength:1,components:1};case fs:case Ml:case Me:return{byteLength:2,components:1};case Eo:case To:return{byteLength:2,components:4};case _i:case Ao:case Je:return{byteLength:4,components:1};case Sl:case wl:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?Ft("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function iu(){let s=null,t=!1,e=null,i=null;function n(r,o){i=s.requestAnimationFrame(n),e(r,o)}return{start:function(){t!==!0&&e!==null&&s!==null&&(i=s.requestAnimationFrame(n),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function ef(s){let t=new WeakMap;function e(l,c){let h=l.array,p=l.usage,d=h.byteLength,u=s.createBuffer();s.bindBuffer(c,u),s.bufferData(c,h,p),l.onUploadCallback();let m;if(h instanceof Float32Array)m=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)m=s.HALF_FLOAT;else if(h instanceof Uint16Array)m=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)m=s.SHORT;else if(h instanceof Uint32Array)m=s.UNSIGNED_INT;else if(h instanceof Int32Array)m=s.INT;else if(h instanceof Int8Array)m=s.BYTE;else if(h instanceof Uint8Array)m=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)m=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:u,type:m,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function i(l,c,h){let p=c.array,d=c.updateRanges;if(s.bindBuffer(h,l),d.length===0)s.bufferSubData(h,0,p);else{d.sort(n);let u=0;for(let m=1;m<d.length;m++){let v=d[u],f=d[m];f.start<=v.start+v.count+1?v.count=Math.max(v.count,f.start+f.count-v.start):(++u,d[u]=f)}d.length=u+1;for(let m=0,v=d.length;m<v;m++){let f=d[m];s.bufferSubData(h,f.start*p.BYTES_PER_ELEMENT,p,f.start,f.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function o(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(s.deleteBuffer(c.buffer),t.delete(l))}function a(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let p=t.get(l);(!p||p.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:r,remove:o,update:a}}var nf=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,sf=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,rf=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,of=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,af=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,lf=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,cf=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,hf=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,uf=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,df=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,ff=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,pf=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,mf=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,gf=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,xf=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,vf=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,yf=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,_f=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,bf=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Mf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Sf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,wf=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Af=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ef=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Tf=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,Rf=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Cf=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Pf=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,If=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Lf="gl_FragColor = linearToOutputTexel( gl_FragColor );",Df=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Nf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Ff=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Uf=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Of=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Bf=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,zf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,kf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Vf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Hf=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Gf=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Wf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,qf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Xf=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Yf=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,Zf=`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,Kf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Jf=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Qf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,jf=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,$f=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,tp=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,ep=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ip=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,np=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,sp=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,rp=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,op=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ap=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lp=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,cp=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,hp=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,up=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,dp=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,fp=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,pp=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,mp=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,gp=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,xp=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vp=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,yp=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,_p=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bp=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Mp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Sp=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wp=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ap=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Ep=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Tp=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Rp=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Cp=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Pp=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ip=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Lp=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Dp=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Np=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Fp=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Up=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Op=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Bp=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,zp=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,kp=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Vp=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Hp=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Gp=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Wp=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,qp=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Xp=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Yp=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Zp=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Kp=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Jp=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Qp=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,jp=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,$p=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,tm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,em=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,im=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,nm=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,rm=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,om=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,am=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,cm=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,hm=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,um=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,dm=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,fm=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pm=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,mm=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,gm=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,xm=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vm=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,ym=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_m=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,bm=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mm=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Sm=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,wm=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Am=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Em=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Tm=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rm=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Cm=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Pm=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Im=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Lm=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dm=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Nm=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fm=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ht={alphahash_fragment:nf,alphahash_pars_fragment:sf,alphamap_fragment:rf,alphamap_pars_fragment:of,alphatest_fragment:af,alphatest_pars_fragment:lf,aomap_fragment:cf,aomap_pars_fragment:hf,batching_pars_vertex:uf,batching_vertex:df,begin_vertex:ff,beginnormal_vertex:pf,bsdfs:mf,iridescence_fragment:gf,bumpmap_pars_fragment:xf,clipping_planes_fragment:vf,clipping_planes_pars_fragment:yf,clipping_planes_pars_vertex:_f,clipping_planes_vertex:bf,color_fragment:Mf,color_pars_fragment:Sf,color_pars_vertex:wf,color_vertex:Af,common:Ef,defaultnormal_vertex:Tf,displacementmap_pars_vertex:Rf,displacementmap_vertex:Cf,emissivemap_fragment:Pf,emissivemap_pars_fragment:If,colorspace_fragment:Lf,colorspace_pars_fragment:Df,envmap_fragment:Nf,envmap_common_pars_fragment:Ff,envmap_pars_fragment:Uf,envmap_pars_vertex:Of,envmap_physical_pars_fragment:Zf,envmap_vertex:Bf,fog_vertex:zf,fog_pars_vertex:kf,fog_fragment:Vf,fog_pars_fragment:Hf,gradientmap_pars_fragment:Gf,lightmap_pars_fragment:Wf,lights_lambert_fragment:qf,lights_lambert_pars_fragment:Xf,lights_pars_begin:Yf,lights_toon_fragment:Kf,lights_toon_pars_fragment:Jf,lights_phong_fragment:Qf,lights_phong_pars_fragment:jf,lights_physical_fragment:$f,lights_physical_pars_fragment:tp,lights_fragment_begin:ep,lights_fragment_maps:ip,lights_fragment_end:np,lightprobes_pars_fragment:sp,logdepthbuf_fragment:rp,logdepthbuf_pars_fragment:op,logdepthbuf_pars_vertex:ap,logdepthbuf_vertex:lp,map_fragment:cp,map_pars_fragment:hp,map_particle_fragment:up,map_particle_pars_fragment:dp,metalnessmap_fragment:fp,metalnessmap_pars_fragment:pp,morphinstance_vertex:mp,morphcolor_vertex:gp,morphnormal_vertex:xp,morphtarget_pars_vertex:vp,morphtarget_vertex:yp,normal_fragment_begin:_p,normal_fragment_maps:bp,normal_pars_fragment:Mp,normal_pars_vertex:Sp,normal_vertex:wp,normalmap_pars_fragment:Ap,clearcoat_normal_fragment_begin:Ep,clearcoat_normal_fragment_maps:Tp,clearcoat_pars_fragment:Rp,iridescence_pars_fragment:Cp,opaque_fragment:Pp,packing:Ip,premultiplied_alpha_fragment:Lp,project_vertex:Dp,dithering_fragment:Np,dithering_pars_fragment:Fp,roughnessmap_fragment:Up,roughnessmap_pars_fragment:Op,shadowmap_pars_fragment:Bp,shadowmap_pars_vertex:zp,shadowmap_vertex:kp,shadowmask_pars_fragment:Vp,skinbase_vertex:Hp,skinning_pars_vertex:Gp,skinning_vertex:Wp,skinnormal_vertex:qp,specularmap_fragment:Xp,specularmap_pars_fragment:Yp,tonemapping_fragment:Zp,tonemapping_pars_fragment:Kp,transmission_fragment:Jp,transmission_pars_fragment:Qp,uv_pars_fragment:jp,uv_pars_vertex:$p,uv_vertex:tm,worldpos_vertex:em,background_vert:im,background_frag:nm,backgroundCube_vert:sm,backgroundCube_frag:rm,cube_vert:om,cube_frag:am,depth_vert:lm,depth_frag:cm,distance_vert:hm,distance_frag:um,equirect_vert:dm,equirect_frag:fm,linedashed_vert:pm,linedashed_frag:mm,meshbasic_vert:gm,meshbasic_frag:xm,meshlambert_vert:vm,meshlambert_frag:ym,meshmatcap_vert:_m,meshmatcap_frag:bm,meshnormal_vert:Mm,meshnormal_frag:Sm,meshphong_vert:wm,meshphong_frag:Am,meshphysical_vert:Em,meshphysical_frag:Tm,meshtoon_vert:Rm,meshtoon_frag:Cm,points_vert:Pm,points_frag:Im,shadow_vert:Lm,shadow_frag:Dm,sprite_vert:Nm,sprite_frag:Fm},ar=class extends xe{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new zs(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},n=new os(5,5,5),r=new pe({name:"CubemapFromEquirect",uniforms:Pn(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:Ie,blending:Vi});r.uniforms.tEquirect.value=e;let o=new Ve(n,r),a=e.minFilter;return e.minFilter===Rn&&(e.minFilter=Xe),new cs(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,i,n);t.setRenderTarget(r)}},ha=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new cs(1,10,null),this._boxMesh=new Ve(new os(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===Hi||t.mapping===cn?(this._cubemapMaterial===null&&(this._cubemapMaterial=Uh(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Fh(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let n=this._boxMesh,r=this._cubeCamera;n.material=i,r.renderTarget=t,r.activeMipmapLevel=e;let o=t.width>>e;t.viewport.set(0,0,o,o),r.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Uh(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Fh(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function ua(s,t,e){return new ar(s,{minFilter:Rn,generateMipmaps:t,type:Me,colorSpace:Mn,depthBuffer:e})}function gs(s,t,e){return new pe({name:s,uniforms:t,vertexShader:Ht.cube_vert,fragmentShader:e,side:Ie,blending:Vi,depthTest:!1,depthWrite:!1})}function Fh(s){return gs(s+"EquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Uh(s){return gs(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var Um=256,Oh=256,Om=512,Hl=class{constructor(t){this._cubeMapGenerator=new ha(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let n=e*9-1,r=(n<0?Math.max(n+1,0):Math.pow(2,n))/64,o=Math.min(Math.max(sr(6/r),16),Um),a=Math.min(2*o,Oh),l=2/a,c=2/o,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==o&&(i.dispose(),i=null),i===null&&(i=ua(o,!1,!1),i.texture.minFilter=Xe);let p=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Bm());let d=this._blurMaterial.uniforms;return d.envMap.value=p.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(p.width/a),d.sourceSize.value=a,d.radius.value=o>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,n=t.mapping===Hi||t.mapping===cn?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(sr(n),Oh),Om);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=ua(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Bm(){return gs("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var vt={common:{diffuse:{value:new zt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Ot}},envmap:{envMap:{value:null},envMapRotation:{value:new Ot},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Ot}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Ot}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Ot},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Ot},normalScale:{value:new wt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Ot},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Ot}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Ot}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Ot}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new zt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new zt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0},uvTransform:{value:new Ot}},sprite:{diffuse:{value:new zt(16777215)},opacity:{value:1},center:{value:new wt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Ot},alphaMap:{value:null},alphaMapTransform:{value:new Ot},alphaTest:{value:0}}},Pi={basic:{uniforms:He([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.fog]),vertexShader:Ht.meshbasic_vert,fragmentShader:Ht.meshbasic_frag},lambert:{uniforms:He([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new zt(0)},envMapIntensity:{value:1}}]),vertexShader:Ht.meshlambert_vert,fragmentShader:Ht.meshlambert_frag},phong:{uniforms:He([vt.common,vt.specularmap,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,vt.lights,{emissive:{value:new zt(0)},specular:{value:new zt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphong_vert,fragmentShader:Ht.meshphong_frag},standard:{uniforms:He([vt.common,vt.envmap,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.roughnessmap,vt.metalnessmap,vt.fog,vt.lights,{emissive:{value:new zt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag},toon:{uniforms:He([vt.common,vt.aomap,vt.lightmap,vt.emissivemap,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.gradientmap,vt.fog,vt.lights,{emissive:{value:new zt(0)}}]),vertexShader:Ht.meshtoon_vert,fragmentShader:Ht.meshtoon_frag},matcap:{uniforms:He([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,vt.fog,{matcap:{value:null}}]),vertexShader:Ht.meshmatcap_vert,fragmentShader:Ht.meshmatcap_frag},points:{uniforms:He([vt.points,vt.fog]),vertexShader:Ht.points_vert,fragmentShader:Ht.points_frag},dashed:{uniforms:He([vt.common,vt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Ht.linedashed_vert,fragmentShader:Ht.linedashed_frag},depth:{uniforms:He([vt.common,vt.displacementmap]),vertexShader:Ht.depth_vert,fragmentShader:Ht.depth_frag},normal:{uniforms:He([vt.common,vt.bumpmap,vt.normalmap,vt.displacementmap,{opacity:{value:1}}]),vertexShader:Ht.meshnormal_vert,fragmentShader:Ht.meshnormal_frag},sprite:{uniforms:He([vt.sprite,vt.fog]),vertexShader:Ht.sprite_vert,fragmentShader:Ht.sprite_frag},background:{uniforms:{uvTransform:{value:new Ot},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Ht.background_vert,fragmentShader:Ht.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Ot}},vertexShader:Ht.backgroundCube_vert,fragmentShader:Ht.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Ht.cube_vert,fragmentShader:Ht.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Ht.equirect_vert,fragmentShader:Ht.equirect_frag},distance:{uniforms:He([vt.common,vt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Ht.distance_vert,fragmentShader:Ht.distance_frag},shadow:{uniforms:He([vt.lights,vt.fog,{color:{value:new zt(0)},opacity:{value:1}}]),vertexShader:Ht.shadow_vert,fragmentShader:Ht.shadow_frag}};Pi.physical={uniforms:He([Pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Ot},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Ot},clearcoatNormalScale:{value:new wt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Ot},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Ot},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Ot},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Ot},sheen:{value:0},sheenColor:{value:new zt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Ot},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Ot},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Ot},transmissionSamplerSize:{value:new wt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Ot},attenuationDistance:{value:0},attenuationColor:{value:new zt(0)},specularColor:{value:new zt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Ot},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Ot},anisotropyVector:{value:new wt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Ot}}]),vertexShader:Ht.meshphysical_vert,fragmentShader:Ht.meshphysical_frag};var la={r:0,b:0,g:0},zm=new de,nu=new Ot;nu.set(-1,0,0,0,1,0,0,0,1);function km(s,t,e,i,n,r){let o=new zt(0),a=n===!0?0:1,l,c,h=null,p=0,d=null,u=new WeakMap,m=null;function v(w){let y=w.isScene===!0?w.background:null;if(y&&y.isTexture){let x=y.mapping;(x===Hi||x===cn||x===Ks||x===Js)&&w.backgroundBlurriness>0&&y.isPMREMTexture===!1?y=f(w):y=t.get(y)}return y}function f(w){let y=w.background,x=u.get(w);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},u.set(w,x));let M=w.backgroundBlurriness;if(x.texture!==y||x.version!==y.pmremVersion||x.blurriness!==M){let C=y.image;if(!(C&&(y.isCubeTexture===!0?C.length===6&&C.includes(void 0)===!1:C.height>0)))return null;m===null&&(m=new Hl(s)),x.renderTarget=m.fromTexture(y,M,x.renderTarget),x.texture!==y&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),y.addEventListener("dispose",x.onTextureDispose),x.texture=y),x.version=y.pmremVersion,x.blurriness=M}return x.renderTarget.texture}function g(w){let y=!1,x=v(w);x===null?R(o,a):x&&x.isColor&&(R(x,1),y=!0);let M=s.xr.getEnvironmentBlendMode();M==="additive"?e.buffers.color.setClear(0,0,0,1,r):M==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||y)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function S(w,y){let x=v(y);x&&x.isCubeTexture?(c===void 0&&(c=new Ve(new os(1,1,1),new pe({name:"BackgroundCubeMaterial",uniforms:Pn(Pi.backgroundCube.uniforms),vertexShader:Pi.backgroundCube.vertexShader,fragmentShader:Pi.backgroundCube.fragmentShader,side:Ie,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(M,C,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=y.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(zm.makeRotationFromEuler(y.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(nu),c.material.toneMapped=Yt.getTransfer(x.colorSpace)!==jt,(h!==x||p!==x.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=x,p=x.version,d=s.toneMapping),c.layers.enableAll(),w.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new Ve(new tn(2,2),new pe({name:"BackgroundMaterial",uniforms:Pn(Pi.background.uniforms),vertexShader:Pi.background.vertexShader,fragmentShader:Pi.background.fragmentShader,side:ln,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=y.backgroundIntensity,l.material.toneMapped=Yt.getTransfer(x.colorSpace)!==jt,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||p!==x.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=x,p=x.version,d=s.toneMapping),l.layers.enableAll(),w.unshift(l,l.geometry,l.material,0,0,null))}function R(w,y){w.getRGB(la,Ul(s)),e.buffers.color.setClear(la.r,la.g,la.b,y,r)}function A(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),u=new WeakMap,m!==null&&(m.dispose(),m=null)}return{getClearColor:function(){return o},setClearColor:function(w,y=1){o.set(w),a=y,R(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(w){a=w,R(o,a)},render:g,addToRenderList:S,dispose:A}}function Vm(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),i={},n=d(null),r=n,o=!1;function a(N,O,L,P,B){let X=!1,z=p(N,P,L,O);r!==z&&(r=z,c(r.object)),X=u(N,P,L,B),X&&m(N,P,L,B),B!==null&&t.update(B,s.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,A(N,O,L,P),B!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function l(){return s.createVertexArray()}function c(N){return s.bindVertexArray(N)}function h(N){return s.deleteVertexArray(N)}function p(N,O,L,P){let B=P.wireframe===!0,X=i[O.id];X===void 0&&(X={},i[O.id]=X);let z=N.isInstancedMesh===!0?N.id:0,G=X[z];G===void 0&&(G={},X[z]=G);let k=G[L.id];k===void 0&&(k={},G[L.id]=k);let K=k[B];return K===void 0&&(K=d(l()),k[B]=K),K}function d(N){let O=[],L=[],P=[];for(let B=0;B<e;B++)O[B]=0,L[B]=0,P[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:O,enabledAttributes:L,attributeDivisors:P,object:N,attributes:{},index:null}}function u(N,O,L,P){let B=r.attributes,X=O.attributes,z=0,G=L.getAttributes();for(let k in G)if(G[k].location>=0){let nt=B[k],ut=X[k];if(ut===void 0&&(k==="instanceMatrix"&&N.instanceMatrix&&(ut=N.instanceMatrix),k==="instanceColor"&&N.instanceColor&&(ut=N.instanceColor)),nt===void 0||nt.attribute!==ut||ut&&nt.data!==ut.data)return!0;z++}return r.attributesNum!==z||r.index!==P}function m(N,O,L,P){let B={},X=O.attributes,z=0,G=L.getAttributes();for(let k in G)if(G[k].location>=0){let nt=X[k];nt===void 0&&(k==="instanceMatrix"&&N.instanceMatrix&&(nt=N.instanceMatrix),k==="instanceColor"&&N.instanceColor&&(nt=N.instanceColor));let ut={};ut.attribute=nt,nt&&nt.data&&(ut.data=nt.data),B[k]=ut,z++}r.attributes=B,r.attributesNum=z,r.index=P}function v(){let N=r.newAttributes;for(let O=0,L=N.length;O<L;O++)N[O]=0}function f(N){g(N,0)}function g(N,O){let L=r.newAttributes,P=r.enabledAttributes,B=r.attributeDivisors;L[N]=1,P[N]===0&&(s.enableVertexAttribArray(N),P[N]=1),B[N]!==O&&(s.vertexAttribDivisor(N,O),B[N]=O)}function S(){let N=r.newAttributes,O=r.enabledAttributes;for(let L=0,P=O.length;L<P;L++)O[L]!==N[L]&&(s.disableVertexAttribArray(L),O[L]=0)}function R(N,O,L,P,B,X,z){z===!0?s.vertexAttribIPointer(N,O,L,B,X):s.vertexAttribPointer(N,O,L,P,B,X)}function A(N,O,L,P){v();let B=P.attributes,X=L.getAttributes(),z=O.defaultAttributeValues;for(let G in X){let k=X[G];if(k.location>=0){let K=B[G];if(K===void 0&&(G==="instanceMatrix"&&N.instanceMatrix&&(K=N.instanceMatrix),G==="instanceColor"&&N.instanceColor&&(K=N.instanceColor)),K!==void 0){let nt=K.normalized,ut=K.itemSize,At=t.get(K);if(At===void 0)continue;let Z=At.buffer,st=At.type,dt=At.bytesPerElement,_t=st===s.INT||st===s.UNSIGNED_INT||K.gpuType===Ao;if(K.isInterleavedBufferAttribute){let lt=K.data,Rt=lt.isInterleavedBuffer===!0?lt.stride:lt.itemSize,$t=K.offset;if(lt.isInstancedInterleavedBuffer||lt.isInstancedBufferAttribute){for(let It=0;It<k.locationSize;It++)g(k.location+It,lt.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let It=0;It<k.locationSize;It++)f(k.location+It);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let It=0;It<k.locationSize;It++)R(k.location+It,ut/k.locationSize,st,nt,Rt*dt,($t+ut/k.locationSize*It)*dt,_t)}else{if(K.isInstancedBufferAttribute){for(let lt=0;lt<k.locationSize;lt++)g(k.location+lt,K.meshPerAttribute);N.isInstancedMesh!==!0&&P._maxInstanceCount===void 0&&(P._maxInstanceCount=K.meshPerAttribute*K.count)}else for(let lt=0;lt<k.locationSize;lt++)f(k.location+lt);s.bindBuffer(s.ARRAY_BUFFER,Z);for(let lt=0;lt<k.locationSize;lt++)R(k.location+lt,ut/k.locationSize,st,nt,ut*dt,ut/k.locationSize*lt*dt,_t)}}else if(z!==void 0){let nt=z[G];if(nt!==void 0)switch(nt.length){case 2:s.vertexAttrib2fv(k.location,nt);break;case 3:s.vertexAttrib3fv(k.location,nt);break;case 4:s.vertexAttrib4fv(k.location,nt);break;default:s.vertexAttrib1fv(k.location,nt)}}}}S()}function w(){C();for(let N in i){let O=i[N];for(let L in O){let P=O[L];for(let B in P){let X=P[B];for(let z in X)h(X[z].object),delete X[z];delete P[B]}}delete i[N]}}function y(N){if(i[N.id]===void 0)return;let O=i[N.id];for(let L in O){let P=O[L];for(let B in P){let X=P[B];for(let z in X)h(X[z].object),delete X[z];delete P[B]}}delete i[N.id]}function x(N){for(let O in i){let L=i[O];for(let P in L){let B=L[P];if(B[N.id]===void 0)continue;let X=B[N.id];for(let z in X)h(X[z].object),delete X[z];delete B[N.id]}}}function M(N){for(let O in i){let L=i[O],P=N.isInstancedMesh===!0?N.id:0,B=L[P];if(B!==void 0){for(let X in B){let z=B[X];for(let G in z)h(z[G].object),delete z[G];delete B[X]}delete L[P],Object.keys(L).length===0&&delete i[O]}}}function C(){T(),o=!0,r!==n&&(r=n,c(r.object))}function T(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:a,reset:C,resetDefaultState:T,dispose:w,releaseStatesOfGeometry:y,releaseStatesOfObject:M,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:f,disableUnusedAttributes:S}}function Hm(s,t,e){let i;function n(l){i=l}function r(l,c){s.drawArrays(i,l,c),e.update(c,i,1)}function o(l,c,h){h!==0&&(s.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function a(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let d=0;for(let u=0;u<h;u++)d+=c[u];e.update(d,i,1)}this.setMode=n,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Gm(s,t,e,i){let n;function r(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");n=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function o(x){return!(x!==oi&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(x){let M=x===Me&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==ri&&x!==Je&&!M&&i.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(Ft("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let p=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&p===!1;e.reversedDepthBuffer===!0&&p===!1&&Ft("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&p===!0&&Ft("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let u=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),f=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),S=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),R=s.getParameter(s.MAX_VARYING_VECTORS),A=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),w=s.getParameter(s.MAX_SAMPLES),y=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:p,maxTextures:u,maxVertexTextures:m,maxTextureSize:v,maxCubemapSize:f,maxAttributes:g,maxVertexUniforms:S,maxVaryings:R,maxFragmentUniforms:A,maxSamples:w,samples:y}}function Wm(s){let t=this,e=null,i=0,n=!1,r=!1,o=new ii,a=new Ot,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(p,d){let u=p.length!==0||d||i!==0||n;return n=d,i=p.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,d){e=h(p,d,0)},this.setState=function(p,d,u){let m=p.clippingPlanes,v=p.clipIntersection,f=p.clipShadows,g=s.get(p);if(!n||m===null||m.length===0||r&&!f)r?h(null):c();else{let S=r?0:i,R=S*4,A=g.clippingState||null;l.value=A,A=h(m,d,R,u);for(let w=0;w!==R;++w)A[w]=e[w];g.clippingState=A,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=S}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(p,d,u,m){let v=p!==null?p.length:0,f=null;if(v!==0){if(f=l.value,m!==!0||f===null){let g=u+v*4,S=d.matrixWorldInverse;a.getNormalMatrix(S),(f===null||f.length<g)&&(f=new Float32Array(g));for(let R=0,A=u;R!==v;++R,A+=4)o.copy(p[R]).applyMatrix4(S,a),o.normal.toArray(f,A),f[A+3]=o.constant}l.value=f,l.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,f}}var Bh=256,qm=3,Xm=20,su=256,ru=16,Ym=3,Zm=new U,Km=new zt,da=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new ha(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,r={}){let{size:o=256,position:a=Zm}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let p=l.autoClear,d=l.autoClearColor,u=l.autoClearDepth,m=l.autoClearStencil,v=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,v===null&&(t.background=l.getClearColor(Km));let f=new cs(i,n,h);return f.position.copy(a),f.update(l,t),l.autoClear=p,l.autoClearColor=d,l.autoClearDepth=u,l.autoClearStencil=m,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(Bh,sr(t))}_fromTexture(t,e){t.mapping===Hi||t.mapping===cn?this._setSize(t.image.length===0?Bh:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=ua(t,!1,!1),i=Math.log2(t)-qm;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=ua(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Jm(),this._integrationMaterial=Qm());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/ru);for(let o=0;o<=i;o++){let a=s.lodToRoughness(o,i);if(o>i-Ym)r.roughness.value=a,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let l=a>0?Math.log2(e)+.5*Math.log2(6/(su*Math.pow(a,4)))+.5:0;n.roughness.value=a,n.lodBias.value=l,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=jm());let i=this._blurMaterial,n=i.uniforms,r=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,i),n.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,i)}};function Jm(){return gs("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${su}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function Qm(){return gs("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:ru}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function jm(){return gs("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Xm}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function $m(s){let t=new WeakMap,e=new WeakMap,i=null;function n(d,u=!1){return d==null?null:u?o(d):r(d)}function r(d){if(d&&d.isTexture){let u=d.mapping;if(u===Ks||u===Js)if(t.has(d)){let m=t.get(d).texture;return a(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let v=new ar(m.height);return v.fromEquirectangularTexture(s,d),t.set(d,v),d.addEventListener("dispose",c),a(v.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let u=d.mapping,m=u===Ks||u===Js,v=u===Hi||u===cn;if(m||v){let f=e.get(d),g=f!==void 0?f.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return i===null&&(i=new da(s)),f=m?i.fromEquirectangular(d,f):i.fromCubemap(d,f),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),f.texture;if(f!==void 0)return f.texture;{let S=d.image;return m&&S&&S.height>0||v&&S&&l(S)?(i===null&&(i=new da(s)),f=m?i.fromEquirectangular(d):i.fromCubemap(d),f.texture.pmremVersion=d.pmremVersion,e.set(d,f),d.addEventListener("dispose",h),f.texture):null}}}return d}function a(d,u){return u===Ks?d.mapping=Hi:u===Js&&(d.mapping=cn),d}function l(d){let u=0,m=6;for(let v=0;v<m;v++)d[v]!==void 0&&u++;return u===m}function c(d){let u=d.target;u.removeEventListener("dispose",c);let m=t.get(u);m!==void 0&&(t.delete(u),m.dispose())}function h(d){let u=d.target;u.removeEventListener("dispose",h);let m=e.get(u);m!==void 0&&(e.delete(u),m.dispose())}function p(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:p}}function tg(s){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=s.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&Ei("WebGLRenderer: "+i+" extension not supported."),n}}}function eg(s,t,e,i){let n={},r=new WeakMap,o=new FinalizationRegistry(m=>delete n[m]);function a(m){l(m.target)}function l(m){m.index!==null&&t.remove(m.index);for(let f in m.attributes)t.remove(m.attributes[f]);m.removeEventListener("dispose",a),delete n[m.id],o.unregister(m);let v=r.get(m);v&&(t.remove(v),r.delete(m)),i.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,e.memory.geometries--}function c(m,v){return n[v.id]!==void 0||(v.addEventListener("dispose",a),n[v.id]=new WeakRef(v),o.register(v,v.id,v),e.memory.geometries++),v}function h(m){let v=m.attributes;for(let f in v)t.update(v[f],s.ARRAY_BUFFER)}function p(m){let v=m.index,f=m.attributes.position,g=0;if(f===void 0)return;let S=v!==null?v.count:f.count-1,R=f.count>=65535?Bs:Os,A=new R(Math.ceil(S/3)*6,1),w=A.array;if(v!==null){let x=v.array;g=v.version;for(let M=0,C=0;M<S;M+=3){let T=x[M+0],N=x[M+1],O=x[M+2];w[C++]=T,w[C++]=N,w[C++]=N,w[C++]=O,w[C++]=O,w[C++]=T}}else{g=f.version;for(let x=0,M=0;x<S;x+=3){let C=x+0,T=x+1,N=x+2;w[M++]=C,w[M++]=T,w[M++]=T,w[M++]=N,w[M++]=N,w[M++]=C}}A.version=g;let y=r.get(m);y&&t.remove(y),r.set(m,A)}function d(m){let v=r.get(m);if(v){let f=m.index;f!==null&&v.version<f.version&&p(m)}else p(m);return r.get(m)}function u(){for(let m in n){let v=n[m].deref();v!==void 0&&l(v)}}return{get:c,update:h,getWireframeAttribute:d,dispose:u}}function ig(s,t,e){let i;function n(p){i=p}let r,o;function a(p){r=p.type,o=p.bytesPerElement}function l(p,d){s.drawElements(i,d,r,p*o),e.update(d,i,1)}function c(p,d,u){u!==0&&(s.drawElementsInstanced(i,d,r,p*o,u),e.update(d,i,u))}function h(p,d,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,d,0,r,p,0,u);let v=0;for(let f=0;f<u;f++)v+=d[f];e.update(v,i,1)}this.setMode=n,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ng(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(r,o,a){switch(e.calls++,o){case s.TRIANGLES:e.triangles+=a*(r/3);break;case s.LINES:e.lines+=a*(r/2);break;case s.LINE_STRIP:e.lines+=a*(r-1);break;case s.LINE_LOOP:e.lines+=a*r;break;case s.POINTS:e.points+=a*r;break;default:Nt("WebGLInfo: Unknown draw mode:",o);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function sg(s,t,e){let i=new WeakMap,n=new oe;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,p=h!==void 0?h.length:0,d=i.get(a);if(d===void 0||d.count!==p){let C=function(){x.dispose(),i.delete(a),a.removeEventListener("dispose",C)};d!==void 0&&d.texture.dispose();let u=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,v=a.morphAttributes.color!==void 0,f=a.morphAttributes.position||[],g=a.morphAttributes.normal||[],S=a.morphAttributes.color||[],R=0;u===!0&&(R=1),m===!0&&(R=2),v===!0&&(R=3);let A=a.attributes.position.count*R,w=1;A>t.maxTextureSize&&(w=Math.ceil(A/t.maxTextureSize),A=t.maxTextureSize);let y=new Float32Array(A*w*4*p),x=new Ns(y,A,w,p);x.type=Je,x.needsUpdate=!0;let M=R*4;for(let T=0;T<p;T++){let N=f[T],O=g[T],L=S[T],P=A*w*4*T;for(let B=0;B<N.count;B++){let X=B*M;u===!0&&(n.fromBufferAttribute(N,B),y[P+X+0]=n.x,y[P+X+1]=n.y,y[P+X+2]=n.z,y[P+X+3]=0),m===!0&&(n.fromBufferAttribute(O,B),y[P+X+4]=n.x,y[P+X+5]=n.y,y[P+X+6]=n.z,y[P+X+7]=0),v===!0&&(n.fromBufferAttribute(L,B),y[P+X+8]=n.x,y[P+X+9]=n.y,y[P+X+10]=n.z,y[P+X+11]=L.itemSize===4?n.w:1)}}d={count:p,texture:x,size:new wt(A,w)},i.set(a,d),a.addEventListener("dispose",C)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,e);else{let u=0;for(let v=0;v<c.length;v++)u+=c[v];let m=a.morphTargetsRelative?1:1-u;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function rg(s,t,e,i,n){let r=new WeakMap;function o(c){let h=n.render.frame,p=c.geometry,d=t.get(c,p);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let u=c.skeleton;r.get(u)!==h&&(u.update(),r.set(u,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:o,dispose:a}}var og={[dl]:"LINEAR_TONE_MAPPING",[fl]:"REINHARD_TONE_MAPPING",[pl]:"CINEON_TONE_MAPPING",[ml]:"ACES_FILMIC_TONE_MAPPING",[xl]:"AGX_TONE_MAPPING",[vl]:"NEUTRAL_TONE_MAPPING",[gl]:"CUSTOM_TONE_MAPPING"};function ag(s,t,e,i,n,r){let o=new xe(t,e,{type:s,depthBuffer:n,stencilBuffer:r,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new we;h.setAttribute("position",new te([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new te([0,2,0,0,2,0],2));let p=new ao({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),d=new Ve(h,p),u=new as(-1,1,1,-1,0,1),m=null,v=null,f=!1,g,S=null,R=[],A=!1,w=performance.now();this.setSize=function(y,x){o.setSize(y,x),a!==null&&a.setSize(y,x),l!==null&&l.setSize(y,x);for(let M=0;M<R.length;M++){let C=R[M];C.setSize&&C.setSize(y,x)}},this.setEffects=function(y){R=y,A=R.length>0&&R[0].isRenderPass===!0;let x=o.width,M=o.height;R.length>0&&a===null&&(a=new xe(x,M,{type:Me,depthBuffer:!1,stencilBuffer:!1}),l=new xe(x,M,{type:Me,depthBuffer:!1,stencilBuffer:!1}));let C=n===!0&&R.some(T=>T.needsDepthTexture===!0);C!==(o.depthTexture!==null)&&(C===!0&&c===null&&(c=new ki(x,M),r===!0&&(c.format=Ri,c.type=Cn)),o.dispose(),o.depthTexture=C?c:null,o.resolveDepthBuffer=C,o.storeMultisampledDepthBuffer=C);for(let T=0;T<R.length;T++){let N=R[T];N.setSize&&N.setSize(x,M),C&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(c)}},this.begin=function(y,x){if(f||y.toneMapping===hi&&R.length===0)return!1;if(S=x,x!==null){let M=x.width,C=x.height;(o.width!==M||o.height!==C)&&this.setSize(M,C)}return A===!1&&y.setRenderTarget(o),g=y.toneMapping,y.toneMapping=hi,!0},this.hasRenderPass=function(){return A},this.end=function(y){y.toneMapping=g,f=!0;let x=performance.now(),M=(x-w)/1e3;w=x;let C=o,T=a;for(let N=0;N<R.length;N++){let O=R[N];O.enabled!==!1&&(O.render(y,T,C,M),O.needsSwap!==!1&&(C=T,T=T===a?l:a))}if(m!==y.outputColorSpace||v!==y.toneMapping){m=y.outputColorSpace,v=y.toneMapping,p.defines={},Yt.getTransfer(m)===jt&&(p.defines.SRGB_TRANSFER="");let N=og[v];N&&(p.defines[N]=""),p.needsUpdate=!0}p.uniforms.tDiffuse.value=C.texture,y.setRenderTarget(S),y.render(d,u),S=null,f=!1},this.isCompositing=function(){return f},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),p.dispose()}}var ou=new Ke,au=new ki(1,1),lu=new ks(1),cu=new Ns,hu=new so,uu=new zs,zh=[],kh=[],Vh=new Float32Array(16),Hh=new Float32Array(9),Gh=new Float32Array(4);function xs(s,t,e){let i=s[0];if(i<=0||i>0)return s;let n=t*e,r=zh[n];if(r===void 0&&(r=new Float32Array(n),zh[n]=r),t!==0){i.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,s[o].toArray(r,a)}return r}function Ae(s,t){if(s.length!==t.length)return!1;for(let e=0,i=s.length;e<i;e++)if(s[e]!==t[e])return!1;return!0}function Ee(s,t){for(let e=0,i=t.length;e<i;e++)s[e]=t[e]}function pa(s,t){let e=kh[t];e===void 0&&(e=new Int32Array(t),kh[t]=e);for(let i=0;i!==t;++i)e[i]=s.allocateTextureUnit();return e}function lg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function cg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2fv(this.addr,t),Ee(e,t)}}function hg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ae(e,t))return;s.uniform3fv(this.addr,t),Ee(e,t)}}function ug(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4fv(this.addr,t),Ee(e,t)}}function dg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ae(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),Ee(e,t)}else{if(Ae(e,i))return;Gh.set(i),s.uniformMatrix2fv(this.addr,!1,Gh),Ee(e,i)}}function fg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ae(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),Ee(e,t)}else{if(Ae(e,i))return;Hh.set(i),s.uniformMatrix3fv(this.addr,!1,Hh),Ee(e,i)}}function pg(s,t){let e=this.cache,i=t.elements;if(i===void 0){if(Ae(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),Ee(e,t)}else{if(Ae(e,i))return;Vh.set(i),s.uniformMatrix4fv(this.addr,!1,Vh),Ee(e,i)}}function mg(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function gg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2iv(this.addr,t),Ee(e,t)}}function xg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3iv(this.addr,t),Ee(e,t)}}function vg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4iv(this.addr,t),Ee(e,t)}}function yg(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function _g(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ae(e,t))return;s.uniform2uiv(this.addr,t),Ee(e,t)}}function bg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ae(e,t))return;s.uniform3uiv(this.addr,t),Ee(e,t)}}function Mg(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ae(e,t))return;s.uniform4uiv(this.addr,t),Ee(e,t)}}function ma(s){return s.version===0&&(s.compareFunction=Il,s.needsUpdate=!0),s}function Sg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_2D_SHADOW?r=ma(au):r=ou,e.setTexture2D(t||r,n)}function wg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||hu,n)}function Ag(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=ma(lu):r=uu,e.setTextureCube(t||r,n)}function Eg(s,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(s.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||cu,n)}function Tg(s){switch(s){case 5126:return lg;case 35664:return cg;case 35665:return hg;case 35666:return ug;case 35674:return dg;case 35675:return fg;case 35676:return pg;case 5124:case 35670:return mg;case 35667:case 35671:return gg;case 35668:case 35672:return xg;case 35669:case 35673:return vg;case 5125:return yg;case 36294:return _g;case 36295:return bg;case 36296:return Mg;case 35678:case 36198:case 36298:case 36306:case 35682:return Sg;case 35679:case 36299:case 36307:return wg;case 35680:case 36300:case 36308:case 36293:return Ag;case 36289:case 36303:case 36311:case 36292:return Eg}}function Rg(s,t){s.uniform1fv(this.addr,t)}function Cg(s,t){let e=xs(t,this.size,2);s.uniform2fv(this.addr,e)}function Pg(s,t){let e=xs(t,this.size,3);s.uniform3fv(this.addr,e)}function Ig(s,t){let e=xs(t,this.size,4);s.uniform4fv(this.addr,e)}function Lg(s,t){let e=xs(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function Dg(s,t){let e=xs(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function Ng(s,t){let e=xs(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function Fg(s,t){s.uniform1iv(this.addr,t)}function Ug(s,t){s.uniform2iv(this.addr,t)}function Og(s,t){s.uniform3iv(this.addr,t)}function Bg(s,t){s.uniform4iv(this.addr,t)}function zg(s,t){s.uniform1uiv(this.addr,t)}function kg(s,t){s.uniform2uiv(this.addr,t)}function Vg(s,t){s.uniform3uiv(this.addr,t)}function Hg(s,t){s.uniform4uiv(this.addr,t)}function Gg(s,t,e){let i=this.cache,n=t.length,r=pa(e,n);Ae(i,r)||(s.uniform1iv(this.addr,r),Ee(i,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=ma(au):o=ou;for(let a=0;a!==n;++a)e.setTexture2D(t[a]||o,r[a])}function Wg(s,t,e){let i=this.cache,n=t.length,r=pa(e,n);Ae(i,r)||(s.uniform1iv(this.addr,r),Ee(i,r));for(let o=0;o!==n;++o)e.setTexture3D(t[o]||hu,r[o])}function qg(s,t,e){let i=this.cache,n=t.length,r=pa(e,n);Ae(i,r)||(s.uniform1iv(this.addr,r),Ee(i,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=ma(lu):o=uu;for(let a=0;a!==n;++a)e.setTextureCube(t[a]||o,r[a])}function Xg(s,t,e){let i=this.cache,n=t.length,r=pa(e,n);Ae(i,r)||(s.uniform1iv(this.addr,r),Ee(i,r));for(let o=0;o!==n;++o)e.setTexture2DArray(t[o]||cu,r[o])}function Yg(s){switch(s){case 5126:return Rg;case 35664:return Cg;case 35665:return Pg;case 35666:return Ig;case 35674:return Lg;case 35675:return Dg;case 35676:return Ng;case 5124:case 35670:return Fg;case 35667:case 35671:return Ug;case 35668:case 35672:return Og;case 35669:case 35673:return Bg;case 5125:return zg;case 36294:return kg;case 36295:return Vg;case 36296:return Hg;case 35678:case 36198:case 36298:case 36306:case 35682:return Gg;case 35679:case 36299:case 36307:return Wg;case 35680:case 36300:case 36308:case 36293:return qg;case 36289:case 36303:case 36311:case 36292:return Xg}}var Gl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=Tg(e.type)}},Wl=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Yg(e.type)}},ql=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let r=0,o=n.length;r!==o;++r){let a=n[r];a.setValue(t,e[a.id],i)}}},kl=/(\w+)(\])?(\[|\.)?/g;function Wh(s,t){s.seq.push(t),s.map[t.id]=t}function Zg(s,t,e){let i=s.name,n=i.length;for(kl.lastIndex=0;;){let r=kl.exec(i),o=kl.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===n){Wh(e,c===void 0?new Gl(a,s,t):new Wl(a,s,t));break}else{let p=e.map[a];p===void 0&&(p=new ql(a),Wh(e,p)),e=p}}}var ms=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let o=0;o<i;++o){let a=t.getActiveUniform(e,o),l=t.getUniformLocation(e,a.name);Zg(a,l,this)}let n=[],r=[];for(let o of this.seq)o.type===t.SAMPLER_2D_SHADOW||o.type===t.SAMPLER_CUBE_SHADOW||o.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(o):r.push(o);n.length>0&&(this.seq=n.concat(r))}setValue(t,e,i,n){let r=this.map[e];r!==void 0&&r.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let r=0,o=e.length;r!==o;++r){let a=e[r],l=i[a.id];l.needsUpdate!==!1&&a.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,r=t.length;n!==r;++n){let o=t[n];o.id in e&&i.push(o)}return i}};function qh(s,t,e){let i=s.createShader(t);return s.shaderSource(i,e),s.compileShader(i),i}var Kg=37297,Jg=0;function Qg(s,t){let e=s.split(`
`),i=[],n=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=n;o<r;o++){let a=o+1;i.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return i.join(`
`)}var Xh=new Ot;function jg(s){Yt._getMatrix(Xh,Yt.workingColorSpace,s);let t=`mat3( ${Xh.elements.map(e=>e.toFixed(4))} )`;switch(Yt.getTransfer(s)){case Is:return[t,"LinearTransferOETF"];case jt:return[t,"sRGBTransferOETF"];default:return Ft("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function Yh(s,t,e){let i=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(i&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return e.toUpperCase()+`

`+r+`

`+Qg(s.getShaderSource(t),a)}else return r}function $g(s,t){let e=jg(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var t0={[dl]:"Linear",[fl]:"Reinhard",[pl]:"Cineon",[ml]:"ACESFilmic",[xl]:"AgX",[vl]:"Neutral",[gl]:"Custom"};function e0(s,t){let e=t0[t];return e===void 0?(Ft("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ca=new U;function i0(){Yt.getLuminanceCoefficients(ca);let s=ca.x.toFixed(4),t=ca.y.toFixed(4),e=ca.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function n0(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(or).join(`
`)}function s0(s){let t=[];for(let e in s){let i=s[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function r0(s,t){let e={},i=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let r=s.getActiveAttrib(t,n),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:s.getAttribLocation(t,o),locationSize:a}}return e}function or(s){return s!==""}function Zh(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Kh(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var o0=/^[ \t]*#include +<([\w\d./]+)>/gm;function Xl(s){return s.replace(o0,a0)}function a0(s,t){let e=Ht[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Xl(e)}var l0=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Jh(s){return s.replace(l0,c0)}function c0(s,t,e,i){let n="";for(let r=parseInt(t);r<parseInt(e);r++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return n}function Qh(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var h0={[Xs]:"SHADOWMAP_TYPE_PCF",[hs]:"SHADOWMAP_TYPE_VSM"};function u0(s){return h0[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var d0={[cn]:"ENVMAP_MODE_REFRACTION"};function f0(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":d0[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var p0={[ul]:"ENVMAP_BLENDING_MULTIPLY",[ph]:"ENVMAP_BLENDING_MIX",[mh]:"ENVMAP_BLENDING_ADD"};function m0(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":p0[s.combine]||"ENVMAP_BLENDING_NONE"}function g0(s,t,e,i){let n=s.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,l=u0(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=f0(e),p=m0(e),d=n0(e),u=s0(r),m=n.createProgram(),v,f,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(or).join(`
`),v.length>0&&(v+=`
`),f=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u].filter(or).join(`
`),f.length>0&&(f+=`
`)):(v=[Qh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(or).join(`
`),f=[Qh(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,u,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+p:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==hi?"#define TONE_MAPPING":"",e.toneMapping!==hi?Ht.tonemapping_pars_fragment:"",e.toneMapping!==hi?e0("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Ht.colorspace_pars_fragment,$g("linearToOutputTexel",e.outputColorSpace),i0(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(or).join(`
`)),o=Xl(o),o=Zh(o,e),o=Kh(o,e),a=Xl(a),a=Zh(a,e),a=Kh(a,e),o=Jh(o),a=Jh(a),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,f=["#define varying in",e.glslVersion===nr?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===nr?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let S=g+v+o,R=g+f+a,A=qh(n,n.VERTEX_SHADER,S),w=qh(n,n.FRAGMENT_SHADER,R);n.attachShader(m,A),n.attachShader(m,w),e.index0AttributeName!==void 0?n.bindAttribLocation(m,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(m,0,"position"),n.linkProgram(m);function y(T){if(s.debug.checkShaderErrors){let N=n.getProgramInfoLog(m)||"",O=n.getShaderInfoLog(A)||"",L=n.getShaderInfoLog(w)||"",P=N.trim(),B=O.trim(),X=L.trim(),z=!0,G=!0;if(n.getProgramParameter(m,n.LINK_STATUS)===!1)if(z=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(n,m,A,w);else{let k=Yh(n,A,"vertex"),K=Yh(n,w,"fragment");Nt("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(m,n.VALIDATE_STATUS)+`

Material Name: `+T.name+`
Material Type: `+T.type+`

Program Info Log: `+P+`
`+k+`
`+K)}else P!==""?Ft("WebGLProgram: Program Info Log:",P):(B===""||X==="")&&(G=!1);G&&(T.diagnostics={runnable:z,programLog:P,vertexShader:{log:B,prefix:v},fragmentShader:{log:X,prefix:f}})}n.deleteShader(A),n.deleteShader(w),x=new ms(n,m),M=r0(n,m)}let x;this.getUniforms=function(){return x===void 0&&y(this),x};let M;this.getAttributes=function(){return M===void 0&&y(this),M};let C=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return C===!1&&(C=n.getProgramParameter(m,Kg)),C},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(m),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Jg++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=A,this.fragmentShader=w,this}var x0=0,Yl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Zl(t),e.set(t,i)),i}},Zl=class{constructor(t){this.id=x0++,this.code=t,this.usedTimes=0}};function v0(s){return s===hn||s===er||s===ir}function y0(s,t,e,i,n,r){let o=new Fs,a=new Yl,l=new Set,c=[],h=new Map,p=i.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function u(x){return l.add(x),x===0?"uv":`uv${x}`}function m(x,M,C,T,N,O){let L=T.fog,P=N.geometry,B=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?T.environment:null,X=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,z=t.get(x.envMap||B,X),G=d[x.type],k=i.precision;x.precision!==null&&(k=i.getMaxPrecision(x.precision),k!==x.precision&&Ft("WebGLProgram.getParameters:",x.precision,"not supported, using",k,"instead."));let K=P.morphAttributes.position||P.morphAttributes.normal||P.morphAttributes.color,nt=K!==void 0?K.length:0,ut=0;P.morphAttributes.position!==void 0&&(ut=1),P.morphAttributes.normal!==void 0&&(ut=2),P.morphAttributes.color!==void 0&&(ut=3);let At,Z,st,dt;if(G){let xt=Pi[G];At=xt.vertexShader,Z=xt.fragmentShader}else{At=x.vertexShader,Z=x.fragmentShader;let xt=a.getVertexShaderStage(x),Vt=a.getFragmentShaderStage(x);a.update(x,xt,Vt),st=xt.id,dt=Vt.id}let _t=s.getRenderTarget(),lt=s.state.buffers.depth.getReversed(),Rt=N.isInstancedMesh===!0,$t=N.isBatchedMesh===!0,It=!!x.map,Zt=!!x.matcap,ee=!!z,kt=ee&&z.isPMREMTexture===!0,ve=!!x.aoMap,ae=!!x.lightMap,De=!!x.bumpMap&&x.wireframe===!1,ie=!!x.normalMap,Ge=!!x.displacementMap,ye=!!x.emissiveMap,Pe=!!x.metalnessMap,Ne=!!x.roughnessMap,Fe=x.anisotropy>0,F=x.clearcoat>0,Ue=x.diffuseRoughness>0,ne=x.dispersion>0,se=x.retroreflectivity>0,ct=x.iridescence>0,ce=x.sheen>0,Ct=x.transmission>0,Lt=Fe&&!!x.anisotropyMap,E=F&&!!x.clearcoatMap,_=F&&!!x.clearcoatNormalMap,V=F&&!!x.clearcoatRoughnessMap,tt=Ue&&!!x.diffuseRoughnessMap,$=ct&&!!x.iridescenceMap,rt=ct&&!!x.iridescenceThicknessMap,ht=ce&&!!x.sheenColorMap,J=ce&&!!x.sheenRoughnessMap,Q=!!x.specularMap,ot=!!x.specularColorMap,bt=!!x.specularIntensityMap,I=Ct&&!!x.transmissionMap,j=Ct&&!!x.thicknessMap,et=!!x.gradientMap,at=!!x.alphaMap,mt=x.alphaTest>0,gt=!!x.alphaHash,Dt=!!x.extensions,it=hi;x.toneMapped&&(_t===null||_t.isXRRenderTarget===!0)&&(it=s.toneMapping);let Bt=kt?z.isCompressedCubeTexture?z.image[0].mipmaps:z.mipmaps:null,Tt={shaderID:G,shaderType:x.type,shaderName:x.name,vertexShader:At,fragmentShader:Z,defines:x.defines,customVertexShaderID:st,customFragmentShaderID:dt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:k,batching:$t,batchingColor:$t&&N._colorsTexture!==null,instancing:Rt,instancingColor:Rt&&N.instanceColor!==null,instancingMorph:Rt&&N.morphTexture!==null,outputColorSpace:_t===null?s.outputColorSpace:_t.isXRRenderTarget===!0?_t.texture.colorSpace:Yt.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:It,matcap:Zt,envMap:ee,envMapMode:ee&&z.mapping,envMapPMREM:kt,envMapMaxLod:kt?Bt.length-1:null,envMapSize:kt?Bt[0].width:null,aoMap:ve,lightMap:ae,bumpMap:De,normalMap:ie,displacementMap:Ge,emissiveMap:ye,normalMapObjectSpace:ie&&x.normalMapType===vh,normalMapTangentSpace:ie&&x.normalMapType===Rl,packedNormalMap:ie&&x.normalMapType===Rl&&v0(x.normalMap.format),metalnessMap:Pe,roughnessMap:Ne,anisotropy:Fe,anisotropyMap:Lt,clearcoat:F,clearcoatMap:E,clearcoatNormalMap:_,clearcoatRoughnessMap:V,diffuseRoughness:Ue,diffuseRoughnessMap:tt,dispersion:ne,retroreflection:se,iridescence:ct,iridescenceMap:$,iridescenceThicknessMap:rt,sheen:ce,sheenColorMap:ht,sheenRoughnessMap:J,specularMap:Q,specularColorMap:ot,specularIntensityMap:bt,transmission:Ct,transmissionMap:I,thicknessMap:j,gradientMap:et,opaque:x.transparent===!1&&x.blending===us&&x.alphaToCoverage===!1,alphaMap:at,alphaTest:mt,alphaHash:gt,combine:x.combine,mapUv:It&&u(x.map.channel),aoMapUv:ve&&u(x.aoMap.channel),lightMapUv:ae&&u(x.lightMap.channel),bumpMapUv:De&&u(x.bumpMap.channel),normalMapUv:ie&&u(x.normalMap.channel),displacementMapUv:Ge&&u(x.displacementMap.channel),emissiveMapUv:ye&&u(x.emissiveMap.channel),metalnessMapUv:Pe&&u(x.metalnessMap.channel),roughnessMapUv:Ne&&u(x.roughnessMap.channel),anisotropyMapUv:Lt&&u(x.anisotropyMap.channel),clearcoatMapUv:E&&u(x.clearcoatMap.channel),clearcoatNormalMapUv:_&&u(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:V&&u(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&u(x.diffuseRoughnessMap.channel),iridescenceMapUv:$&&u(x.iridescenceMap.channel),iridescenceThicknessMapUv:rt&&u(x.iridescenceThicknessMap.channel),sheenColorMapUv:ht&&u(x.sheenColorMap.channel),sheenRoughnessMapUv:J&&u(x.sheenRoughnessMap.channel),specularMapUv:Q&&u(x.specularMap.channel),specularColorMapUv:ot&&u(x.specularColorMap.channel),specularIntensityMapUv:bt&&u(x.specularIntensityMap.channel),transmissionMapUv:I&&u(x.transmissionMap.channel),thicknessMapUv:j&&u(x.thicknessMap.channel),alphaMapUv:at&&u(x.alphaMap.channel),vertexTangents:!!P.attributes.tangent&&(ie||Fe),vertexNormals:!!P.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!P.attributes.color&&P.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!P.attributes.uv&&(It||at),fog:!!L,useFog:x.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||P.attributes.normal===void 0&&ie===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:lt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:P.attributes.position!==void 0,morphTargets:P.morphAttributes.position!==void 0,morphNormals:P.morphAttributes.normal!==void 0,morphColors:P.morphAttributes.color!==void 0,morphTargetsCount:nt,morphTextureStride:ut,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbeGrids:O.filter(xt=>xt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&C.length>0,shadowMapType:s.shadowMap.type,toneMapping:it,decodeVideoTexture:It&&x.map.isVideoTexture===!0&&Yt.getTransfer(x.map.colorSpace)===jt,decodeVideoTextureEmissive:ye&&x.emissiveMap.isVideoTexture===!0&&Yt.getTransfer(x.emissiveMap.colorSpace)===jt,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Ye,flipSided:x.side===Ie,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Dt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Dt&&x.extensions.multiDraw===!0||$t)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Tt.vertexUv1s=l.has(1),Tt.vertexUv2s=l.has(2),Tt.vertexUv3s=l.has(3),l.clear(),Tt}function v(x){let M=[];if(x.shaderID?M.push(x.shaderID):(M.push(x.customVertexShaderID),M.push(x.customFragmentShaderID)),x.defines!==void 0)for(let C in x.defines)M.push(C),M.push(x.defines[C]);return x.isRawShaderMaterial===!1&&(f(M,x),g(M,x)),M.push(x.customProgramCacheKey),M.join()}function f(x,M){x.push(M.precision),x.push(M.outputColorSpace),x.push(M.envMapMode),x.push(M.envMapPMREM),x.push(M.envMapMaxLod),x.push(M.envMapSize),x.push(M.mapUv),x.push(M.alphaMapUv),x.push(M.lightMapUv),x.push(M.aoMapUv),x.push(M.bumpMapUv),x.push(M.normalMapUv),x.push(M.displacementMapUv),x.push(M.emissiveMapUv),x.push(M.metalnessMapUv),x.push(M.roughnessMapUv),x.push(M.anisotropyMapUv),x.push(M.clearcoatMapUv),x.push(M.clearcoatNormalMapUv),x.push(M.clearcoatRoughnessMapUv),x.push(M.diffuseRoughnessMapUv),x.push(M.iridescenceMapUv),x.push(M.iridescenceThicknessMapUv),x.push(M.sheenColorMapUv),x.push(M.sheenRoughnessMapUv),x.push(M.specularMapUv),x.push(M.specularColorMapUv),x.push(M.specularIntensityMapUv),x.push(M.transmissionMapUv),x.push(M.thicknessMapUv),x.push(M.combine),x.push(M.fogExp2),x.push(M.sizeAttenuation),x.push(M.morphTargetsCount),x.push(M.numSunLights),x.push(M.numDirLights),x.push(M.numPointLights),x.push(M.numSpotLights),x.push(M.numSpotLightMaps),x.push(M.numHemiLights),x.push(M.numRectAreaLights),x.push(M.numSunLightShadows),x.push(M.numDirLightShadows),x.push(M.numPointLightShadows),x.push(M.numSpotLightShadows),x.push(M.numSpotLightShadowsWithMaps),x.push(M.numLightProbeGrids),x.push(M.shadowMapType),x.push(M.toneMapping),x.push(M.numClippingPlanes),x.push(M.numClipIntersection),x.push(M.depthPacking)}function g(x,M){o.disableAll(),M.instancing&&o.enable(0),M.instancingColor&&o.enable(1),M.instancingMorph&&o.enable(2),M.matcap&&o.enable(3),M.envMap&&o.enable(4),M.normalMapObjectSpace&&o.enable(5),M.normalMapTangentSpace&&o.enable(6),M.clearcoat&&o.enable(7),M.iridescence&&o.enable(8),M.alphaTest&&o.enable(9),M.vertexColors&&o.enable(10),M.vertexAlphas&&o.enable(11),M.vertexUv1s&&o.enable(12),M.vertexUv2s&&o.enable(13),M.vertexUv3s&&o.enable(14),M.vertexTangents&&o.enable(15),M.anisotropy&&o.enable(16),M.alphaHash&&o.enable(17),M.batching&&o.enable(18),M.dispersion&&o.enable(19),M.retroreflection&&o.enable(24),M.diffuseRoughness&&o.enable(25),M.batchingColor&&o.enable(20),M.gradientMap&&o.enable(21),M.packedNormalMap&&o.enable(22),M.vertexNormals&&o.enable(23),x.push(o.mask),o.disableAll(),M.fog&&o.enable(0),M.useFog&&o.enable(1),M.flatShading&&o.enable(2),M.logarithmicDepthBuffer&&o.enable(3),M.reversedDepthBuffer&&o.enable(4),M.skinning&&o.enable(5),M.morphTargets&&o.enable(6),M.morphNormals&&o.enable(7),M.morphColors&&o.enable(8),M.premultipliedAlpha&&o.enable(9),M.shadowMapEnabled&&o.enable(10),M.doubleSided&&o.enable(11),M.flipSided&&o.enable(12),M.useDepthPacking&&o.enable(13),M.dithering&&o.enable(14),M.transmission&&o.enable(15),M.sheen&&o.enable(16),M.opaque&&o.enable(17),M.pointsUvs&&o.enable(18),M.decodeVideoTexture&&o.enable(19),M.decodeVideoTextureEmissive&&o.enable(20),M.alphaToCoverage&&o.enable(21),M.numLightProbeGrids>0&&o.enable(22),M.hasPositionAttribute&&o.enable(23),x.push(o.mask)}function S(x){let M=d[x.type],C;if(M){let T=Pi[M];C=In.clone(T.uniforms)}else C=x.uniforms;return C}function R(x,M){let C=h.get(M);return C!==void 0?++C.usedTimes:(C=new g0(s,M,x,n),c.push(C),h.set(M,C)),C}function A(x){if(--x.usedTimes===0){let M=c.indexOf(x);c[M]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function w(x){a.remove(x)}function y(){a.dispose()}return{getParameters:m,getProgramCacheKey:v,getUniforms:S,acquireProgram:R,releaseProgram:A,releaseShaderCache:w,programs:c,dispose:y}}function _0(){let s=new WeakMap;function t(o){return s.has(o)}function e(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function i(o){s.delete(o)}function n(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:r}}function b0(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function jh(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function $h(){let s=[],t=0,e=[],i=[],n=[];function r(){t=0,e.length=0,i.length=0,n.length=0}function o(d){let u=0;return d.isInstancedMesh&&(u+=2),d.isSkinnedMesh&&(u+=1),u}function a(d,u,m,v,f,g){let S=s[t];return S===void 0?(S={id:d.id,object:d,geometry:u,material:m,materialVariant:o(d),groupOrder:v,renderOrder:d.renderOrder,z:f,group:g},s[t]=S):(S.id=d.id,S.object=d,S.geometry=u,S.material=m,S.materialVariant=o(d),S.groupOrder=v,S.renderOrder=d.renderOrder,S.z=f,S.group=g),t++,S}function l(d,u,m,v,f,g,S){S.reversedDepth===!0&&(f=-f);let R=a(d,u,m,v,f,g);m.transmission>0?i.push(R):m.transparent===!0?n.push(R):e.push(R)}function c(d,u,m,v,f,g){let S=a(d,u,m,v,f,g);m.transmission>0?i.unshift(S):m.transparent===!0?n.unshift(S):e.unshift(S)}function h(d,u){e.length>1&&e.sort(d||b0),i.length>1&&i.sort(u||jh),n.length>1&&n.sort(u||jh)}function p(){for(let d=t,u=s.length;d<u;d++){let m=s[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:e,transmissive:i,transparent:n,init:r,push:l,unshift:c,finish:p,sort:h}}function M0(){let s=new WeakMap;function t(i,n){let r=s.get(i),o;return r===void 0?(o=new $h,s.set(i,[o])):n>=r.length?(o=new $h,r.push(o)):o=r[n],o}function e(){s=new WeakMap}return{get:t,dispose:e}}function S0(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new U,color:new zt};break;case"SpotLight":e={position:new U,direction:new U,color:new zt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new U,color:new zt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new U,skyColor:new zt,groundColor:new zt};break;case"RectAreaLight":e={color:new zt,position:new U,halfWidth:new U,halfHeight:new U};break}return s[t.id]=e,e}}}function w0(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new wt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new wt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new wt,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var A0=0;function E0(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function T0(s){let t=new S0,e=w0(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},n=new U,r=new de,o=new de;function a(c){let h=0,p=0,d=0,u=0,m=0,v=0,f=0,g=0,S=0,R=0,A=0,w=0,y=0,x=0,M=0,C=0;c.sort(E0);for(let N=0,O=c.length;N<O;N++){let L=c[N],P=L.color,B=L.intensity,X=L.distance,z=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===hn?z=L.shadow.map.texture:z=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=P.r*B,p+=P.g*B,d+=P.b*B;else if(L.isSunLight){let G=t.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let k=L.shadow,K=e.get(L);K.shadowIntensity=k.intensity,K.shadowBias=k.bias,K.shadowNormalBias=k.normalBias,K.shadowRadius=k.radius,K.shadowMapSize.copy(k.mapSize).multiply(k.getFrameExtents()),i.sunShadow[m]=K,i.sunShadowMap[m]=z;let nt=k.getViewportCount();for(let ut=0;ut<nt;ut++)i.sunShadowMatrix[v+ut]=k.getMatrix(ut),i.sunShadowCascade[v+ut]=k._cascadeData[ut];v+=nt,m++}i.sun[u]=G,u++}else if(L.isDirectionalLight){let G=t.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let k=L.shadow,K=e.get(L);K.shadowIntensity=k.intensity,K.shadowBias=k.bias,K.shadowNormalBias=k.normalBias,K.shadowRadius=k.radius,K.shadowMapSize=k.mapSize,i.directionalShadow[f]=K,i.directionalShadowMap[f]=z,i.directionalShadowMatrix[f]=L.shadow.matrix,w++}i.directional[f]=G,f++}else if(L.isSpotLight){let G=t.get(L);G.position.setFromMatrixPosition(L.matrixWorld),G.color.copy(P).multiplyScalar(B),G.distance=X,G.coneCos=Math.cos(L.angle),G.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),G.decay=L.decay,i.spot[S]=G;let k=L.shadow;if(L.map&&(i.spotLightMap[M]=L.map,M++,k.updateMatrices(L),L.castShadow&&C++),i.spotLightMatrix[S]=k.matrix,L.castShadow){let K=e.get(L);K.shadowIntensity=k.intensity,K.shadowBias=k.bias,K.shadowNormalBias=k.normalBias,K.shadowRadius=k.radius,K.shadowMapSize=k.mapSize,i.spotShadow[S]=K,i.spotShadowMap[S]=z,x++}S++}else if(L.isRectAreaLight){let G=t.get(L);G.color.copy(P).multiplyScalar(B),G.halfWidth.set(L.width*.5,0,0),G.halfHeight.set(0,L.height*.5,0),i.rectArea[R]=G,R++}else if(L.isPointLight){let G=t.get(L);if(G.color.copy(L.color).multiplyScalar(L.intensity),G.distance=L.distance,G.decay=L.decay,L.castShadow){let k=L.shadow,K=e.get(L);K.shadowIntensity=k.intensity,K.shadowBias=k.bias,K.shadowNormalBias=k.normalBias,K.shadowRadius=k.radius,K.shadowMapSize=k.mapSize,K.shadowCameraNear=k.camera.near,K.shadowCameraFar=k.camera.far,i.pointShadow[g]=K,i.pointShadowMap[g]=z,i.pointShadowMatrix[g]=L.shadow.matrix,y++}i.point[g]=G,g++}else if(L.isHemisphereLight){let G=t.get(L);G.skyColor.copy(L.color).multiplyScalar(B),G.groundColor.copy(L.groundColor).multiplyScalar(B),i.hemi[A]=G,A++}}R>0&&(s.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=vt.LTC_FLOAT_1,i.rectAreaLTC2=vt.LTC_FLOAT_2):(i.rectAreaLTC1=vt.LTC_HALF_1,i.rectAreaLTC2=vt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=p,i.ambient[2]=d;let T=i.hash;(T.sunLength!==u||T.directionalLength!==f||T.pointLength!==g||T.spotLength!==S||T.rectAreaLength!==R||T.hemiLength!==A||T.numSunShadows!==m||T.numDirectionalShadows!==w||T.numPointShadows!==y||T.numSpotShadows!==x||T.numSpotMaps!==M)&&(i.sun.length=u,i.directional.length=f,i.spot.length=S,i.rectArea.length=R,i.point.length=g,i.hemi.length=A,i.sunShadow.length=m,i.sunShadowMap.length=m,i.sunShadowMatrix.length=v,i.sunShadowCascade.length=v,i.directionalShadow.length=w,i.directionalShadowMap.length=w,i.directionalShadowMatrix.length=w,i.pointShadow.length=y,i.pointShadowMap.length=y,i.pointShadowMatrix.length=y,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+M-C,i.spotLightMap.length=M,i.numSpotLightShadowsWithMaps=C,T.sunLength=u,T.directionalLength=f,T.pointLength=g,T.spotLength=S,T.rectAreaLength=R,T.hemiLength=A,T.numSunShadows=m,T.numDirectionalShadows=w,T.numPointShadows=y,T.numSpotShadows=x,T.numSpotMaps=M,i.version=A0++)}function l(c,h){let p=0,d=0,u=0,m=0,v=0,f=0,g=h.matrixWorldInverse;for(let S=0,R=c.length;S<R;S++){let A=c[S];if(A.isSunLight){let w=i.sun[p];w.direction.setFromMatrixPosition(A.matrixWorld),w.direction.transformDirection(g),p++}else if(A.isDirectionalLight){let w=i.directional[d];w.direction.setFromMatrixPosition(A.matrixWorld),n.setFromMatrixPosition(A.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),d++}else if(A.isSpotLight){let w=i.spot[m];w.position.setFromMatrixPosition(A.matrixWorld),w.position.applyMatrix4(g),w.direction.setFromMatrixPosition(A.matrixWorld),n.setFromMatrixPosition(A.target.matrixWorld),w.direction.sub(n),w.direction.transformDirection(g),m++}else if(A.isRectAreaLight){let w=i.rectArea[v];w.position.setFromMatrixPosition(A.matrixWorld),w.position.applyMatrix4(g),o.identity(),r.copy(A.matrixWorld),r.premultiply(g),o.extractRotation(r),w.halfWidth.set(A.width*.5,0,0),w.halfHeight.set(0,A.height*.5,0),w.halfWidth.applyMatrix4(o),w.halfHeight.applyMatrix4(o),v++}else if(A.isPointLight){let w=i.point[u];w.position.setFromMatrixPosition(A.matrixWorld),w.position.applyMatrix4(g),u++}else if(A.isHemisphereLight){let w=i.hemi[f];w.direction.setFromMatrixPosition(A.matrixWorld),w.direction.transformDirection(g),f++}}}return{setup:a,setupView:l,state:i}}function tu(s){let t=new T0(s),e=[],i=[],n=[];function r(p){h.camera=p,e.length=0,i.length=0,n.length=0}function o(p){p.isLightProbeGrid?n.push(p):e.push(p)}function a(p){i.push(p)}function l(){t.setup(e),n.sort((p,d)=>p.priority-d.priority||p.id-d.id)}function c(p){t.setupView(e,p)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function R0(s){let t=new WeakMap;function e(n,r=0){let o=t.get(n),a;return o===void 0?(a=new tu(s),t.set(n,[a])):r>=o.length?(a=new tu(s),o.push(a)):a=o[r],a}function i(){t=new WeakMap}return{get:e,dispose:i}}var C0=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,P0=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,I0=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],L0=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],eu=new de,rr=new U,Vl=new U;function D0(s,t,e){let i=new An,n=new wt,r=new wt,o=new oe,a=new lo,l=new co,c={},h=e.maxTextureSize,p={[ln]:Ie,[Ie]:ln,[Ye]:Ye},d=new pe({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new wt},radius:{value:4}},vertexShader:C0,fragmentShader:P0}),u=d.clone();u.defines.HORIZONTAL_PASS=1;let m=new we;m.setAttribute("position",new Ze(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new Ve(m,d),f=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Xs;let g=this.type;this.render=function(y,x,M){if(f.enabled===!1||f.autoUpdate===!1&&f.needsUpdate===!1||y.length===0)return;this.type===jc&&(Ft("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Xs);let C=s.getRenderTarget(),T=s.getActiveCubeFace(),N=s.getActiveMipmapLevel(),O=s.state;O.setBlending(Vi),O.buffers.depth.getReversed()===!0?O.buffers.color.setClear(0,0,0,0):O.buffers.color.setClear(1,1,1,1),O.buffers.depth.setTest(!0),O.setScissorTest(!1);let L=g!==this.type;L&&x.traverse(function(P){P.material&&(Array.isArray(P.material)?P.material.forEach(B=>B.needsUpdate=!0):P.material.needsUpdate=!0)});for(let P=0,B=y.length;P<B;P++){let X=y[P],z=X.shadow;if(z===void 0){Ft("WebGLShadowMap:",X,"has no shadow.");continue}if(z.autoUpdate===!1&&z.needsUpdate===!1)continue;n.copy(z.mapSize);let G=z.getFrameExtents();n.multiply(G),r.copy(z.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(r.x=Math.floor(h/G.x),n.x=r.x*G.x,z.mapSize.x=r.x),n.y>h&&(r.y=Math.floor(h/G.y),n.y=r.y*G.y,z.mapSize.y=r.y));let k=s.state.buffers.depth.getReversed();if(z.camera._reversedDepth=k,z.map===null||L===!0){if(z.map!==null&&(z.map.depthTexture!==null&&(z.map.depthTexture.dispose(),z.map.depthTexture=null),z.map.dispose()),this.type===hs){if(X.isPointLight){Ft("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}z.map=new xe(n.x,n.y,{format:hn,type:Me,minFilter:Xe,magFilter:Xe,generateMipmaps:!1}),z.map.texture.name=X.name+".shadowMap",z.map.depthTexture=new ki(n.x,n.y,Je),z.map.depthTexture.name=X.name+".shadowMapDepth",z.map.depthTexture.format=Ti,z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=fe,z.map.depthTexture.magFilter=fe}else X.isPointLight?(z.map=new ar(n.x),z.map.depthTexture=new ks(n.x,_i)):(z.map=new xe(n.x,n.y),z.map.depthTexture=new ki(n.x,n.y,_i)),z.map.depthTexture.name=X.name+".shadowMap",z.map.depthTexture.format=Ti,this.type===Xs?(z.map.depthTexture.compareFunction=k?Pl:Cl,z.map.depthTexture.minFilter=Xe,z.map.depthTexture.magFilter=Xe):(z.map.depthTexture.compareFunction=null,z.map.depthTexture.minFilter=fe,z.map.depthTexture.magFilter=fe);z.camera.updateProjectionMatrix()}z.map.isWebGLCubeRenderTarget!==!0&&(z.map.width!==n.x||z.map.height!==n.y)&&z.map.setSize(n.x,n.y);let K=z.map.isWebGLCubeRenderTarget?6:z.getViewportCount();X.isPointLight!==!0&&z.updateMatrices(X,M);let nt=(z.camera.layers.mask&4294967294)!==0?z.camera.layers:M.layers;for(let ut=0;ut<K;ut++){let At=z.getCamera(ut);if(X.isPointLight){let Z=z.camera,st=z.matrix,dt=X.distance||Z.far;dt!==Z.far&&(Z.far=dt,Z.updateProjectionMatrix()),rr.setFromMatrixPosition(X.matrixWorld),Z.position.copy(rr),Vl.copy(Z.position),Vl.add(I0[ut]),Z.up.copy(L0[ut]),Z.lookAt(Vl),Z.updateMatrixWorld(),st.makeTranslation(-rr.x,-rr.y,-rr.z),eu.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),z._frustum.setFromProjectionMatrix(eu,Z.coordinateSystem,Z.reversedDepth)}if(z.map.isWebGLCubeRenderTarget)s.setRenderTarget(z.map,ut),s.clear();else{ut===0&&(s.setRenderTarget(z.map),s.clear());let Z=z.getViewport(ut);o.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),O.viewport(o)}i=z.getFrustum(ut),A(x,M,At,X,nt,this.type)}z.isPointLightShadow!==!0&&this.type===hs&&S(z,M),z.needsUpdate=!1}g=this.type,f.needsUpdate=!1,s.setRenderTarget(C,T,N)};function S(y,x){let M=t.update(v);d.defines.VSM_SAMPLES!==y.blurSamples&&(d.defines.VSM_SAMPLES=y.blurSamples,u.defines.VSM_SAMPLES=y.blurSamples,d.needsUpdate=!0,u.needsUpdate=!0),y.mapPass===null?y.mapPass=new xe(n.x,n.y,{format:hn,type:Me}):(y.mapPass.width!==y.map.width||y.mapPass.height!==y.map.height)&&y.mapPass.setSize(y.map.width,y.map.height),d.uniforms.shadow_pass.value=y.map.depthTexture,d.uniforms.resolution.value.set(y.map.width,y.map.height),d.uniforms.radius.value=y.radius,s.setRenderTarget(y.mapPass),s.clear(),s.renderBufferDirect(x,null,M,d,v,null),u.uniforms.shadow_pass.value=y.mapPass.texture,u.uniforms.resolution.value.set(y.map.width,y.map.height),u.uniforms.radius.value=y.radius,s.setRenderTarget(y.map),s.clear(),s.renderBufferDirect(x,null,M,u,v,null)}function R(y,x,M,C){let T=null,N=M.isPointLight===!0?y.customDistanceMaterial:y.customDepthMaterial;if(N!==void 0)T=N;else if(T=M.isPointLight===!0?l:a,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let O=T.uuid,L=x.uuid,P=c[O];P===void 0&&(P={},c[O]=P);let B=P[L];B===void 0&&(B=T.clone(),P[L]=B,x.addEventListener("dispose",w)),T=B}if(T.visible=x.visible,T.wireframe=x.wireframe,C===hs?T.side=x.shadowSide!==null?x.shadowSide:x.side:T.side=x.shadowSide!==null?x.shadowSide:p[x.side],T.alphaMap=x.alphaMap,T.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,T.map=x.map,T.clipShadows=x.clipShadows,T.clippingPlanes=x.clippingPlanes,T.clipIntersection=x.clipIntersection,T.displacementMap=x.displacementMap,T.displacementScale=x.displacementScale,T.displacementBias=x.displacementBias,T.wireframeLinewidth=x.wireframeLinewidth,T.linewidth=x.linewidth,M.isPointLight===!0&&T.isMeshDistanceMaterial===!0){let O=s.properties.get(T);O.light=M}return T}function A(y,x,M,C,T,N){if(y.visible===!1)return;if(y.layers.test(T)&&(y.isMesh||y.isLine||y.isPoints)&&(y.castShadow||y.receiveShadow&&N===hs)&&(!y.frustumCulled||y.intersectsFrustum(i))){y.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,y.matrixWorld);let P=t.update(y),B=y.material;if(Array.isArray(B)){let X=P.groups;for(let z=0,G=X.length;z<G;z++){let k=X[z],K=B[k.materialIndex];if(K&&K.visible){let nt=R(y,K,C,N);y.onBeforeShadow(s,y,x,M,P,nt,k),s.renderBufferDirect(M,null,P,nt,y,k),y.onAfterShadow(s,y,x,M,P,nt,k)}}}else if(B.visible){let X=R(y,B,C,N);y.onBeforeShadow(s,y,x,M,P,X,null),s.renderBufferDirect(M,null,P,X,y,null),y.onAfterShadow(s,y,x,M,P,X,null)}}let L=y.children;for(let P=0,B=L.length;P<B;P++)A(L[P],x,M,C,T,N)}function w(y){y.target.removeEventListener("dispose",w);for(let M in c){let C=c[M],T=y.target.uuid;T in C&&(C[T].dispose(),delete C[T])}}}function N0(s,t){function e(){let I=!1,j=new oe,et=null,at=new oe(0,0,0,0);return{setMask:function(mt){et!==mt&&!I&&(s.colorMask(mt,mt,mt,mt),et=mt)},setLocked:function(mt){I=mt},setClear:function(mt,gt,Dt,it,Bt){Bt===!0&&(mt*=it,gt*=it,Dt*=it),j.set(mt,gt,Dt,it),at.equals(j)===!1&&(s.clearColor(mt,gt,Dt,it),at.copy(j))},reset:function(){I=!1,et=null,at.set(-1,0,0,0)}}}function i(){let I=!1,j=!1,et=null,at=null,mt=null;return{setReversed:function(gt){if(j!==gt){let Dt=t.get("EXT_clip_control");gt?Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.ZERO_TO_ONE_EXT):Dt.clipControlEXT(Dt.LOWER_LEFT_EXT,Dt.NEGATIVE_ONE_TO_ONE_EXT),j=gt;let it=mt;mt=null,this.setClear(it)}},getReversed:function(){return j},setTest:function(gt){gt?lt(s.DEPTH_TEST):Rt(s.DEPTH_TEST)},setMask:function(gt){et!==gt&&!I&&(s.depthMask(gt),et=gt)},setFunc:function(gt){if(j&&(gt=Ch[gt]),at!==gt){switch(gt){case Yr:s.depthFunc(s.NEVER);break;case Zr:s.depthFunc(s.ALWAYS);break;case Kr:s.depthFunc(s.LESS);break;case Jn:s.depthFunc(s.LEQUAL);break;case Jr:s.depthFunc(s.EQUAL);break;case Qr:s.depthFunc(s.GEQUAL);break;case jr:s.depthFunc(s.GREATER);break;case $r:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}at=gt}},setLocked:function(gt){I=gt},setClear:function(gt){mt!==gt&&(mt=gt,j&&(gt=1-gt),s.clearDepth(gt))},reset:function(){I=!1,et=null,at=null,mt=null,j=!1}}}function n(){let I=!1,j=null,et=null,at=null,mt=null,gt=null,Dt=null,it=null,Bt=null;return{setTest:function(Tt){I||(Tt?lt(s.STENCIL_TEST):Rt(s.STENCIL_TEST))},setMask:function(Tt){j!==Tt&&!I&&(s.stencilMask(Tt),j=Tt)},setFunc:function(Tt,xt,Vt){(et!==Tt||at!==xt||mt!==Vt)&&(s.stencilFunc(Tt,xt,Vt),et=Tt,at=xt,mt=Vt)},setOp:function(Tt,xt,Vt){(gt!==Tt||Dt!==xt||it!==Vt)&&(s.stencilOp(Tt,xt,Vt),gt=Tt,Dt=xt,it=Vt)},setLocked:function(Tt){I=Tt},setClear:function(Tt){Bt!==Tt&&(s.clearStencil(Tt),Bt=Tt)},reset:function(){I=!1,j=null,et=null,at=null,mt=null,gt=null,Dt=null,it=null,Bt=null}}}let r=new e,o=new i,a=new n,l={},c=new WeakMap,h={},p={},d={},u=new WeakMap,m=[],v=null,f=!1,g=null,S=null,R=null,A=null,w=null,y=null,x=null,M=new zt(0,0,0),C=0,T=!1,N=null,O=null,L=null,P=null,B=null,X=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),z=!1,G=0,k=s.getParameter(s.VERSION);k.indexOf("WebGL")!==-1?(G=parseFloat(/^WebGL (\d)/.exec(k)[1]),z=G>=1):k.indexOf("OpenGL ES")!==-1&&(G=parseFloat(/^OpenGL ES (\d)/.exec(k)[1]),z=G>=2);let K=null,nt={},ut=s.getParameter(s.SCISSOR_BOX),At=s.getParameter(s.VIEWPORT),Z=new oe().fromArray(ut),st=new oe().fromArray(At);function dt(I,j,et,at){let mt=new Uint8Array(4),gt=s.createTexture();s.bindTexture(I,gt),s.texParameteri(I,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(I,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Dt=0;Dt<et;Dt++)I===s.TEXTURE_3D||I===s.TEXTURE_2D_ARRAY?s.texImage3D(j,0,s.RGBA,1,1,at,0,s.RGBA,s.UNSIGNED_BYTE,mt):s.texImage2D(j+Dt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,mt);return gt}let _t={};_t[s.TEXTURE_2D]=dt(s.TEXTURE_2D,s.TEXTURE_2D,1),_t[s.TEXTURE_CUBE_MAP]=dt(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),_t[s.TEXTURE_2D_ARRAY]=dt(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),_t[s.TEXTURE_3D]=dt(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),lt(s.DEPTH_TEST),o.setFunc(Jn),ie(!1),Ge(al),lt(s.CULL_FACE),ae(Vi);function lt(I){h[I]!==!0&&(s.enable(I),h[I]=!0)}function Rt(I){h[I]!==!1&&(s.disable(I),h[I]=!1)}function $t(I,j){return I===s.FRAMEBUFFER?d[s.DRAW_FRAMEBUFFER]===j&&d[s.READ_FRAMEBUFFER]===j?!1:(s.bindFramebuffer(s.FRAMEBUFFER,j),d[s.DRAW_FRAMEBUFFER]=j,d[s.READ_FRAMEBUFFER]=j,!0):d[I]===j?!1:(s.bindFramebuffer(I,j),d[I]=j,!0)}function It(I){return I===s.FRAMEBUFFER&&(I=s.DRAW_FRAMEBUFFER),d[I]||null}function Zt(I,j){let et=m,at=!1;if(I){et=u.get(j),et===void 0&&(et=[],u.set(j,et));let mt=I.textures;if(et.length!==mt.length||et[0]!==s.COLOR_ATTACHMENT0){for(let gt=0,Dt=mt.length;gt<Dt;gt++)et[gt]=s.COLOR_ATTACHMENT0+gt;et.length=mt.length,at=!0}}else et[0]!==s.BACK&&(et[0]=s.BACK,at=!0);at&&s.drawBuffers(et)}function ee(I){return v!==I?(s.useProgram(I),v=I,!0):!1}let kt={[Tn]:s.FUNC_ADD,[$c]:s.FUNC_SUBTRACT,[th]:s.FUNC_REVERSE_SUBTRACT};kt[eh]=s.MIN,kt[ih]=s.MAX;let ve={[So]:s.ZERO,[ds]:s.ONE,[nh]:s.SRC_COLOR,[hl]:s.SRC_ALPHA,[ch]:s.SRC_ALPHA_SATURATE,[ah]:s.DST_COLOR,[rh]:s.DST_ALPHA,[sh]:s.ONE_MINUS_SRC_COLOR,[Zs]:s.ONE_MINUS_SRC_ALPHA,[lh]:s.ONE_MINUS_DST_COLOR,[oh]:s.ONE_MINUS_DST_ALPHA,[hh]:s.CONSTANT_COLOR,[uh]:s.ONE_MINUS_CONSTANT_COLOR,[dh]:s.CONSTANT_ALPHA,[fh]:s.ONE_MINUS_CONSTANT_ALPHA};function ae(I,j,et,at,mt,gt,Dt,it,Bt,Tt){if(I===Vi){f===!0&&(Rt(s.BLEND),f=!1);return}if(f===!1&&(lt(s.BLEND),f=!0),I!==Mo){if(I!==g||Tt!==T){if((S!==Tn||w!==Tn)&&(s.blendEquation(s.FUNC_ADD),S=Tn,w=Tn),Tt)switch(I){case us:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ys:s.blendFunc(s.ONE,s.ONE);break;case ll:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case cl:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Nt("WebGLState: Invalid blending: ",I);break}else switch(I){case us:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Ys:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case ll:Nt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case cl:Nt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Nt("WebGLState: Invalid blending: ",I);break}R=null,A=null,y=null,x=null,M.set(0,0,0),C=0,g=I,T=Tt}return}mt=mt||j,gt=gt||et,Dt=Dt||at,(j!==S||mt!==w)&&(s.blendEquationSeparate(kt[j],kt[mt]),S=j,w=mt),(et!==R||at!==A||gt!==y||Dt!==x)&&(s.blendFuncSeparate(ve[et],ve[at],ve[gt],ve[Dt]),R=et,A=at,y=gt,x=Dt),(it.equals(M)===!1||Bt!==C)&&(s.blendColor(it.r,it.g,it.b,Bt),M.copy(it),C=Bt),g=I,T=!1}function De(I,j){I.side===Ye?Rt(s.CULL_FACE):lt(s.CULL_FACE);let et=I.side===Ie;j&&(et=!et),ie(et),I.blending===us&&I.transparent===!1?ae(Vi):ae(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),o.setFunc(I.depthFunc),o.setTest(I.depthTest),o.setMask(I.depthWrite),r.setMask(I.colorWrite);let at=I.stencilWrite;a.setTest(at),at&&(a.setMask(I.stencilWriteMask),a.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),a.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Pe(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?lt(s.SAMPLE_ALPHA_TO_COVERAGE):Rt(s.SAMPLE_ALPHA_TO_COVERAGE)}function ie(I){N!==I&&(I?s.frontFace(s.CW):s.frontFace(s.CCW),N=I)}function Ge(I){I!==Jc?(lt(s.CULL_FACE),I!==O&&(I===al?s.cullFace(s.BACK):I===Qc?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Rt(s.CULL_FACE),O=I}function ye(I){I!==L&&(z&&s.lineWidth(I),L=I)}function Pe(I,j,et){I?(lt(s.POLYGON_OFFSET_FILL),(P!==j||B!==et)&&(P=j,B=et,o.getReversed()&&(j=-j,et=-et),s.polygonOffset(j,et))):Rt(s.POLYGON_OFFSET_FILL)}function Ne(I){I?lt(s.SCISSOR_TEST):Rt(s.SCISSOR_TEST)}function Fe(I){I===void 0&&(I=s.TEXTURE0+X-1),K!==I&&(s.activeTexture(I),K=I)}function F(I,j,et){et===void 0&&(K===null?et=s.TEXTURE0+X-1:et=K);let at=nt[et];at===void 0&&(at={type:void 0,texture:void 0},nt[et]=at),(at.type!==I||at.texture!==j)&&(K!==et&&(s.activeTexture(et),K=et),s.bindTexture(I,j||_t[I]),at.type=I,at.texture=j)}function Ue(){let I=nt[K];I!==void 0&&I.type!==void 0&&(s.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function ne(){try{s.compressedTexImage2D(...arguments)}catch(I){Nt("WebGLState:",I)}}function se(){try{s.compressedTexImage3D(...arguments)}catch(I){Nt("WebGLState:",I)}}function ct(){try{s.texSubImage2D(...arguments)}catch(I){Nt("WebGLState:",I)}}function ce(){try{s.texSubImage3D(...arguments)}catch(I){Nt("WebGLState:",I)}}function Ct(){try{s.compressedTexSubImage2D(...arguments)}catch(I){Nt("WebGLState:",I)}}function Lt(){try{s.compressedTexSubImage3D(...arguments)}catch(I){Nt("WebGLState:",I)}}function E(){try{s.texStorage2D(...arguments)}catch(I){Nt("WebGLState:",I)}}function _(){try{s.texStorage3D(...arguments)}catch(I){Nt("WebGLState:",I)}}function V(){try{s.texImage2D(...arguments)}catch(I){Nt("WebGLState:",I)}}function tt(){try{s.texImage3D(...arguments)}catch(I){Nt("WebGLState:",I)}}function $(I){return p[I]!==void 0?p[I]:s.getParameter(I)}function rt(I,j){p[I]!==j&&(s.pixelStorei(I,j),p[I]=j)}function ht(I){Z.equals(I)===!1&&(s.scissor(I.x,I.y,I.z,I.w),Z.copy(I))}function J(I){st.equals(I)===!1&&(s.viewport(I.x,I.y,I.z,I.w),st.copy(I))}function Q(I,j){let et=c.get(j);et===void 0&&(et=new WeakMap,c.set(j,et));let at=et.get(I);at===void 0&&(at=s.getUniformBlockIndex(j,I.name),s.uniformBlockBinding(j,at,at),et.set(I,at))}function ot(I,j,et){let mt=c.get(j).get(I);l[mt]!==et&&(s.bindBufferBase(s.UNIFORM_BUFFER,mt,et),l[mt]=et)}function bt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},p={},K=null,nt={},d={},l={},u=new WeakMap,m=[],v=null,f=!1,g=null,S=null,R=null,A=null,w=null,y=null,x=null,M=new zt(0,0,0),C=0,T=!1,N=null,O=null,L=null,P=null,B=null,Z.set(0,0,s.canvas.width,s.canvas.height),st.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:lt,disable:Rt,bindFramebuffer:$t,getBoundFramebuffer:It,drawBuffers:Zt,useProgram:ee,setBlending:ae,setMaterial:De,setFlipSided:ie,setCullFace:Ge,setLineWidth:ye,setPolygonOffset:Pe,setScissorTest:Ne,activeTexture:Fe,bindTexture:F,unbindTexture:Ue,compressedTexImage2D:ne,compressedTexImage3D:se,texImage2D:V,texImage3D:tt,pixelStorei:rt,getParameter:$,updateUBOMapping:Q,uniformBlockBinding:ot,texStorage2D:E,texStorage3D:_,texSubImage2D:ct,texSubImage3D:ce,compressedTexSubImage2D:Ct,compressedTexSubImage3D:Lt,scissor:ht,viewport:J,reset:bt}}function F0(s,t,e,i,n,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new wt,h=new WeakMap,p=new Set,d,u=new WeakMap,m=new Set,v=new FinalizationRegistry(E=>m.delete(E)),f=!1;try{f=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,_){return f?new OffscreenCanvas(E,_):Ds("canvas")}function S(E,_,V){let tt=1,$=Lt(E);if(($.width>V||$.height>V)&&(tt=V/Math.max($.width,$.height)),tt<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let rt=Math.floor(tt*$.width),ht=Math.floor(tt*$.height);d===void 0&&(d=g(rt,ht));let J=_?g(rt,ht):d;return J.width=rt,J.height=ht,J.getContext("2d").drawImage(E,0,0,rt,ht),Ft("WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+rt+"x"+ht+")."),J}else return"data"in E&&Ft("WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),E;return E}function R(E){return E.type===Je&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:E.generateMipmaps}function A(E){s.generateMipmap(E)}function w(E){return E.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:E.isWebGL3DRenderTarget?s.TEXTURE_3D:E.isWebGLArrayRenderTarget||E.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function y(E,_,V,tt,$,rt=!1){if(E!==null){if(s[E]!==void 0)return s[E];Ft("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let ht;tt&&(ht=t.get("EXT_texture_norm16"),ht||Ft("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let J=_;if(_===s.RED&&(V===s.FLOAT&&(J=s.R32F),V===s.HALF_FLOAT&&(J=s.R16F),V===s.UNSIGNED_BYTE&&(J=s.R8),V===s.UNSIGNED_SHORT&&ht&&(J=ht.R16_EXT),V===s.SHORT&&ht&&(J=ht.R16_SNORM_EXT)),_===s.RED_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.R8UI),V===s.UNSIGNED_SHORT&&(J=s.R16UI),V===s.UNSIGNED_INT&&(J=s.R32UI),V===s.BYTE&&(J=s.R8I),V===s.SHORT&&(J=s.R16I),V===s.INT&&(J=s.R32I)),_===s.RG&&(V===s.FLOAT&&(J=s.RG32F),V===s.HALF_FLOAT&&(J=s.RG16F),V===s.UNSIGNED_BYTE&&(J=s.RG8),V===s.UNSIGNED_SHORT&&ht&&(J=ht.RG16_EXT),V===s.SHORT&&ht&&(J=ht.RG16_SNORM_EXT)),_===s.RG_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.RG8UI),V===s.UNSIGNED_SHORT&&(J=s.RG16UI),V===s.UNSIGNED_INT&&(J=s.RG32UI),V===s.BYTE&&(J=s.RG8I),V===s.SHORT&&(J=s.RG16I),V===s.INT&&(J=s.RG32I)),_===s.RGB_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.RGB8UI),V===s.UNSIGNED_SHORT&&(J=s.RGB16UI),V===s.UNSIGNED_INT&&(J=s.RGB32UI),V===s.BYTE&&(J=s.RGB8I),V===s.SHORT&&(J=s.RGB16I),V===s.INT&&(J=s.RGB32I)),_===s.RGBA_INTEGER&&(V===s.UNSIGNED_BYTE&&(J=s.RGBA8UI),V===s.UNSIGNED_SHORT&&(J=s.RGBA16UI),V===s.UNSIGNED_INT&&(J=s.RGBA32UI),V===s.BYTE&&(J=s.RGBA8I),V===s.SHORT&&(J=s.RGBA16I),V===s.INT&&(J=s.RGBA32I)),_===s.RGB&&(V===s.UNSIGNED_SHORT&&ht&&(J=ht.RGB16_EXT),V===s.SHORT&&ht&&(J=ht.RGB16_SNORM_EXT),V===s.UNSIGNED_INT_5_9_9_9_REV&&(J=s.RGB9_E5),V===s.UNSIGNED_INT_10F_11F_11F_REV&&(J=s.R11F_G11F_B10F)),_===s.RGBA){let Q=rt?Is:Yt.getTransfer($);V===s.FLOAT&&(J=s.RGBA32F),V===s.HALF_FLOAT&&(J=s.RGBA16F),V===s.UNSIGNED_BYTE&&(J=Q===jt?s.SRGB8_ALPHA8:s.RGBA8),V===s.UNSIGNED_SHORT&&ht&&(J=ht.RGBA16_EXT),V===s.SHORT&&ht&&(J=ht.RGBA16_SNORM_EXT),V===s.UNSIGNED_SHORT_4_4_4_4&&(J=s.RGBA4),V===s.UNSIGNED_SHORT_5_5_5_1&&(J=s.RGB5_A1)}return(J===s.R16F||J===s.R32F||J===s.RG16F||J===s.RG32F||J===s.RGBA16F||J===s.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function x(E,_){let V;return E?_===null||_===_i||_===Cn?V=s.DEPTH24_STENCIL8:_===Je?V=s.DEPTH32F_STENCIL8:_===fs&&(V=s.DEPTH24_STENCIL8,Ft("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):_===null||_===_i||_===Cn?V=s.DEPTH_COMPONENT24:_===Je?V=s.DEPTH_COMPONENT32F:_===fs&&(V=s.DEPTH_COMPONENT16),V}function M(E,_){return R(E)===!0||E.isFramebufferTexture&&E.minFilter!==fe&&E.minFilter!==Xe?Math.log2(Math.max(_.width,_.height))+1:E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?_.mipmaps.length:1}function C(E){let _=new WeakRef(E);i.get(E).__ref=_,m.add(_),v.register(E,_,_)}function T(E){let _=i.get(E).__ref;_!==void 0&&(m.delete(_),v.unregister(_))}function N(E){L(E.target)}function O(E){P(E.target)}function L(E){E.removeEventListener("dispose",N),T(E),X(E),E.isVideoTexture&&h.delete(E),E.isHTMLTexture&&p.delete(E)}function P(E){E.removeEventListener("dispose",O),T(E),G(E)}function B(){for(let E of m){let _=E.deref();_!==void 0&&(_.isRenderTarget===!0?P(_):L(_))}m.clear(),p.clear()}function X(E){let _=i.get(E);if(_.__webglInit===void 0)return;let V=E.source,tt=u.get(V);if(tt){let $=tt[_.__cacheKey];$.usedTimes--,$.usedTimes===0&&z(E),Object.keys(tt).length===0&&u.delete(V)}i.remove(E)}function z(E){let _=i.get(E);s.deleteTexture(_.__webglTexture);let V=E.source,tt=u.get(V);delete tt[_.__cacheKey],o.memory.textures--}function G(E){let _=i.get(E);_.__depthDisposeCallback&&_.__depthDisposeCallback();let V=E.depthTexture;if(V&&V.renderTarget===E&&L(V),E.isWebGLCubeRenderTarget)for(let $=0;$<6;$++){if(Array.isArray(_.__webglFramebuffer[$]))for(let rt=0;rt<_.__webglFramebuffer[$].length;rt++)s.deleteFramebuffer(_.__webglFramebuffer[$][rt]);else s.deleteFramebuffer(_.__webglFramebuffer[$]);_.__webglDepthbuffer&&s.deleteRenderbuffer(_.__webglDepthbuffer[$])}else{if(Array.isArray(_.__webglFramebuffer))for(let $=0;$<_.__webglFramebuffer.length;$++)s.deleteFramebuffer(_.__webglFramebuffer[$]);else s.deleteFramebuffer(_.__webglFramebuffer);if(_.__webglDepthbuffer&&s.deleteRenderbuffer(_.__webglDepthbuffer),_.__webglMultisampledFramebuffer&&s.deleteFramebuffer(_.__webglMultisampledFramebuffer),_.__webglColorRenderbuffer)for(let $=0;$<_.__webglColorRenderbuffer.length;$++)_.__webglColorRenderbuffer[$]&&s.deleteRenderbuffer(_.__webglColorRenderbuffer[$]);_.__webglDepthRenderbuffer&&s.deleteRenderbuffer(_.__webglDepthRenderbuffer)}let tt=E.textures;for(let $=0,rt=tt.length;$<rt;$++){let ht=i.get(tt[$]);ht.__webglTexture&&(s.deleteTexture(ht.__webglTexture),o.memory.textures--),i.remove(tt[$])}i.remove(E)}let k=0;function K(){k=0}function nt(){return k}function ut(E){k=E}function At(){let E=k;return E>=n.maxTextures&&Ft("WebGLTextures: Trying to use "+(E+1)+" texture units while this GPU supports only "+n.maxTextures),k+=1,E}function Z(E){let _=[];return _.push(E.wrapS),_.push(E.wrapT),_.push(E.wrapR||0),_.push(E.magFilter),_.push(E.minFilter),_.push(E.anisotropy),_.push(E.internalFormat),_.push(E.format),_.push(E.type),_.push(E.generateMipmaps),_.push(E.mipmapsAutoUpdate),_.push(E.premultiplyAlpha),_.push(E.flipY),_.push(E.unpackAlignment),_.push(E.colorSpace),_.join()}function st(E,_){let V=i.get(E);if(E.isVideoTexture&&ce(E),E.isRenderTargetTexture===!1&&E.isExternalTexture!==!0&&E.version>0&&V.__version!==E.version){let tt=E.image;if(tt===null)Ft("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)Ft("WebGLRenderer: Texture marked for update but image is incomplete");else{ae(V,E,_);return}}else E.isExternalTexture&&(V.__webglTexture=E.sourceTexture?E.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,V.__webglTexture,s.TEXTURE0+_)}function dt(E,_){let V=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&V.__version!==E.version){ae(V,E,_);return}else E.isExternalTexture&&(V.__webglTexture=E.sourceTexture?E.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,V.__webglTexture,s.TEXTURE0+_)}function _t(E,_){let V=i.get(E);if(E.isRenderTargetTexture===!1&&E.version>0&&V.__version!==E.version){ae(V,E,_);return}e.bindTexture(s.TEXTURE_3D,V.__webglTexture,s.TEXTURE0+_)}function lt(E,_){let V=i.get(E);if(E.version>0&&V.__version!==E.version){De(V,E,_);return}e.bindTexture(s.TEXTURE_CUBE_MAP,V.__webglTexture,s.TEXTURE0+_)}let Rt={[Qn]:s.REPEAT,[Ai]:s.CLAMP_TO_EDGE,[to]:s.MIRRORED_REPEAT},$t={[fe]:s.NEAREST,[wo]:s.NEAREST_MIPMAP_NEAREST,[_l]:s.NEAREST_MIPMAP_LINEAR,[Xe]:s.LINEAR,[gh]:s.LINEAR_MIPMAP_NEAREST,[Rn]:s.LINEAR_MIPMAP_LINEAR},It={[_h]:s.NEVER,[Il]:s.ALWAYS,[bh]:s.LESS,[Cl]:s.LEQUAL,[Mh]:s.EQUAL,[Pl]:s.GEQUAL,[Sh]:s.GREATER,[wh]:s.NOTEQUAL};function Zt(E,_){let V=_.magFilter,tt=_.minFilter;if(_.type===Je&&_.format!==Ti&&_.format!==Ri&&t.has("OES_texture_float_linear")===!1&&((V!==fe||tt!==fe&&tt!==wo)&&Ei("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),V=fe,tt=tt!==fe&&tt!==Xe&&_.mipmaps.length>0?wo:fe),s.texParameteri(E,s.TEXTURE_WRAP_S,Rt[_.wrapS]),s.texParameteri(E,s.TEXTURE_WRAP_T,Rt[_.wrapT]),(E===s.TEXTURE_3D||E===s.TEXTURE_2D_ARRAY)&&s.texParameteri(E,s.TEXTURE_WRAP_R,Rt[_.wrapR]),s.texParameteri(E,s.TEXTURE_MAG_FILTER,$t[V]),s.texParameteri(E,s.TEXTURE_MIN_FILTER,$t[tt]),_.compareFunction&&(s.texParameteri(E,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(E,s.TEXTURE_COMPARE_FUNC,It[_.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(_.magFilter===fe||_.minFilter!==_l&&_.minFilter!==Rn||_.type===Je&&t.has("OES_texture_float_linear")===!1)return;if(_.anisotropy>1||i.get(_).__currentAnisotropy){let $=t.get("EXT_texture_filter_anisotropic");s.texParameterf(E,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(_.anisotropy,n.getMaxAnisotropy())),i.get(_).__currentAnisotropy=_.anisotropy}}}function ee(E,_){let V=!1;E.__webglInit===void 0&&(E.__webglInit=!0,_.addEventListener("dispose",N),C(_));let tt=_.source,$=u.get(tt);$===void 0&&($={},u.set(tt,$));let rt=Z(_);if(rt!==E.__cacheKey){$[rt]===void 0&&($[rt]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,V=!0),$[rt].usedTimes++;let ht=$[E.__cacheKey];ht!==void 0&&($[E.__cacheKey].usedTimes--,ht.usedTimes===0&&z(_)),E.__cacheKey=rt,E.__webglTexture=$[rt].texture}return V}function kt(E,_,V){return Math.floor(Math.floor(E/V)/_)}function ve(E,_,V,tt){let rt=E.updateRanges;if(rt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,_.width,_.height,V,tt,_.data);else{rt.sort((bt,I)=>bt.start-I.start);let ht=0;for(let bt=1;bt<rt.length;bt++){let I=rt[ht],j=rt[bt],et=I.start+I.count,at=kt(j.start,_.width,4),mt=kt(I.start,_.width,4);j.start<=et+1&&at===mt&&kt(j.start+j.count-1,_.width,4)===at?I.count=Math.max(I.count,j.start+j.count-I.start):(++ht,rt[ht]=j)}rt.length=ht+1;let J=e.getParameter(s.UNPACK_ROW_LENGTH),Q=e.getParameter(s.UNPACK_SKIP_PIXELS),ot=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,_.width);for(let bt=0,I=rt.length;bt<I;bt++){let j=rt[bt],et=Math.floor(j.start/4),at=Math.ceil(j.count/4),mt=et%_.width,gt=Math.floor(et/_.width),Dt=at,it=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,mt),e.pixelStorei(s.UNPACK_SKIP_ROWS,gt),e.texSubImage2D(s.TEXTURE_2D,0,mt,gt,Dt,it,V,tt,_.data)}E.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,J),e.pixelStorei(s.UNPACK_SKIP_PIXELS,Q),e.pixelStorei(s.UNPACK_SKIP_ROWS,ot)}}function ae(E,_,V){let tt=s.TEXTURE_2D;(_.isDataArrayTexture||_.isCompressedArrayTexture)&&(tt=s.TEXTURE_2D_ARRAY),_.isData3DTexture&&(tt=s.TEXTURE_3D);let $=ee(E,_),rt=_.source;e.bindTexture(tt,E.__webglTexture,s.TEXTURE0+V);let ht=i.get(rt);if(rt.version!==ht.__version||$===!0){if(e.activeTexture(s.TEXTURE0+V),(typeof ImageBitmap<"u"&&_.image instanceof ImageBitmap)===!1){let it=Yt.getPrimaries(Yt.workingColorSpace),Bt=_.colorSpace===Gi?null:Yt.getPrimaries(_.colorSpace),Tt=_.colorSpace===Gi||it===Bt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,_.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Tt)}e.pixelStorei(s.UNPACK_ALIGNMENT,_.unpackAlignment);let Q=S(_.image,!1,n.maxTextureSize);Q=Ct(_,Q);let ot=r.convert(_.format,_.colorSpace),bt=r.convert(_.type),I=y(_.internalFormat,ot,bt,_.normalized,_.colorSpace,_.isVideoTexture);Zt(tt,_);let j,et=_.mipmaps,at=_.isVideoTexture!==!0,mt=ht.__version===void 0||$===!0,gt=rt.dataReady,Dt=M(_,Q);if(_.isDepthTexture)I=x(_.format===Ri,_.type),mt&&(at?e.texStorage2D(s.TEXTURE_2D,1,I,Q.width,Q.height):e.texImage2D(s.TEXTURE_2D,0,I,Q.width,Q.height,0,ot,bt,null));else if(_.isDataTexture)if(et.length>0){at&&mt&&e.texStorage2D(s.TEXTURE_2D,Dt,I,et[0].width,et[0].height);for(let it=0,Bt=et.length;it<Bt;it++)j=et[it],at?gt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,j.width,j.height,ot,bt,j.data):e.texImage2D(s.TEXTURE_2D,it,I,j.width,j.height,0,ot,bt,j.data);_.generateMipmaps=!1}else at?(mt&&e.texStorage2D(s.TEXTURE_2D,Dt,I,Q.width,Q.height),gt&&ve(_,Q,ot,bt)):e.texImage2D(s.TEXTURE_2D,0,I,Q.width,Q.height,0,ot,bt,Q.data);else if(_.isCompressedTexture)if(_.isCompressedArrayTexture){at&&mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Dt,I,et[0].width,et[0].height,Q.depth);for(let it=0,Bt=et.length;it<Bt;it++)if(j=et[it],_.format!==oi)if(ot!==null)if(at){if(gt)if(_.layerUpdates.size>0){let Tt=zl(j.width,j.height,_.format,_.type);for(let xt of _.layerUpdates){let Vt=j.data.subarray(xt*Tt/j.data.BYTES_PER_ELEMENT,(xt+1)*Tt/j.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,xt,j.width,j.height,1,ot,Vt)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,j.width,j.height,Q.depth,ot,j.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,it,I,j.width,j.height,Q.depth,0,j.data,0,0);else Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?gt&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,it,0,0,0,j.width,j.height,Q.depth,ot,bt,j.data):e.texImage3D(s.TEXTURE_2D_ARRAY,it,I,j.width,j.height,Q.depth,0,ot,bt,j.data);_.layerUpdates.size>0&&_.clearLayerUpdates()}else{at&&mt&&e.texStorage2D(s.TEXTURE_2D,Dt,I,et[0].width,et[0].height);for(let it=0,Bt=et.length;it<Bt;it++)j=et[it],_.format!==oi?ot!==null?at?gt&&e.compressedTexSubImage2D(s.TEXTURE_2D,it,0,0,j.width,j.height,ot,j.data):e.compressedTexImage2D(s.TEXTURE_2D,it,I,j.width,j.height,0,j.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?gt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,j.width,j.height,ot,bt,j.data):e.texImage2D(s.TEXTURE_2D,it,I,j.width,j.height,0,ot,bt,j.data)}else if(_.isDataArrayTexture)if(at){if(mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Dt,I,Q.width,Q.height,Q.depth),gt)if(_.layerUpdates.size>0){let it=zl(Q.width,Q.height,_.format,_.type);for(let Bt of _.layerUpdates){let Tt=Q.data.subarray(Bt*it/Q.data.BYTES_PER_ELEMENT,(Bt+1)*it/Q.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,Bt,Q.width,Q.height,1,ot,bt,Tt)}_.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,Q.width,Q.height,Q.depth,ot,bt,Q.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,I,Q.width,Q.height,Q.depth,0,ot,bt,Q.data);else if(_.isData3DTexture)at?(mt&&e.texStorage3D(s.TEXTURE_3D,Dt,I,Q.width,Q.height,Q.depth),gt&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,Q.width,Q.height,Q.depth,ot,bt,Q.data)):e.texImage3D(s.TEXTURE_3D,0,I,Q.width,Q.height,Q.depth,0,ot,bt,Q.data);else if(_.isFramebufferTexture){if(mt)if(at)e.texStorage2D(s.TEXTURE_2D,Dt,I,Q.width,Q.height);else{let it=Q.width,Bt=Q.height;for(let Tt=0;Tt<Dt;Tt++)e.texImage2D(s.TEXTURE_2D,Tt,I,it,Bt,0,ot,bt,null),it>>=1,Bt>>=1}}else if(_.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let it=s.canvas;if(it.getAttribute("content")!=="drawable"&&it.setAttribute("content","drawable"),Q.hasAttribute("drawable")||Q.setAttribute("drawable",""),Q.parentNode!==it){it.appendChild(Q),p.add(_),it.onpaint=Vt=>{let _e=Vt.changedElements;for(let ui of p)_e.includes(ui.image)&&(ui.needsUpdate=!0)},it.requestPaint();return}let Bt;try{Bt=it.getElementImageDefaultSize(Q)}catch(Vt){if(Vt.name!=="InvalidStateError")throw Vt;it.requestPaint();return}let Tt=Math.ceil(Bt.width),xt=Math.ceil(Bt.height);if(Tt===0||xt===0)return;(mt||E.__width!==Tt||E.__height!==xt)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,Tt,xt,0,s.RGBA,s.UNSIGNED_BYTE,null),E.__width=Tt,E.__height=xt),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,Q,{width:Tt,height:xt}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(et.length>0){if(at&&mt){let it=Lt(et[0]);e.texStorage2D(s.TEXTURE_2D,Dt,I,it.width,it.height)}for(let it=0,Bt=et.length;it<Bt;it++)j=et[it],at?gt&&e.texSubImage2D(s.TEXTURE_2D,it,0,0,ot,bt,j):e.texImage2D(s.TEXTURE_2D,it,I,ot,bt,j);_.generateMipmaps=!1}else if(at){if(mt){let it=Lt(Q);e.texStorage2D(s.TEXTURE_2D,Dt,I,it.width,it.height)}gt&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,ot,bt,Q)}else e.texImage2D(s.TEXTURE_2D,0,I,ot,bt,Q);R(_)&&_.mipmapsAutoUpdate===!0&&A(tt),ht.__version=rt.version,_.onUpdate&&_.onUpdate(_)}E.__version=_.version}function De(E,_,V){if(_.image.length!==6)return;let tt=ee(E,_),$=_.source;e.bindTexture(s.TEXTURE_CUBE_MAP,E.__webglTexture,s.TEXTURE0+V);let rt=i.get($);if($.version!==rt.__version||tt===!0){e.activeTexture(s.TEXTURE0+V);let ht=Yt.getPrimaries(Yt.workingColorSpace),J=_.colorSpace===Gi?null:Yt.getPrimaries(_.colorSpace),Q=_.colorSpace===Gi||ht===J?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,_.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,_.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,_.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,Q);let ot=_.isCompressedTexture||_.image[0].isCompressedTexture,bt=_.image[0]&&_.image[0].isDataTexture,I=[];for(let xt=0;xt<6;xt++)!ot&&!bt?I[xt]=S(_.image[xt],!0,n.maxCubemapSize):I[xt]=bt?_.image[xt].image:_.image[xt],I[xt]=Ct(_,I[xt]);let j=I[0],et=r.convert(_.format,_.colorSpace),at=r.convert(_.type),mt=y(_.internalFormat,et,at,_.normalized,_.colorSpace),gt=_.isVideoTexture!==!0,Dt=rt.__version===void 0||tt===!0,it=$.dataReady,Bt=M(_,j);Zt(s.TEXTURE_CUBE_MAP,_);let Tt;if(_.isDepthTexture){if(mt=x(_.format===Ri,_.type),Dt)if(gt)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,mt,j.width,j.height);else for(let xt=0;xt<6;xt++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,mt,j.width,j.height,0,et,at,null)}else if(ot){gt&&Dt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,Bt,mt,j.width,j.height);for(let xt=0;xt<6;xt++){Tt=I[xt].mipmaps;for(let Vt=0;Vt<Tt.length;Vt++){let _e=Tt[Vt];_.format!==oi?et!==null?gt?it&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt,0,0,_e.width,_e.height,et,_e.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt,mt,_e.width,_e.height,0,_e.data):Ft("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):gt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt,0,0,_e.width,_e.height,et,at,_e.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt,mt,_e.width,_e.height,0,et,at,_e.data)}}}else{if(Tt=_.mipmaps,gt&&Dt){Tt.length>0&&Bt++;let xt=Lt(I[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,Bt,mt,xt.width,xt.height)}for(let xt=0;xt<6;xt++)if(bt){gt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,0,0,I[xt].width,I[xt].height,et,at,I[xt].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,mt,I[xt].width,I[xt].height,0,et,at,I[xt].data);for(let Vt=0;Vt<Tt.length;Vt++){let ui=Tt[Vt].image[xt].image;gt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt+1,0,0,ui.width,ui.height,et,at,ui.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt+1,mt,ui.width,ui.height,0,et,at,ui.data)}}else{gt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,0,0,et,at,I[xt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,0,mt,et,at,I[xt]);for(let Vt=0;Vt<Tt.length;Vt++){let _e=Tt[Vt];gt?it&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt+1,0,0,et,at,_e.image[xt]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+xt,Vt+1,mt,et,at,_e.image[xt])}}}R(_)&&_.mipmapsAutoUpdate===!0&&A(s.TEXTURE_CUBE_MAP),rt.__version=$.version,_.onUpdate&&_.onUpdate(_)}E.__version=_.version}function ie(E,_,V,tt,$,rt){let ht=r.convert(V.format,V.colorSpace),J=r.convert(V.type),Q=y(V.internalFormat,ht,J,V.normalized,V.colorSpace),ot=i.get(_),bt=i.get(V);if(bt.__renderTarget=_,!ot.__hasExternalTextures){let I=Math.max(1,_.width>>rt),j=Math.max(1,_.height>>rt);$===s.TEXTURE_3D||$===s.TEXTURE_2D_ARRAY?e.texImage3D($,rt,Q,I,j,_.depth,0,ht,J,null):e.texImage2D($,rt,Q,I,j,0,ht,J,null)}e.bindFramebuffer(s.FRAMEBUFFER,E),ct(_)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,tt,$,bt.__webglTexture,0,se(_)):($===s.TEXTURE_2D||$>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,tt,$,bt.__webglTexture,rt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ge(E,_,V){if(s.bindRenderbuffer(s.RENDERBUFFER,E),_.depthBuffer){let tt=_.depthTexture,$=tt&&tt.isDepthTexture?tt.type:null,rt=x(_.stencilBuffer,$),ht=_.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ct(_)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,se(_),rt,_.width,_.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,se(_),rt,_.width,_.height):s.renderbufferStorage(s.RENDERBUFFER,rt,_.width,_.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,ht,s.RENDERBUFFER,E)}else{let tt=_.textures;for(let $=0;$<tt.length;$++){let rt=tt[$],ht=r.convert(rt.format,rt.colorSpace),J=r.convert(rt.type),Q=y(rt.internalFormat,ht,J,rt.normalized,rt.colorSpace);ct(_)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,se(_),Q,_.width,_.height):V?s.renderbufferStorageMultisample(s.RENDERBUFFER,se(_),Q,_.width,_.height):s.renderbufferStorage(s.RENDERBUFFER,Q,_.width,_.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function ye(E,_,V){let tt=_.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,E),!(_.depthTexture&&_.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let $=i.get(_.depthTexture);$.__renderTarget=_;let rt=tt?_.depthTexture.image[0]:_.depthTexture.image;(!$.__webglTexture||rt.width!==_.width||rt.height!==_.height)&&(rt.width=_.width,rt.height=_.height,_.depthTexture.needsUpdate=!0),tt?lt(_.depthTexture,0):st(_.depthTexture,0);let ht=$.__webglTexture,J=se(_),Q=tt?s.TEXTURE_CUBE_MAP_POSITIVE_X+V:s.TEXTURE_2D,ot=_.depthTexture.format===Ri?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(_.depthTexture.format===Ti)ct(_)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,Q,ht,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,ot,Q,ht,0);else if(_.depthTexture.format===Ri)ct(_)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,ot,Q,ht,0,J):s.framebufferTexture2D(s.FRAMEBUFFER,ot,Q,ht,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Pe(E){let _=i.get(E),V=E.isWebGLCubeRenderTarget===!0;if(_.__boundDepthTexture!==E.depthTexture){let tt=E.depthTexture;if(_.__depthDisposeCallback&&_.__depthDisposeCallback(),tt){let $=()=>{delete _.__boundDepthTexture,delete _.__depthDisposeCallback,tt.removeEventListener("dispose",$)};tt.addEventListener("dispose",$),_.__depthDisposeCallback=$}_.__boundDepthTexture=tt}if(E.depthTexture&&!_.__autoAllocateDepthBuffer)if(V)for(let tt=0;tt<6;tt++)ye(_.__webglFramebuffer[tt],E,tt);else E.texture.mipmaps.length>0?ye(_.__webglFramebuffer[0],E,0):ye(_.__webglFramebuffer,E,0);else if(V){_.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer[tt]),_.__webglDepthbuffer[tt]===void 0)_.__webglDepthbuffer[tt]=s.createRenderbuffer(),Ge(_.__webglDepthbuffer[tt],E,!1);else{let $=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=_.__webglDepthbuffer[tt];s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,rt)}}else if(E.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,_.__webglFramebuffer),_.__webglDepthbuffer===void 0)_.__webglDepthbuffer=s.createRenderbuffer(),Ge(_.__webglDepthbuffer,E,!1);else{let $=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,rt=_.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,rt),s.framebufferRenderbuffer(s.FRAMEBUFFER,$,s.RENDERBUFFER,rt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function Ne(E,_,V){let tt=i.get(E);_!==void 0&&ie(tt.__webglFramebuffer,E,E.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),V!==void 0&&Pe(E)}function Fe(E){let _=E.texture,V=i.get(E),tt=i.get(_);E.addEventListener("dispose",O),C(E);let $=E.textures,rt=E.isWebGLCubeRenderTarget===!0,ht=$.length>1;if(ht||(tt.__webglTexture===void 0&&(tt.__webglTexture=s.createTexture()),tt.__version=_.version,o.memory.textures++),rt){V.__webglFramebuffer=[];for(let J=0;J<6;J++)if(_.mipmaps.length>0){V.__webglFramebuffer[J]=[];for(let Q=0;Q<_.mipmaps.length;Q++)V.__webglFramebuffer[J][Q]=s.createFramebuffer()}else V.__webglFramebuffer[J]=s.createFramebuffer()}else{if(_.mipmaps.length>0){V.__webglFramebuffer=[];for(let J=0;J<_.mipmaps.length;J++)V.__webglFramebuffer[J]=s.createFramebuffer()}else V.__webglFramebuffer=s.createFramebuffer();if(ht)for(let J=0,Q=$.length;J<Q;J++){let ot=i.get($[J]);ot.__webglTexture===void 0&&(ot.__webglTexture=s.createTexture(),o.memory.textures++)}if(E.samples>0&&ct(E)===!1){V.__webglMultisampledFramebuffer=s.createFramebuffer(),V.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,V.__webglMultisampledFramebuffer);for(let J=0;J<$.length;J++){let Q=$[J];V.__webglColorRenderbuffer[J]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,V.__webglColorRenderbuffer[J]);let ot=r.convert(Q.format,Q.colorSpace),bt=r.convert(Q.type),I=y(Q.internalFormat,ot,bt,Q.normalized,Q.colorSpace,E.isXRRenderTarget===!0),j=se(E);s.renderbufferStorageMultisample(s.RENDERBUFFER,j,I,E.width,E.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+J,s.RENDERBUFFER,V.__webglColorRenderbuffer[J])}s.bindRenderbuffer(s.RENDERBUFFER,null),E.depthBuffer&&(V.__webglDepthRenderbuffer=s.createRenderbuffer(),Ge(V.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(rt){e.bindTexture(s.TEXTURE_CUBE_MAP,tt.__webglTexture),Zt(s.TEXTURE_CUBE_MAP,_);for(let J=0;J<6;J++)if(_.mipmaps.length>0)for(let Q=0;Q<_.mipmaps.length;Q++)ie(V.__webglFramebuffer[J][Q],E,_,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,Q);else ie(V.__webglFramebuffer[J],E,_,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+J,0);R(_)?A(s.TEXTURE_CUBE_MAP):_.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,_.mipmaps.length-1),e.unbindTexture()}else if(ht){for(let J=0,Q=$.length;J<Q;J++){let ot=$[J],bt=i.get(ot),I=s.TEXTURE_2D;(E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(I=E.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(I,bt.__webglTexture),Zt(I,ot),ie(V.__webglFramebuffer,E,ot,s.COLOR_ATTACHMENT0+J,I,0),R(ot)&&A(I)}e.unbindTexture()}else{let J=s.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(J=E.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(J,tt.__webglTexture),Zt(J,_),_.mipmaps.length>0)for(let Q=0;Q<_.mipmaps.length;Q++)ie(V.__webglFramebuffer[Q],E,_,s.COLOR_ATTACHMENT0,J,Q);else ie(V.__webglFramebuffer,E,_,s.COLOR_ATTACHMENT0,J,0);R(_)?A(J):_.mipmaps.length>0&&s.texParameteri(J,s.TEXTURE_MAX_LEVEL,_.mipmaps.length-1),e.unbindTexture()}E.depthBuffer&&Pe(E)}function F(E){let _=E.textures;for(let V=0,tt=_.length;V<tt;V++){let $=_[V];if(R($)&&$.mipmapsAutoUpdate===!0){let rt=w(E),ht=i.get($).__webglTexture;e.bindTexture(rt,ht),A(rt),e.unbindTexture()}}}let Ue=[];function ne(E){if(E.samples>0){if(ct(E)===!1){let _=E.textures,V=E.width,tt=E.height,$=s.COLOR_BUFFER_BIT,rt=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,ht=i.get(E),J=_.length>1;if(J)for(let ot=0;ot<_.length;ot++)e.bindFramebuffer(s.FRAMEBUFFER,ht.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,ht.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,ht.__webglMultisampledFramebuffer),E.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ht.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ht.__webglFramebuffer);for(let ot=0;ot<_.length;ot++){if(E.resolveDepthBuffer&&(E.depthBuffer&&($|=s.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&($|=s.STENCIL_BUFFER_BIT)),J){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,ht.__webglColorRenderbuffer[ot]);let bt=i.get(_[ot]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,bt,0)}s.blitFramebuffer(0,0,V,tt,0,0,V,tt,$,s.NEAREST),l===!0&&(Ue.length=0,Ue.push(s.COLOR_ATTACHMENT0+ot),E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&Ue.push(rt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ue))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),J)for(let ot=0;ot<_.length;ot++){e.bindFramebuffer(s.FRAMEBUFFER,ht.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.RENDERBUFFER,ht.__webglColorRenderbuffer[ot]);let bt=i.get(_[ot]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,ht.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+ot,s.TEXTURE_2D,bt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,ht.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.storeMultisampledDepthBuffer===!1&&l){let _=E.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[_])}}}function se(E){return Math.min(n.maxSamples,E.samples)}function ct(E){let _=i.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&_.__useRenderToTexture!==!1}function ce(E){let _=o.render.frame;h.get(E)!==_&&(h.set(E,_),E.update())}function Ct(E,_){let V=E.colorSpace,tt=E.format,$=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||V!==Mn&&V!==Gi&&(Yt.getTransfer(V)===jt?(tt!==oi||$!==ri)&&Ft("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Nt("WebGLTextures: Unsupported texture color space:",V)),_}function Lt(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(c.width=E.naturalWidth||E.width,c.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(c.width=E.displayWidth,c.height=E.displayHeight):(c.width=E.width,c.height=E.height),c}this.allocateTextureUnit=At,this.resetTextureUnits=K,this.getTextureUnits=nt,this.setTextureUnits=ut,this.setTexture2D=st,this.setTexture2DArray=dt,this.setTexture3D=_t,this.setTextureCube=lt,this.rebindTextures=Ne,this.setupRenderTarget=Fe,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=ne,this.setupDepthRenderbuffer=Pe,this.setupFrameBufferTexture=ie,this.useMultisampledRTT=ct,this.dispose=B}function U0(s,t){function e(i,n=Gi){let r,o=Yt.getTransfer(n);if(i===ri)return s.UNSIGNED_BYTE;if(i===Eo)return s.UNSIGNED_SHORT_4_4_4_4;if(i===To)return s.UNSIGNED_SHORT_5_5_5_1;if(i===Sl)return s.UNSIGNED_INT_5_9_9_9_REV;if(i===wl)return s.UNSIGNED_INT_10F_11F_11F_REV;if(i===bl)return s.BYTE;if(i===Ml)return s.SHORT;if(i===fs)return s.UNSIGNED_SHORT;if(i===Ao)return s.INT;if(i===_i)return s.UNSIGNED_INT;if(i===Je)return s.FLOAT;if(i===Me)return s.HALF_FLOAT;if(i===Al)return s.ALPHA;if(i===El)return s.RGB;if(i===oi)return s.RGBA;if(i===Ti)return s.DEPTH_COMPONENT;if(i===Ri)return s.DEPTH_STENCIL;if(i===Tl)return s.RED;if(i===Ro)return s.RED_INTEGER;if(i===hn)return s.RG;if(i===Co)return s.RG_INTEGER;if(i===Po)return s.RGBA_INTEGER;if(i===Qs||i===js||i===$s||i===tr)if(o===jt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(i===Qs)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===js)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===$s)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===tr)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(i===Qs)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===js)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===$s)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===tr)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===Io||i===Lo||i===Do||i===No)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(i===Io)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===Lo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===Do)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===No)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===Fo||i===Uo||i===Oo||i===Bo||i===zo||i===er||i===ko)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(i===Fo||i===Uo)return o===jt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(i===Oo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(i===Bo)return r.COMPRESSED_R11_EAC;if(i===zo)return r.COMPRESSED_SIGNED_R11_EAC;if(i===er)return r.COMPRESSED_RG11_EAC;if(i===ko)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===Vo||i===Ho||i===Go||i===Wo||i===qo||i===Xo||i===Yo||i===Zo||i===Ko||i===Jo||i===Qo||i===jo||i===$o||i===ta)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(i===Vo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===Ho)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===Go)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===Wo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===qo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===Xo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===Yo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===Zo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===Ko)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Jo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Qo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===jo)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===$o)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===ta)return o===jt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===ea||i===ia||i===na)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(i===ea)return o===jt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===ia)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===na)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===sa||i===ra||i===ir||i===oa)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(i===sa)return r.COMPRESSED_RED_RGTC1_EXT;if(i===ra)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ir)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===oa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Cn?s.UNSIGNED_INT_24_8:s[i]!==void 0?s[i]:null}return{convert:e}}var O0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,B0=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Kl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Vs(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new pe({vertexShader:O0,fragmentShader:B0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Ve(new tn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Jl=class extends vi{constructor(t,e){super();let i=this,n=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,p=null,d=null,u=null,m=null,v=typeof XRWebGLBinding<"u",f=new Kl,g={},S=e.getContextAttributes(),R=null,A=null,w=[],y=[],x=new wt,M=null,C=null,T=new qe;T.viewport=new oe;let N=new qe;N.viewport=new oe;let O=[T,N],L=new bo,P=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let st=w[Z];return st===void 0&&(st=new es,w[Z]=st),st.getTargetRaySpace()},this.getControllerGrip=function(Z){let st=w[Z];return st===void 0&&(st=new es,w[Z]=st),st.getGripSpace()},this.getHand=function(Z){let st=w[Z];return st===void 0&&(st=new es,w[Z]=st),st.getHandSpace()};function X(Z){let st=y.indexOf(Z.inputSource);if(st===-1)return;let dt=w[st];dt!==void 0&&(dt.update(Z.inputSource,Z.frame,c||o),dt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function z(){n.removeEventListener("select",X),n.removeEventListener("selectstart",X),n.removeEventListener("selectend",X),n.removeEventListener("squeeze",X),n.removeEventListener("squeezestart",X),n.removeEventListener("squeezeend",X),n.removeEventListener("end",z),n.removeEventListener("inputsourceschange",G);for(let Z=0;Z<w.length;Z++){let st=y[Z];st!==null&&(y[Z]=null,w[Z].disconnect(st))}P=null,B=null,f.reset();for(let Z in g)delete g[Z];if(t.setRenderTarget(R),u=null,d=null,p=null,n=null,A=null,At.stop(),i.isPresenting=!1,t.setPixelRatio(M),t.setSize(x.width,x.height,!1),C!==null){let Z=C.camera;Z.fov=C.fov,Z.zoom=C.zoom,Z.updateProjectionMatrix(),C=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,i.isPresenting===!0&&Ft("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){a=Z,i.isPresenting===!0&&Ft("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Z){c=Z},this.getBaseLayer=function(){return d!==null?d:u},this.getBinding=function(){return p===null&&v&&(p=new XRWebGLBinding(n,e)),p},this.getFrame=function(){return m},this.getSession=function(){return n},this.setSession=async function(Z){if(n=Z,n!==null){if(R=t.getRenderTarget(),n.addEventListener("select",X),n.addEventListener("selectstart",X),n.addEventListener("selectend",X),n.addEventListener("squeeze",X),n.addEventListener("squeezestart",X),n.addEventListener("squeezeend",X),n.addEventListener("end",z),n.addEventListener("inputsourceschange",G),S.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let dt=null,_t=null,lt=null;S.depth&&(lt=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,dt=S.stencil?Ri:Ti,_t=S.stencil?Cn:_i);let Rt={colorFormat:e.RGBA8,depthFormat:lt,scaleFactor:r};p=this.getBinding(),d=p.createProjectionLayer(Rt),n.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),A=new xe(d.textureWidth,d.textureHeight,{format:oi,type:ri,depthTexture:new ki(d.textureWidth,d.textureHeight,_t,void 0,void 0,void 0,void 0,void 0,void 0,dt),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let dt={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(n,e,dt),n.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),A=new xe(u.framebufferWidth,u.framebufferHeight,{format:oi,type:ri,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}A.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await n.requestReferenceSpace(a),At.setContext(n),At.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return f.getDepthTexture()};function G(Z){for(let st=0;st<Z.removed.length;st++){let dt=Z.removed[st],_t=y.indexOf(dt);_t>=0&&(y[_t]=null,w[_t].disconnect(dt))}for(let st=0;st<Z.added.length;st++){let dt=Z.added[st],_t=y.indexOf(dt);if(_t===-1){for(let Rt=0;Rt<w.length;Rt++)if(Rt>=y.length){y.push(dt),_t=Rt;break}else if(y[Rt]===null){y[Rt]=dt,_t=Rt;break}if(_t===-1)break}let lt=w[_t];lt&&lt.connect(dt)}}function k(Z,st){st===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(st.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(n===null)return;let st=Z.near,dt=Z.far;f.texture!==null&&(f.depthNear>0&&(st=f.depthNear),f.depthFar>0&&(dt=f.depthFar)),L.near=N.near=T.near=st,L.far=N.far=T.far=dt,(P!==L.near||B!==L.far)&&(n.updateRenderState({depthNear:L.near,depthFar:L.far}),P=L.near,B=L.far),L.layers.mask=Z.layers.mask|6,T.layers.mask=L.layers.mask&-5,N.layers.mask=L.layers.mask&-3;let _t=Z.parent,lt=L.cameras;k(L,_t);for(let Rt=0;Rt<lt.length;Rt++)k(lt[Rt],_t);L.projectionMatrix.copy(T.projectionMatrix),L.projectionMatrixInverse.copy(T.projectionMatrixInverse),C===null&&Z.isPerspectiveCamera&&(C={camera:Z,fov:Z.fov,zoom:Z.zoom}),K(Z,L,_t)};function K(Z,st,dt){dt===null?Z.matrix.copy(st.matrixWorld):(Z.matrix.copy(dt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(st.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(st.projectionMatrix),Z.projectionMatrixInverse.copy(st.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=$n*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&u===null))return l},this.setFoveation=function(Z){l=Z,d!==null&&(d.fixedFoveation=Z),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=Z)},this.hasDepthSensing=function(){return f.texture!==null},this.getDepthSensingMesh=function(){return f.getMesh(L)},this.getCameraTexture=function(Z){return g[Z]};let nt=null;function ut(Z,st){if(h=st.getViewerPose(c||o),m=st,h!==null){let dt=h.views;u!==null&&(t.setRenderTargetFramebuffer(A,u.framebuffer),t.setRenderTarget(A));let _t=!1;dt.length!==L.cameras.length&&(L.cameras.length=0,_t=!0);for(let It=0;It<dt.length;It++){let Zt=dt[It],ee=null;if(u!==null)ee=u.getViewport(Zt);else{let ve=p.getViewSubImage(d,Zt);ee=ve.viewport,It===0&&(t.setRenderTargetTextures(A,ve.colorTexture,ve.depthStencilTexture),t.setRenderTarget(A))}let kt=O[It];kt===void 0&&(kt=new qe,kt.layers.enable(It),kt.viewport=new oe,O[It]=kt),kt.matrix.fromArray(Zt.transform.matrix),kt.matrix.decompose(kt.position,kt.quaternion,kt.scale),kt.projectionMatrix.fromArray(Zt.projectionMatrix),kt.projectionMatrixInverse.copy(kt.projectionMatrix).invert(),kt.viewport.set(ee.x,ee.y,ee.width,ee.height),It===0&&(L.matrix.copy(kt.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),_t===!0&&L.cameras.push(kt)}let lt=n.enabledFeatures;if(lt&&lt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&v){p=i.getBinding();let It=p.getDepthInformation(dt[0]);It&&It.isValid&&It.texture&&f.init(It,n.renderState)}if(lt&&lt.includes("camera-access")&&v){t.state.unbindTexture(),p=i.getBinding();for(let It=0;It<dt.length;It++){let Zt=dt[It].camera;if(Zt){let ee=g[Zt];ee||(ee=new Vs,g[Zt]=ee);let kt=p.getCameraImage(Zt);ee.sourceTexture=kt}}}}for(let dt=0;dt<w.length;dt++){let _t=y[dt],lt=w[dt];_t!==null&&lt!==void 0&&lt.update(_t,st,c||o)}nt&&nt(Z,st),st.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:st}),m=null}let At=new iu;At.setAnimationLoop(ut),this.setAnimationLoop=function(Z){nt=Z},this.dispose=function(){}}},z0=new de,du=new Ot;du.set(-1,0,0,0,1,0,0,0,1);function k0(s,t){function e(f,g){f.matrixAutoUpdate===!0&&f.updateMatrix(),g.value.copy(f.matrix)}function i(f,g){g.color.getRGB(f.fogColor.value,Ul(s)),g.isFog?(f.fogNear.value=g.near,f.fogFar.value=g.far):g.isFogExp2&&(f.fogDensity.value=g.density)}function n(f,g,S,R,A){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(f,g):g.isMeshLambertMaterial?(r(f,g),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(f,g),p(f,g)):g.isMeshPhongMaterial?(r(f,g),h(f,g),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(f,g),d(f,g),g.isMeshPhysicalMaterial&&u(f,g,A)):g.isMeshMatcapMaterial?(r(f,g),m(f,g)):g.isMeshDepthMaterial?r(f,g):g.isMeshDistanceMaterial?(r(f,g),v(f,g)):g.isMeshNormalMaterial?r(f,g):g.isLineBasicMaterial?(o(f,g),g.isLineDashedMaterial&&a(f,g)):g.isPointsMaterial?l(f,g,S,R):g.isSpriteMaterial?c(f,g):g.isShadowMaterial?(f.color.value.copy(g.color),f.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(f,g){f.opacity.value=g.opacity,g.color&&f.diffuse.value.copy(g.color),g.emissive&&f.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(f.map.value=g.map,e(g.map,f.mapTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,e(g.alphaMap,f.alphaMapTransform)),g.bumpMap&&(f.bumpMap.value=g.bumpMap,e(g.bumpMap,f.bumpMapTransform),f.bumpScale.value=g.bumpScale,g.side===Ie&&(f.bumpScale.value*=-1)),g.normalMap&&(f.normalMap.value=g.normalMap,e(g.normalMap,f.normalMapTransform),f.normalScale.value.copy(g.normalScale),g.side===Ie&&f.normalScale.value.negate()),g.displacementMap&&(f.displacementMap.value=g.displacementMap,e(g.displacementMap,f.displacementMapTransform),f.displacementScale.value=g.displacementScale,f.displacementBias.value=g.displacementBias),g.emissiveMap&&(f.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,f.emissiveMapTransform)),g.specularMap&&(f.specularMap.value=g.specularMap,e(g.specularMap,f.specularMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest);let S=t.get(g),R=S.envMap,A=S.envMapRotation;R&&(f.envMap.value=R,f.envMapRotation.value.setFromMatrix4(z0.makeRotationFromEuler(A)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&f.envMapRotation.value.premultiply(du),f.reflectivity.value=g.reflectivity,f.ior.value=g.ior,f.refractionRatio.value=g.refractionRatio),g.lightMap&&(f.lightMap.value=g.lightMap,f.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,f.lightMapTransform)),g.aoMap&&(f.aoMap.value=g.aoMap,f.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,f.aoMapTransform))}function o(f,g){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,g.map&&(f.map.value=g.map,e(g.map,f.mapTransform))}function a(f,g){f.dashSize.value=g.dashSize,f.totalSize.value=g.dashSize+g.gapSize,f.scale.value=g.scale}function l(f,g,S,R){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,f.size.value=g.size*S,f.scale.value=R*.5,g.map&&(f.map.value=g.map,e(g.map,f.uvTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,e(g.alphaMap,f.alphaMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest)}function c(f,g){f.diffuse.value.copy(g.color),f.opacity.value=g.opacity,f.rotation.value=g.rotation,g.map&&(f.map.value=g.map,e(g.map,f.mapTransform)),g.alphaMap&&(f.alphaMap.value=g.alphaMap,e(g.alphaMap,f.alphaMapTransform)),g.alphaTest>0&&(f.alphaTest.value=g.alphaTest)}function h(f,g){f.specular.value.copy(g.specular),f.shininess.value=Math.max(g.shininess,1e-4)}function p(f,g){g.gradientMap&&(f.gradientMap.value=g.gradientMap)}function d(f,g){f.metalness.value=g.metalness,g.metalnessMap&&(f.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,f.metalnessMapTransform)),f.roughness.value=g.roughness,g.roughnessMap&&(f.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,f.roughnessMapTransform)),g.envMap&&(f.envMapIntensity.value=g.envMapIntensity)}function u(f,g,S){f.ior.value=g.ior,g.diffuseRoughness>0&&(f.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(f.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,f.diffuseRoughnessMapTransform))),g.sheen>0&&(f.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),f.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(f.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,f.sheenColorMapTransform)),g.sheenRoughnessMap&&(f.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,f.sheenRoughnessMapTransform))),g.clearcoat>0&&(f.clearcoat.value=g.clearcoat,f.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(f.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,f.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(f.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,f.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(f.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,f.clearcoatNormalMapTransform),f.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Ie&&f.clearcoatNormalScale.value.negate())),g.dispersion>0&&(f.dispersion.value=g.dispersion),g.retroreflectivity>0&&(f.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(f.iridescence.value=g.iridescence,f.iridescenceIOR.value=g.iridescenceIOR,f.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,f.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(f.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,f.iridescenceMapTransform)),g.iridescenceThicknessMap&&(f.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,f.iridescenceThicknessMapTransform))),g.transmission>0&&(f.transmission.value=g.transmission,f.transmissionSamplerMap.value=S.texture,f.transmissionSamplerSize.value.set(S.width,S.height),g.transmissionMap&&(f.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,f.transmissionMapTransform)),f.thickness.value=g.thickness,g.thicknessMap&&(f.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,f.thicknessMapTransform)),f.attenuationDistance.value=g.attenuationDistance,f.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(f.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(f.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,f.anisotropyMapTransform))),f.specularIntensity.value=g.specularIntensity,f.specularColor.value.copy(g.specularColor),g.specularColorMap&&(f.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,f.specularColorMapTransform)),g.specularIntensityMap&&(f.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,f.specularIntensityMapTransform))}function m(f,g){g.matcap&&(f.matcap.value=g.matcap)}function v(f,g){let S=t.get(g).light;f.referencePosition.value.setFromMatrixPosition(S.matrixWorld),f.nearDistance.value=S.shadow.camera.near,f.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function V0(s,t,e,i){let n={},r={};function o(S,R){let A=R.program;i.uniformBlockBinding(S,A,n[S.id])}function a(S,R){let A=n[S.id];A===void 0&&(m(S),A=l(S),n[S.id]=A,S.addEventListener("dispose",f));let w=R.program;i.updateUBOMapping(S,w);let y=t.render.frame;r[S.id]!==y&&(c(S),r[S.id]=y)}function l(S){let R=s.createBuffer(),A=S.__size,w=S.usage;return s.bindBuffer(s.UNIFORM_BUFFER,R),s.bufferData(s.UNIFORM_BUFFER,A,w),s.bindBuffer(s.UNIFORM_BUFFER,null),R}function c(S){let R=n[S.id],A=S.uniforms,w=S.__cache;s.bindBuffer(s.UNIFORM_BUFFER,R);for(let y=0,x=A.length;y<x;y++){let M=A[y];if(Array.isArray(M))for(let C=0,T=M.length;C<T;C++)h(M[C],y,C,w);else h(M,y,0,w)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(S,R,A,w){if(d(S,R,A,w)===!0){let y=S.__offset,x=S.value;if(Array.isArray(x)){let M=0;for(let C=0;C<x.length;C++){let T=x[C],N=v(T,!0);p(T,S.__data,M),M+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else p(x,S.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,y,S.__data)}}function p(S,R,A){typeof S=="number"||typeof S=="boolean"?R[A]=S:S.isMatrix3?(R[A]=S.elements[0],R[A+1]=S.elements[1],R[A+2]=S.elements[2],R[A+3]=0,R[A+4]=S.elements[3],R[A+5]=S.elements[4],R[A+6]=S.elements[5],R[A+7]=0,R[A+8]=S.elements[6],R[A+9]=S.elements[7],R[A+10]=S.elements[8],R[A+11]=0):ArrayBuffer.isView(S)?R.set(S.subarray(0,R.length-A),A):S.toArray(R,A)}function d(S,R,A,w){let y=S.value,x=R+"_"+A;if(Array.isArray(y)){w[x]===void 0&&(w[x]=[]);let M=w[x],C=!1;for(let T=0;T<y.length;T++)u(y[T],M,T)===!0&&(C=!0);return C}return u(y,w,x)}function u(S,R,A){if(R[A]===void 0)return typeof S=="number"||typeof S=="boolean"?R[A]=S:ArrayBuffer.isView(S)?R[A]=S.slice():R[A]=S.clone(),!0;{let w=R[A];if(typeof S=="number"||typeof S=="boolean"){if(w!==S)return R[A]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(w.equals(S)===!1)return w.copy(S),!0}}return!1}function m(S){let R=S.uniforms,A=0,w=16;for(let x=0,M=R.length;x<M;x++){let C=Array.isArray(R[x])?R[x]:[R[x]];for(let T=0,N=C.length;T<N;T++){let O=C[T],L=Array.isArray(O.value)?O.value:[O.value],P=Array.isArray(R[x])||Array.isArray(O.value),B=A;for(let z=0,G=L.length;z<G;z++){let k=L[z],K=v(k,P),nt=A%w,ut=nt%K.boundary,At=nt+ut;A+=ut,At!==0&&w-At<K.storage&&(A+=w-At),z===0&&(B=A),A+=K.storage}let X=O.type==="int"?Int32Array:O.type==="uint"?Uint32Array:Float32Array;O.__data=new X((A-B)/Float32Array.BYTES_PER_ELEMENT),O.__offset=B}}let y=A%w;return y>0&&(A+=w-y),S.__size=A,S.__cache={},this}function v(S,R){let A={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(A.boundary=4,A.storage=4):S.isVector2?(A.boundary=8,A.storage=8):S.isVector3||S.isColor?(A.boundary=16,A.storage=12):S.isVector4?(A.boundary=16,A.storage=16):S.isMatrix3?(A.boundary=16,A.storage=48):S.isMatrix4?(A.boundary=16,A.storage=64):S.isTexture?Ft("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(A.boundary=16,A.storage=S.byteLength):Ft("WebGLRenderer: Unsupported uniform value type.",S),R===!0&&(A.boundary=16,A.storage=Math.ceil(A.storage/16)*16),A}function f(S){let R=S.target;R.removeEventListener("dispose",f),s.deleteBuffer(n[R.id]),delete n[R.id],delete r[R.id]}function g(){for(let S in n)s.deleteBuffer(n[S]);n={},r={}}return{bind:o,update:a,dispose:g}}var H0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Ci=null;function G0(){return Ci===null&&(Ci=new ns(H0,16,16,hn,Me),Ci.name="DFG_LUT",Ci.minFilter=Xe,Ci.magFilter=Xe,Ci.wrapS=Ai,Ci.wrapT=Ai,Ci.generateMipmaps=!1,Ci.needsUpdate=!0),Ci}var fa=class{constructor(t={}){let{canvas:e=Eh(),context:i=null,depth:n=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:d=!1,outputBufferType:u=ri}=t;this.isWebGLRenderer=!0;let m;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=i.getContextAttributes().alpha}else m=o;let v=u,f=new Set([Po,Co,Ro]),g=new Set([ri,_i,fs,Cn,Eo,To]),S=new Uint32Array(4),R=new Int32Array(4),A={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,y=null,x=[],M=[],C=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=hi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let T=this,N=!1,O=null,L=null,P=null,B=null;this._outputColorSpace=ei;let X=0,z=0,G=null,k=-1,K=null,nt=new oe,ut=new oe,At=null,Z=new zt(0),st=0,dt=e.width,_t=e.height,lt=1,Rt=null,$t=null,It=new oe(0,0,dt,_t),Zt=new oe(0,0,dt,_t),ee=!1,kt=new An,ve=new ro,ae=!1,De=!1,ie=new de,Ge=new U,ye=new oe,Pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ne=!1;function Fe(){return G===null?lt:1}let F=i;function Ue(b,D){return e.getContext(b,D)}let ne,se,ct,ce,Ct,Lt,E,_,V,tt,$,rt,ht,J,Q,ot,bt,I,j,et,at,mt,gt;try{let b={alpha:!0,depth:n,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",Bt,!1),e.addEventListener("webglcontextrestored",Tt,!1),e.addEventListener("webglcontextcreationerror",xt,!1),F===null){let D="webgl2";if(F=Ue(D,b),F===null)throw Ue(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Dt()}catch(b){throw e.removeEventListener("webglcontextlost",Bt,!1),e.removeEventListener("webglcontextrestored",Tt,!1),e.removeEventListener("webglcontextcreationerror",xt,!1),Nt("WebGLRenderer: "+b.message),b}function Dt(){ne=new tg(F),ne.init(),at=new U0(F,ne),se=new Gm(F,ne,t,at),ct=new N0(F,ne),se.reversedDepthBuffer&&d&&ct.buffers.depth.setReversed(!0),L=F.createFramebuffer(),P=F.createFramebuffer(),B=F.createFramebuffer(),ce=new ng(F),Ct=new _0,Lt=new F0(F,ne,ct,Ct,se,at,ce),E=new $m(T),_=new ef(F),mt=new Vm(F,_),V=new eg(F,_,ce,mt),tt=new rg(F,V,_,mt,ce),I=new sg(F,se,Lt),Q=new Wm(Ct),$=new y0(T,E,ne,se,mt,Q),rt=new k0(T,Ct),ht=new M0,J=new R0(ne),bt=new km(T,E,ct,tt,m,l),ot=new D0(T,tt,se),gt=new V0(F,ce,se,ct),j=new Hm(F,ne,ce),et=new ig(F,ne,ce),ce.programs=$.programs,T.capabilities=se,T.extensions=ne,T.properties=Ct,T.renderLists=ht,T.shadowMap=ot,T.state=ct,T.info=ce}v!==ri&&(C=new ag(v,e.width,e.height,a,n,r));let it=new Jl(T,F);this.xr=it,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let b=ne.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=ne.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return lt},this.setPixelRatio=function(b){b===void 0||b===lt||(lt=b,this.setSize(dt,_t,!1))},this.getSize=function(b){return b.set(dt,_t)},this.setSize=function(b,D,Y=!0){if(it.isPresenting){Ft("WebGLRenderer: Can't change size while VR device is presenting.");return}dt=b,_t=D,e.width=Math.floor(b*lt),e.height=Math.floor(D*lt),Y===!0&&(e.style.width=b+"px",e.style.height=D+"px"),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,b,D)},this.getDrawingBufferSize=function(b){return b.set(dt*lt,_t*lt).floor()},this.setDrawingBufferSize=function(b,D,Y){dt=b,_t=D,lt=Y,e.width=Math.floor(b*Y),e.height=Math.floor(D*Y),C!==null&&C.setSize(e.width,e.height),this.setViewport(0,0,b,D)},this.setEffects=function(b){if(v===ri){Nt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(b){for(let D=0;D<b.length;D++)if(b[D].isOutputPass===!0){Ft("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}C.setEffects(b||[])},this.getCurrentViewport=function(b){return b.copy(nt)},this.getViewport=function(b){return b.copy(It)},this.setViewport=function(b,D,Y,H){b.isVector4?It.set(b.x,b.y,b.z,b.w):It.set(b,D,Y,H),ct.viewport(nt.copy(It).multiplyScalar(Fe()).round())},this.getScissor=function(b){return b.copy(Zt)},this.setScissor=function(b,D,Y,H){b.isVector4?Zt.set(b.x,b.y,b.z,b.w):Zt.set(b,D,Y,H),ct.scissor(ut.copy(Zt).multiplyScalar(Fe()).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(b){ct.setScissorTest(ee=b)},this.setOpaqueSort=function(b){Rt=b},this.setTransparentSort=function(b){$t=b},this.getClearColor=function(b){return b.copy(bt.getClearColor())},this.setClearColor=function(){bt.setClearColor(...arguments)},this.getClearAlpha=function(){return bt.getClearAlpha()},this.setClearAlpha=function(){bt.setClearAlpha(...arguments)},this.clear=function(b=!0,D=!0,Y=!0){let H=0;if(b){let W=!1;if(G!==null){let ft=G.texture.format;W=f.has(ft)}if(W){let ft=G.texture.type,Mt=g.has(ft),pt=bt.getClearColor(),yt=bt.getClearAlpha(),Pt=pt.r,Ut=pt.g,Xt=pt.b;Mt?(S[0]=Pt,S[1]=Ut,S[2]=Xt,S[3]=yt,F.clearBufferuiv(F.COLOR,0,S)):(R[0]=Pt,R[1]=Ut,R[2]=Xt,R[3]=yt,F.clearBufferiv(F.COLOR,0,R))}else H|=F.COLOR_BUFFER_BIT}D&&(H|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(H|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&F.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(b){b.setRenderer(this),O=b},this.dispose=function(){e.removeEventListener("webglcontextlost",Bt,!1),e.removeEventListener("webglcontextrestored",Tt,!1),e.removeEventListener("webglcontextcreationerror",xt,!1),C!==null&&C.dispose(),bt.dispose(),ht.dispose(),J.dispose(),Lt.dispose(),Ct.dispose(),E.dispose(),tt.dispose(),V.dispose(),mt.dispose(),gt.dispose(),$.dispose(),it.dispose(),it.removeEventListener("sessionstart",oc),it.removeEventListener("sessionend",ac),dn.stop()};function Bt(b){b.preventDefault(),Ll("WebGLRenderer: Context Lost."),N=!0}function Tt(){Ll("WebGLRenderer: Context Restored."),N=!1;let b=ce.autoReset,D=ot.enabled,Y=ot.autoUpdate,H=ot.needsUpdate,W=ot.type;Dt(),ce.autoReset=b,ot.enabled=D,ot.autoUpdate=Y,ot.needsUpdate=H,ot.type=W}function xt(b){Nt("WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Vt(b){let D=b.target;D.removeEventListener("dispose",Vt),_e(D)}function _e(b){ui(b),Ct.remove(b)}function ui(b){let D=Ct.get(b).programs;D!==void 0&&(D.forEach(function(Y){$.releaseProgram(Y)}),(b.isShaderMaterial||b.isNodeMaterial)&&$.releaseShaderCache(b))}this.renderBufferDirect=function(b,D,Y,H,W,ft){D===null&&(D=Pe);let Mt=W.isMesh&&W.matrixWorld.determinantAffine()<0,pt=Gu(b,D,Y,H,W);ct.setMaterial(H,Mt);let yt=Y.index,Pt=1;if(H.wireframe===!0){if(yt=V.getWireframeAttribute(Y),yt===void 0)return;Pt=2}let Ut=Y.drawRange,Xt=Y.attributes.position,Et=Ut.start*Pt,Wt=(Ut.start+Ut.count)*Pt;ft!==null&&(Et=Math.max(Et,ft.start*Pt),Wt=Math.min(Wt,(ft.start+ft.count)*Pt)),yt!==null?(Et=Math.max(Et,0),Wt=Math.min(Wt,yt.count)):Xt!=null&&(Et=Math.max(Et,0),Wt=Math.min(Wt,Xt.count));let me=Wt-Et;if(me<0||me===1/0)return;mt.setup(W,H,pt,Y,yt);let le,re=j;if(yt!==null&&(le=_.get(yt),re=et,re.setIndex(le)),W.isMesh)H.wireframe===!0?(ct.setLineWidth(H.wireframeLinewidth*Fe()),re.setMode(F.LINES)):re.setMode(F.TRIANGLES);else if(W.isLine){let Oe=H.linewidth;Oe===void 0&&(Oe=1),ct.setLineWidth(Oe*Fe()),W.isLineSegments?re.setMode(F.LINES):W.isLineLoop?re.setMode(F.LINE_LOOP):re.setMode(F.LINE_STRIP)}else W.isPoints?re.setMode(F.POINTS):W.isSprite&&re.setMode(F.TRIANGLES);if(W.isBatchedMesh)if(ne.get("WEBGL_multi_draw"))re.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let Oe=W._multiDrawStarts,St=W._multiDrawCounts,We=W._multiDrawCount,Jt=yt?_.get(yt).bytesPerElement:1,fn=Ct.get(H).currentProgram.getUniforms();for(let Be=0;Be<We;Be++)fn.setValue(F,"_gl_DrawID",Be),re.render(Oe[Be]/Jt,St[Be])}else if(W.isInstancedMesh)re.renderInstances(Et,me,W.count);else if(Y.isInstancedBufferGeometry){let Oe=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,St=Math.min(Y.instanceCount,Oe);re.renderInstances(Et,me,St)}else re.render(Et,me)};function rc(b,D,Y,H){O!==null&&b.isNodeMaterial&&O.setObject(H,b),ae===!0&&Q.setState(b,Y,!1),b.transparent===!0&&b.side===Ye&&b.forceSinglePass===!1?(b.side=Ie,b.needsUpdate=!0,Ss(b,D,H),b.side=ln,b.needsUpdate=!0,Ss(b,D,H),b.side=Ye):Ss(b,D,H)}this.compile=function(b,D,Y=null){Y===null&&(Y=b),O!==null&&O.renderStart(b,D,Y),y=J.get(Y),y.init(D),M.push(y),Y.traverseVisible(function(W){W.isLight&&W.layers.test(D.layers)&&(y.pushLight(W),W.castShadow&&y.pushShadow(W))}),b!==Y&&b.traverseVisible(function(W){W.isLight&&W.layers.test(D.layers)&&(y.pushLight(W),W.castShadow&&y.pushShadow(W))}),y.setupLights(),O!==null&&O.updateLights(y.state.lightsArray),De=this.localClippingEnabled,ae=Q.init(this.clippingPlanes,De),ae===!0&&Q.setGlobalState(this.clippingPlanes,D),O!==null&&ot.render(y.state.shadowsArray,Y,D);let H=new Set;return b.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let ft=W.material;if(ft)if(Array.isArray(ft))for(let Mt=0;Mt<ft.length;Mt++){let pt=ft[Mt];rc(pt,Y,D,W),H.add(pt)}else rc(ft,Y,D,W),H.add(ft)}),y=M.pop(),O!==null&&O.renderEnd(),H},this.compileAsync=function(b,D,Y=null){let H=this.compile(b,D,Y);return new Promise(W=>{function ft(){if(H.forEach(function(Mt){let yt=Ct.get(Mt).currentProgram;(yt===void 0||yt.isReady())&&H.delete(Mt)}),H.size===0){W(b);return}setTimeout(ft,10)}ne.get("KHR_parallel_shader_compile")!==null?ft():setTimeout(ft,10)})};let Ta=null;function Vu(b){Ta&&Ta(b)}function oc(){dn.stop()}function ac(){dn.start()}let dn=new iu;dn.setAnimationLoop(Vu),typeof self<"u"&&dn.setContext(self),this.setAnimationLoop=function(b){Ta=b,it.setAnimationLoop(b),b===null?dn.stop():dn.start()},it.addEventListener("sessionstart",oc),it.addEventListener("sessionend",ac),this.render=function(b,D){if(D!==void 0&&D.isCamera!==!0){Nt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;O!==null&&O.renderStart(b,D);let Y=it.enabled===!0&&it.isPresenting===!0,H=C!==null&&(G===null||Y)&&C.begin(T,G);if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),it.enabled===!0&&it.isPresenting===!0&&(C===null||C.isCompositing()===!1)&&(it.cameraAutoUpdate===!0&&it.updateCamera(D),D=it.getCamera()),b.isScene===!0&&b.onBeforeRender(T,b,D,G),y=J.get(b,M.length),y.init(D),y.state.textureUnits=Lt.getTextureUnits(),M.push(y),ie.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?ve.setFromArrayCamera(D):kt.setFromProjectionMatrix(ie,ci,D.reversedDepth),De=this.localClippingEnabled,ae=Q.init(this.clippingPlanes,De),w=ht.get(b,x.length),w.init(),x.push(w),this.info.render.frame++,it.enabled===!0&&it.isPresenting===!0){let Mt=T.xr.getDepthSensingMesh();Mt!==null&&Ra(Mt,D,-1/0,T.sortObjects)}Ra(b,D,0,T.sortObjects),w.finish(),O!==null&&O.updateLights(y.state.lightsArray),T.sortObjects===!0&&w.sort(Rt,$t),Ne=it.enabled===!1||it.isPresenting===!1||it.hasDepthSensing()===!1,Ne&&bt.addToRenderList(w,b),this.info.autoReset===!0&&this.info.reset(),ae===!0&&Q.beginShadows();let W=y.state.shadowsArray;if(ot.render(W,b,D),ae===!0&&Q.endShadows(),(H&&C.hasRenderPass())===!1){let Mt=w.opaque,pt=w.transmissive;if(y.setupLights(),D.isArrayCamera){let yt=D.cameras;if(pt.length>0)for(let Pt=0,Ut=yt.length;Pt<Ut;Pt++){let Xt=yt[Pt];cc(Mt,pt,b,Xt)}Ne&&bt.render(b);for(let Pt=0,Ut=yt.length;Pt<Ut;Pt++){let Xt=yt[Pt];lc(w,b,Xt,Xt.viewport)}}else pt.length>0&&cc(Mt,pt,b,D),Ne&&bt.render(b),lc(w,b,D)}G!==null&&z===0&&(Lt.updateMultisampleRenderTarget(G),Lt.updateRenderTargetMipmap(G)),H&&C.end(T),b.isScene===!0&&b.onAfterRender(T,b,D),mt.resetDefaultState(),k=-1,K=null,M.pop(),M.length>0?(y=M[M.length-1],Lt.setTextureUnits(y.state.textureUnits),ae===!0&&Q.setGlobalState(T.clippingPlanes,y.state.camera)):y=null,x.pop(),x.length>0?w=x[x.length-1]:w=null,O!==null&&O.renderEnd()};function Ra(b,D,Y,H){if(b.visible===!1)return;if(b.layers.test(D.layers)){if(b.isGroup)Y=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(D);else if(b.isLight)y.pushLight(b),b.castShadow&&y.pushShadow(b);else if(b.isSprite){let Mt=D.isArrayCamera?ve:kt;if(!b.frustumCulled||b.intersectsFrustum(Mt)){H&&ye.setFromMatrixPosition(b.matrixWorld).applyMatrix4(ie);let pt=tt.update(b),yt=b.material;yt.visible&&w.push(b,pt,yt,Y,ye.z,null,D)}}else if(b.isMesh||b.isLine||b.isPoints){let Mt=D.isArrayCamera?ve:kt;if(!b.frustumCulled||b.intersectsFrustum(Mt)){let pt=tt.update(b),yt=b.material;if(H&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),ye.copy(b.boundingSphere.center)):(pt.boundingSphere===null&&pt.computeBoundingSphere(),ye.copy(pt.boundingSphere.center)),ye.applyMatrix4(b.matrixWorld).applyMatrix4(ie)),Array.isArray(yt)){let Pt=pt.groups;for(let Ut=0,Xt=Pt.length;Ut<Xt;Ut++){let Et=Pt[Ut],Wt=yt[Et.materialIndex];Wt&&Wt.visible&&w.push(b,pt,Wt,Y,ye.z,Et,D)}}else yt.visible&&w.push(b,pt,yt,Y,ye.z,null,D)}}}let ft=b.children;for(let Mt=0,pt=ft.length;Mt<pt;Mt++)Ra(ft[Mt],D,Y,H)}function lc(b,D,Y,H){let{opaque:W,transmissive:ft,transparent:Mt}=b;y.setupLightsView(Y),ae===!0&&Q.setGlobalState(T.clippingPlanes,Y),H&&ct.viewport(nt.copy(H)),W.length>0&&dr(W,D,Y),ft.length>0&&dr(ft,D,Y),Mt.length>0&&dr(Mt,D,Y),ct.buffers.depth.setTest(!0),ct.buffers.depth.setMask(!0),ct.buffers.color.setMask(!0),ct.setPolygonOffset(!1)}function cc(b,D,Y,H){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(y.state.transmissionRenderTarget[H.id]===void 0){let Et=ne.has("EXT_color_buffer_half_float")||ne.has("EXT_color_buffer_float");y.state.transmissionRenderTarget[H.id]=new xe(1,1,{generateMipmaps:!0,type:Et?Me:ri,minFilter:Rn,samples:Math.max(4,se.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Yt.workingColorSpace})}let ft=y.state.transmissionRenderTarget[H.id],Mt=H.viewport||nt;ft.setSize(Mt.z*T.transmissionResolutionScale,Mt.w*T.transmissionResolutionScale);let pt=T.getRenderTarget(),yt=T.getActiveCubeFace(),Pt=T.getActiveMipmapLevel();T.setRenderTarget(ft),T.getClearColor(Z),st=T.getClearAlpha(),st<1&&T.setClearColor(16777215,.5),T.clear(),Ne&&bt.render(Y);let Ut=T.toneMapping;T.toneMapping=hi;let Xt=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),y.setupLightsView(H),ae===!0&&Q.setGlobalState(T.clippingPlanes,H),dr(b,Y,H),Lt.updateMultisampleRenderTarget(ft),Lt.updateRenderTargetMipmap(ft),ne.has("WEBGL_multisampled_render_to_texture")===!1){let Et=!1;for(let Wt=0,me=D.length;Wt<me;Wt++){let le=D[Wt],{object:re,geometry:Oe,material:St,group:We}=le;if(St.side===Ye&&re.layers.test(H.layers)){let Jt=St.side;St.side=Ie,St.needsUpdate=!0,hc(re,Y,H,Oe,St,We),St.side=Jt,St.needsUpdate=!0,Et=!0}}Et===!0&&(Lt.updateMultisampleRenderTarget(ft),Lt.updateRenderTargetMipmap(ft))}T.setRenderTarget(pt,yt,Pt),T.setClearColor(Z,st),Xt!==void 0&&(H.viewport=Xt),T.toneMapping=Ut}function dr(b,D,Y){let H=D.isScene===!0?D.overrideMaterial:null;for(let W=0,ft=b.length;W<ft;W++){let Mt=b[W],{object:pt,geometry:yt,group:Pt}=Mt,Ut=Mt.material;Ut.allowOverride===!0&&H!==null&&(Ut=H),pt.layers.test(Y.layers)&&hc(pt,D,Y,yt,Ut,Pt)}}function hc(b,D,Y,H,W,ft){O!==null&&W.isNodeMaterial&&O.setObject(b,W),b.onBeforeRender(T,D,Y,H,W,ft),b.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),W.onBeforeRender(T,D,Y,H,b,ft),W.transparent===!0&&W.side===Ye&&W.forceSinglePass===!1?(W.side=Ie,W.needsUpdate=!0,T.renderBufferDirect(Y,D,H,W,b,ft),W.side=ln,W.needsUpdate=!0,T.renderBufferDirect(Y,D,H,W,b,ft),W.side=Ye):T.renderBufferDirect(Y,D,H,W,b,ft),b.onAfterRender(T,D,Y,H,W,ft)}function uc(b){let D=0;for(let Y of b)Y.texture!==null&&D++;return D}function Ss(b,D,Y){D.isScene!==!0&&(D=Pe);let H=Ct.get(b),W=y.state.lights,ft=y.state.shadowsArray,Mt=W.state.version,pt=$.getParameters(b,W.state,ft,D,Y,y.state.lightProbeGridArray),yt=$.getProgramCacheKey(pt),Pt=H.programs;H.environment=b.isMeshStandardMaterial||b.isMeshLambertMaterial||b.isMeshPhongMaterial?D.environment:null,H.fog=D.fog;let Ut=b.isMeshStandardMaterial||b.isMeshLambertMaterial&&!b.envMap||b.isMeshPhongMaterial&&!b.envMap;H.envMap=E.get(b.envMap||H.environment,Ut),H.envMapRotation=H.environment!==null&&b.envMap===null?D.environmentRotation:b.envMapRotation,Pt===void 0&&(b.addEventListener("dispose",Vt),Pt=new Map,H.programs=Pt,H.programVariants=new Map);let Xt=Pt.get(yt);if(Xt!==void 0){if(H.currentProgram===Xt&&H.lightsStateVersion===Mt)return fc(b,pt),Xt}else pt.uniforms=$.getUniforms(b),O!==null&&b.isNodeMaterial&&O.build(b,Y,pt),b.onBeforeCompile(pt,T),Xt=$.acquireProgram(pt,yt),Pt.set(yt,Xt),H.uniforms=pt.uniforms;let Et=H.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(Et.clippingPlanes=Q.uniform),fc(b,pt),H.needsLights=qu(b),H.lightsStateVersion=Mt,H.needsLights&&(Et.ambientLightColor.value=W.state.ambient,Et.sunLights.value=W.state.sun,Et.sunLightShadows.value=W.state.sunShadow,Et.directionalLights.value=W.state.directional,Et.directionalLightShadows.value=W.state.directionalShadow,Et.spotLights.value=W.state.spot,Et.spotLightShadows.value=W.state.spotShadow,Et.rectAreaLights.value=W.state.rectArea,Et.ltc_1.value=W.state.rectAreaLTC1,Et.ltc_2.value=W.state.rectAreaLTC2,Et.pointLights.value=W.state.point,Et.pointLightShadows.value=W.state.pointShadow,Et.hemisphereLights.value=W.state.hemi,Et.sunShadowMatrix.value=W.state.sunShadowMatrix,Et.sunShadowCascade.value=W.state.sunShadowCascade,Et.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Et.spotLightMatrix.value=W.state.spotLightMatrix,Et.spotLightMap.value=W.state.spotLightMap,Et.pointShadowMatrix.value=W.state.pointShadowMatrix),H.numLightProbeGrids=uc(y.state.lightProbeGridArray),H.currentProgram=Xt,H.uniformsList=null,Xt}function Hu(b,D,Y,H,W){let ft=Ct.get(b),Mt=ft.currentProgram.id+","+H+","+W,pt=ft.programVariants.get(Mt);return pt===void 0?(pt=Ss(b,D,Y),ft.programVariants.set(Mt,pt)):(ft.currentProgram=pt,ft.uniformsList=null,ft.outputColorSpace=H,ft.toneMapping=W),pt}function dc(b){if(b.uniformsList===null){let D=b.currentProgram.getUniforms();b.uniformsList=ms.seqWithValue(D.seq,b.uniforms)}return b.uniformsList}function fc(b,D){let Y=Ct.get(b);Y.outputColorSpace=D.outputColorSpace,Y.batching=D.batching,Y.batchingColor=D.batchingColor,Y.instancing=D.instancing,Y.instancingColor=D.instancingColor,Y.instancingMorph=D.instancingMorph,Y.skinning=D.skinning,Y.morphTargets=D.morphTargets,Y.morphNormals=D.morphNormals,Y.morphColors=D.morphColors,Y.morphTargetsCount=D.morphTargetsCount,Y.numClippingPlanes=D.numClippingPlanes,Y.numIntersection=D.numClipIntersection,Y.vertexAlphas=D.vertexAlphas,Y.vertexTangents=D.vertexTangents,Y.toneMapping=D.toneMapping}function Gu(b,D,Y,H,W){D.isScene!==!0&&(D=Pe),Lt.resetTextureUnits();let ft=D.fog,Mt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?D.environment:null,pt=G===null?T.outputColorSpace:G.isXRRenderTarget===!0?G.texture.colorSpace:Yt.workingColorSpace,yt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,Pt=E.get(H.envMap||Mt,yt),Ut=H.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Xt=!!Y.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Et=!!Y.morphAttributes.position,Wt=!!Y.morphAttributes.normal,me=!!Y.morphAttributes.color,le=hi;H.toneMapped&&(G===null||G.isXRRenderTarget===!0)&&(le=T.toneMapping);let re=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,Oe=re!==void 0?re.length:0,St=Ct.get(H),We=y.state.lights;if(ae===!0&&(De===!0||b!==K)){let he=b===K&&H.id===k;Q.setState(H,b,he)}let Jt=!1,fn=!1;H.version===St.__version?St.needsLights&&St.lightsStateVersion!==We.state.version||W.isBatchedMesh&&St.batching===!1||!W.isBatchedMesh&&St.batching===!0||W.isBatchedMesh&&St.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&St.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&St.instancing===!1||!W.isInstancedMesh&&St.instancing===!0||W.isSkinnedMesh&&St.skinning===!1||!W.isSkinnedMesh&&St.skinning===!0||W.isInstancedMesh&&St.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&St.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&St.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&St.instancingMorph===!1&&W.morphTexture!==null||St.envMap!==Pt||H.fog===!0&&St.fog!==ft||St.numClippingPlanes!==void 0&&(St.numClippingPlanes!==Q.numPlanes||St.numIntersection!==Q.numIntersection)||St.vertexAlphas!==Ut||St.vertexTangents!==Xt||St.morphTargets!==Et||St.morphNormals!==Wt||St.morphColors!==me||St.morphTargetsCount!==Oe||St.numLightProbeGrids!==uc(y.state.lightProbeGridArray)?Jt=!0:(St.outputColorSpace!==pt||St.toneMapping!==le)&&(fn=!0):(Jt=!0,St.__version=H.version);let Be=St.currentProgram;(Jt===!0||fn===!0)&&(Be=fn===!0?Hu(H,D,W,pt,le):Ss(H,D,W),O&&H.isNodeMaterial&&O.onUpdateProgram(H,Be,St));let fr=!1,Wi=!1,pn=!1,Kt=Be.getUniforms(),Re=St.uniforms;if(ct.useProgram(Be.program)&&(fr=!0,Wi=!0,pn=!0),H.id!==k&&(k=H.id,Wi=!0),fr||K!==b){ct.buffers.depth.getReversed()&&b.reversedDepth!==!0&&(b._reversedDepth=!0,b.updateProjectionMatrix()),Kt.setValue(F,"projectionMatrix",b.projectionMatrix),Kt.setValue(F,"viewMatrix",b.matrixWorldInverse);let Se=Kt.map.cameraPosition;Se!==void 0&&Se.setValue(F,Ge.setFromMatrixPosition(b.matrixWorld)),se.logarithmicDepthBuffer&&Kt.setValue(F,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&Kt.setValue(F,"isOrthographic",b.isOrthographicCamera===!0),K!==b&&(K=b,Wi=!0,pn=!0)}if(St.needsLights&&(We.state.sunShadowMap.length>0&&Kt.setValue(F,"sunShadowMap",We.state.sunShadowMap,Lt),We.state.directionalShadowMap.length>0&&Kt.setValue(F,"directionalShadowMap",We.state.directionalShadowMap,Lt),We.state.spotShadowMap.length>0&&Kt.setValue(F,"spotShadowMap",We.state.spotShadowMap,Lt),We.state.pointShadowMap.length>0&&Kt.setValue(F,"pointShadowMap",We.state.pointShadowMap,Lt)),W.isSkinnedMesh){Kt.setOptional(F,W,"bindMatrix"),Kt.setOptional(F,W,"bindMatrixInverse");let he=W.skeleton;he&&(he.boneTexture===null&&he.computeBoneTexture(),Kt.setValue(F,"boneTexture",he.boneTexture,Lt))}W.isBatchedMesh&&(Kt.setOptional(F,W,"batchingTexture"),Kt.setValue(F,"batchingTexture",W._matricesTexture,Lt),Kt.setOptional(F,W,"batchingIdTexture"),Kt.setValue(F,"batchingIdTexture",W._indirectTexture,Lt),Kt.setOptional(F,W,"batchingColorTexture"),W._colorsTexture!==null&&Kt.setValue(F,"batchingColorTexture",W._colorsTexture,Lt));let di=Y.morphAttributes;if((di.position!==void 0||di.normal!==void 0||di.color!==void 0)&&I.update(W,Y,Be),(Wi||St.receiveShadow!==W.receiveShadow)&&(St.receiveShadow=W.receiveShadow,Kt.setValue(F,"receiveShadow",W.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&D.environment!==null&&(Re.envMapIntensity.value=D.environmentIntensity),Re.dfgLUT!==void 0&&(Re.dfgLUT.value=G0()),Wi){if(Kt.setValue(F,"toneMappingExposure",T.toneMappingExposure),St.needsLights&&Wu(Re,pn),ft&&H.fog===!0&&rt.refreshFogUniforms(Re,ft),rt.refreshMaterialUniforms(Re,H,lt,_t,y.state.transmissionRenderTarget[b.id]),St.needsLights&&St.numLightProbeGrids>0){let he=A,Se=0;for(let Mi of y.state.lightProbeGridArray)Mi.texture!==null&&(he.textures[Se]=Mi.texture,he.min[Se]=Mi.boundingBox.min,he.max[Se]=Mi.boundingBox.max,he.resolution[Se]=Mi.resolution,he.intensity[Se]=Mi.intensity,Se++);for(let Mi in he)he[Mi].length=Se;Re.probesSH.value=he.textures,Re.probesMin.value=he.min,Re.probesMax.value=he.max,Re.probesResolution.value=he.resolution,Re.probesIntensity.value=he.intensity}ms.upload(F,dc(St),Re,Lt)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(ms.upload(F,dc(St),Re,Lt),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&Kt.setValue(F,"center",W.center),Kt.setValue(F,"modelViewMatrix",W.modelViewMatrix),Kt.setValue(F,"normalMatrix",W.normalMatrix),Kt.setValue(F,"modelMatrix",W.matrixWorld),H.uniformsGroups!==void 0){let he=H.uniformsGroups;for(let Se=0,Mi=he.length;Se<Mi;Se++){let mc=he[Se];gt.update(mc,Be),gt.bind(mc,Be)}}return Be}function Wu(b,D){b.ambientLightColor.needsUpdate=D,b.sunLights.needsUpdate=D,b.sunLightShadows.needsUpdate=D,b.directionalLights.needsUpdate=D,b.directionalLightShadows.needsUpdate=D,b.pointLights.needsUpdate=D,b.pointLightShadows.needsUpdate=D,b.spotLights.needsUpdate=D,b.spotLightShadows.needsUpdate=D,b.rectAreaLights.needsUpdate=D,b.hemisphereLights.needsUpdate=D}function qu(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return X},this.getActiveMipmapLevel=function(){return z},this.getRenderTarget=function(){return G},this.setRenderTargetTextures=function(b,D,Y){let H=Ct.get(b);H.__autoAllocateDepthBuffer=b.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),Ct.get(b.texture).__webglTexture=D,Ct.get(b.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Y,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(b,D){let Y=Ct.get(b);Y.__webglFramebuffer=D,Y.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(b,D=0,Y=0){G=b,X=D,z=Y;let H=null,W=!1,ft=!1;if(b){let pt=Ct.get(b);if(pt.__useDefaultFramebuffer!==void 0){ct.bindFramebuffer(F.FRAMEBUFFER,pt.__webglFramebuffer),nt.copy(b.viewport),ut.copy(b.scissor),At=b.scissorTest,ct.viewport(nt),ct.scissor(ut),ct.setScissorTest(At),k=-1;return}else if(pt.__webglFramebuffer===void 0)Lt.setupRenderTarget(b);else if(pt.__hasExternalTextures)Lt.rebindTextures(b,Ct.get(b.texture).__webglTexture,Ct.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let Ut=b.depthTexture;if(pt.__boundDepthTexture!==Ut){if(Ut!==null&&Ct.has(Ut)&&(b.width!==Ut.image.width||b.height!==Ut.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Lt.setupDepthRenderbuffer(b)}}let yt=b.texture;(yt.isData3DTexture||yt.isDataArrayTexture||yt.isCompressedArrayTexture)&&(ft=!0);let Pt=Ct.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(Pt[D])?H=Pt[D][Y]:H=Pt[D],W=!0):b.samples>0&&Lt.useMultisampledRTT(b)===!1?H=Ct.get(b).__webglMultisampledFramebuffer:Array.isArray(Pt)?H=Pt[Y]:H=Pt,nt.copy(b.viewport),ut.copy(b.scissor),At=b.scissorTest}else nt.copy(It).multiplyScalar(lt).round(),ut.copy(Zt).multiplyScalar(lt).round(),At=ee;if(Y!==0&&(H=L),ct.bindFramebuffer(F.FRAMEBUFFER,H)&&ct.drawBuffers(b,H),ct.viewport(nt),ct.scissor(ut),ct.setScissorTest(At),W){let pt=Ct.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,pt.__webglTexture,Y)}else if(ft){let pt=D;for(let yt=0;yt<b.textures.length;yt++){let Pt=Ct.get(b.textures[yt]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+yt,Pt.__webglTexture,Y,pt)}}else if(b!==null&&Y!==0){let pt=Ct.get(b.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,pt.__webglTexture,Y)}k=-1};function pc(b){let D=Ct.get(b);return(D.__readFormat!==b.format||D.__readType!==b.type)&&(D.__readFormat=b.format,D.__readType=b.type,D.__formatReadable=se.textureFormatReadable(b.format),D.__typeReadable=se.textureTypeReadable(b.type)),D}this.readRenderTargetPixels=function(b,D,Y,H,W,ft,Mt,pt=0){if(!(b&&b.isWebGLRenderTarget)){Nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let yt=Ct.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Mt!==void 0&&(yt=yt[Mt]),Array.isArray(yt)&&(yt=yt[0]),yt){let Pt=ct.getBoundFramebuffer(F.READ_FRAMEBUFFER);ct.bindFramebuffer(F.READ_FRAMEBUFFER,yt);try{let Ut=b.textures[pt],Xt=Ut.format,Et=Ut.type;b.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+pt);let Wt=pc(Ut);if(Wt.__formatReadable===!1){Nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Wt.__typeReadable===!1){Nt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=b.width-H&&Y>=0&&Y<=b.height-W&&F.readPixels(D,Y,H,W,at.convert(Xt),at.convert(Et),ft)}finally{ct.bindFramebuffer(F.READ_FRAMEBUFFER,Pt)}}},this.readRenderTargetPixelsAsync=async function(b,D,Y,H,W,ft,Mt,pt=0){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let yt=Ct.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&Mt!==void 0&&(yt=yt[Mt]),Array.isArray(yt)&&(yt=yt[0]),yt)if(D>=0&&D<=b.width-H&&Y>=0&&Y<=b.height-W){let Pt=ct.getBoundFramebuffer(F.READ_FRAMEBUFFER);ct.bindFramebuffer(F.READ_FRAMEBUFFER,yt);let Ut=b.textures[pt],Xt=Ut.format,Et=Ut.type;b.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+pt);let Wt=pc(Ut);if(Wt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Wt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let me=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,me),F.bufferData(F.PIXEL_PACK_BUFFER,ft.byteLength,F.STREAM_READ),F.readPixels(D,Y,H,W,at.convert(Xt),at.convert(Et),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),ct.bindFramebuffer(F.READ_FRAMEBUFFER,Pt);let le=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await Rh(F,le,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,me),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,ft),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(me),F.deleteSync(le),ft}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(b,D=null,Y=0){let H=Math.pow(2,-Y),W=Math.floor(b.image.width*H),ft=Math.floor(b.image.height*H),Mt=D!==null?D.x:0,pt=D!==null?D.y:0;Lt.setTexture2D(b,0),ct.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,Y,0,0,Mt,pt,W,ft),ct.unbindTexture()},this.copyTextureToTexture=function(b,D,Y=null,H=null,W=0,ft=0){let Mt,pt,yt,Pt,Ut,Xt,Et,Wt,me,le=b.isCompressedTexture?b.mipmaps[ft]:b.image;if(Y!==null)Mt=Y.max.x-Y.min.x,pt=Y.max.y-Y.min.y,yt=Y.isBox3?Y.max.z-Y.min.z:1,Pt=Y.min.x,Ut=Y.min.y,Xt=Y.isBox3?Y.min.z:0;else{let Kt=Math.pow(2,-W);Mt=Math.floor(b.width*Kt),pt=Math.floor(b.height*Kt),b.isDataArrayTexture?yt=le.depth:b.isData3DTexture?yt=Math.floor(le.depth*Kt):yt=1,Pt=0,Ut=0,Xt=0}H!==null?(Et=H.x,Wt=H.y,me=H.z):(Et=0,Wt=0,me=0);let re=at.convert(D.format),Oe=at.convert(D.type),St;D.isData3DTexture?(Lt.setTexture3D(D,0),St=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(Lt.setTexture2DArray(D,0),St=F.TEXTURE_2D_ARRAY):(Lt.setTexture2D(D,0),St=F.TEXTURE_2D),ct.activeTexture(F.TEXTURE0),ct.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),ct.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ct.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let We=ct.getParameter(F.UNPACK_ROW_LENGTH),Jt=ct.getParameter(F.UNPACK_IMAGE_HEIGHT),fn=ct.getParameter(F.UNPACK_SKIP_PIXELS),Be=ct.getParameter(F.UNPACK_SKIP_ROWS),fr=ct.getParameter(F.UNPACK_SKIP_IMAGES);ct.pixelStorei(F.UNPACK_ROW_LENGTH,le.width),ct.pixelStorei(F.UNPACK_IMAGE_HEIGHT,le.height),ct.pixelStorei(F.UNPACK_SKIP_PIXELS,Pt),ct.pixelStorei(F.UNPACK_SKIP_ROWS,Ut),ct.pixelStorei(F.UNPACK_SKIP_IMAGES,Xt);let Wi=b.isDataArrayTexture||b.isData3DTexture,pn=D.isDataArrayTexture||D.isData3DTexture;if(b.isDepthTexture){let Kt=Ct.get(b),Re=Ct.get(D),di=Ct.get(Kt.__renderTarget),he=Ct.get(Re.__renderTarget);ct.bindFramebuffer(F.READ_FRAMEBUFFER,di.__webglFramebuffer),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,he.__webglFramebuffer);for(let Se=0;Se<yt;Se++)Wi&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ct.get(b).__webglTexture,W,Xt+Se),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ct.get(D).__webglTexture,ft,me+Se)),F.blitFramebuffer(Pt,Ut,Pt+Mt,Ut+pt,Et,Wt,Et+Mt,Wt+pt,F.DEPTH_BUFFER_BIT,F.NEAREST);ct.bindFramebuffer(F.READ_FRAMEBUFFER,null),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(W!==0||b.isRenderTargetTexture||Ct.has(b)){let Kt=Ct.get(b),Re=Ct.get(D);ct.bindFramebuffer(F.READ_FRAMEBUFFER,P),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,B);for(let di=0;di<yt;di++)Wi?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Kt.__webglTexture,W,Xt+di):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Kt.__webglTexture,W),pn?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Re.__webglTexture,ft,me+di):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Re.__webglTexture,ft),W!==0?F.blitFramebuffer(Pt,Ut,Pt+Mt,Ut+pt,Et,Wt,Et+Mt,Wt+pt,F.COLOR_BUFFER_BIT,F.NEAREST):pn?F.copyTexSubImage3D(St,ft,Et,Wt,me+di,Pt,Ut,Mt,pt):F.copyTexSubImage2D(St,ft,Et,Wt,Pt,Ut,Mt,pt);ct.bindFramebuffer(F.READ_FRAMEBUFFER,null),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else pn?b.isDataTexture||b.isData3DTexture?F.texSubImage3D(St,ft,Et,Wt,me,Mt,pt,yt,re,Oe,le.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(St,ft,Et,Wt,me,le.width,le.height,yt,re,le.data):F.texSubImage3D(St,ft,Et,Wt,me,Mt,pt,yt,re,Oe,le):b.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,ft,Et,Wt,Mt,pt,re,Oe,le.data):b.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,ft,Et,Wt,le.width,le.height,re,le.data):F.texSubImage2D(F.TEXTURE_2D,ft,Et,Wt,Mt,pt,re,Oe,le);ct.pixelStorei(F.UNPACK_ROW_LENGTH,We),ct.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Jt),ct.pixelStorei(F.UNPACK_SKIP_PIXELS,fn),ct.pixelStorei(F.UNPACK_SKIP_ROWS,Be),ct.pixelStorei(F.UNPACK_SKIP_IMAGES,fr),ft===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(St),ct.unbindTexture()},this.initRenderTarget=function(b){Ct.get(b).__webglFramebuffer===void 0&&Lt.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?Lt.setTextureCube(b,0):b.isData3DTexture?Lt.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?Lt.setTexture2DArray(b,0):Lt.setTexture2D(b,0),ct.unbindTexture()},this.resetState=function(){X=0,z=0,G=null,ct.reset(),mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Yt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Yt._getUnpackColorSpace()}};var pu={type:"change"},jl={type:"start"},gu={type:"end"},ga=new wn,mu=new ii,W0=Math.cos(70*Fl.DEG2RAD),Te=new U,Qe=2*Math.PI,Qt={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Ql=1e-6,xa=class extends qs{constructor(t,e=null){super(t,e),this.state=Qt.NONE,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:on.ROTATE,MIDDLE:on.DOLLY,RIGHT:on.PAN},this.touches={ONE:an.ROTATE,TWO:an.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="",this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new ni,this._lastTargetPosition=new U,this._quat=new ni().setFromUnitVectors(t.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new rn,this._sphericalDelta=new rn,this._scale=1,this._panOffset=new U,this._rotateStart=new wt,this._rotateEnd=new wt,this._rotateDelta=new wt,this._panStart=new wt,this._panEnd=new wt,this._panDelta=new wt,this._dollyStart=new wt,this._dollyEnd=new wt,this._dollyDelta=new wt,this._dollyDirection=new U,this._mouse=new wt,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=X0.bind(this),this._onPointerDown=q0.bind(this),this._onPointerUp=Y0.bind(this),this._onContextMenu=tx.bind(this),this._onMouseWheel=J0.bind(this),this._onKeyDown=Q0.bind(this),this._onTouchStart=j0.bind(this),this._onTouchMove=$0.bind(this),this._onMouseDown=Z0.bind(this),this._onMouseMove=K0.bind(this),this._interceptControlDown=ex.bind(this),this._interceptControlUp=ix.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(t){this._cursorStyle=t,t==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor=""}get cursorStyle(){return this._cursorStyle}connect(t){super.connect(t),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Qt.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this._cursorStyle==="grab"&&(this.domElement.style.cursor="")}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(t){t.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=t}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0),this.object.updateProjectionMatrix(),this.dispatchEvent(pu),this.update(),this.state=Qt.NONE}pan(t,e){this._pan(t,e),this.update()}dollyIn(t){this._dollyIn(t),this.update()}dollyOut(t){this._dollyOut(t),this.update()}rotateLeft(t){this._rotateLeft(t),this.update()}rotateUp(t){this._rotateUp(t),this.update()}update(t=null){let e=this.object.position;Te.copy(e).sub(this.target),Te.applyQuaternion(this._quat),this._spherical.setFromVector3(Te),this.autoRotate&&this.state===Qt.NONE&&this._rotateLeft(this._getAutoRotationAngle(t)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let i=this.minAzimuthAngle,n=this.maxAzimuthAngle;isFinite(i)&&isFinite(n)&&(i<-Math.PI?i+=Qe:i>Math.PI&&(i-=Qe),n<-Math.PI?n+=Qe:n>Math.PI&&(n-=Qe),i<=n?this._spherical.theta=Math.max(i,Math.min(n,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(i+n)/2?Math.max(i,this._spherical.theta):Math.min(n,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Te.setFromSpherical(this._spherical),Te.applyQuaternion(this._quatInverse),e.copy(this.target).add(Te),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Te.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new U(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new U(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Te.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(ga.origin.copy(this.object.position),ga.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(ga.direction))<W0?this.object.lookAt(this.target):(mu.setFromNormalAndCoplanarPoint(this.object.up,this.target),ga.intersectPlane(mu,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>Ql||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Ql||this._lastTargetPosition.distanceToSquared(this.target)>Ql?(this.dispatchEvent(pu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(t){return t!==null?Qe/60*this.autoRotateSpeed*t:Qe/60/60*this.autoRotateSpeed}_getZoomScale(t){let e=Math.abs(t*.01);return Math.pow(.95,this.zoomSpeed*e)}_rotateLeft(t){this._sphericalDelta.theta-=t}_rotateUp(t){this._sphericalDelta.phi-=t}_panLeft(t,e){Te.setFromMatrixColumn(e,0),Te.multiplyScalar(-t),this._panOffset.add(Te)}_panUp(t,e){this.screenSpacePanning===!0?Te.setFromMatrixColumn(e,1):(Te.setFromMatrixColumn(e,0),Te.crossVectors(this.object.up,Te)),Te.multiplyScalar(t),this._panOffset.add(Te)}_pan(t,e){let i=this.domElement;if(this.object.isPerspectiveCamera){let n=this.object.position;Te.copy(n).sub(this.target);let r=Te.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*t*r/i.clientHeight,this.object.matrix),this._panUp(2*e*r/i.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(t*(this.object.right-this.object.left)/this.object.zoom/i.clientWidth,this.object.matrix),this._panUp(e*(this.object.top-this.object.bottom)/this.object.zoom/i.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(t){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=t:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(t,e){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let i=this.domElement.getBoundingClientRect(),n=t-i.left,r=e-i.top,o=i.width,a=i.height;this._mouse.x=n/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(t){return Math.max(this.minDistance,Math.min(this.maxDistance,t))}_handleMouseDownRotate(t){this._rotateStart.set(t.clientX,t.clientY)}_handleMouseDownDolly(t){this._updateZoomParameters(t.clientX,t.clientY),this._dollyStart.set(t.clientX,t.clientY)}_handleMouseDownPan(t){this._panStart.set(t.clientX,t.clientY)}_handleMouseMoveRotate(t){this._rotateEnd.set(t.clientX,t.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Qe*this._rotateDelta.x/e.clientHeight),this._rotateUp(Qe*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(t){this._dollyEnd.set(t.clientX,t.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(t){this._panEnd.set(t.clientX,t.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(t){this._updateZoomParameters(t.clientX,t.clientY),t.deltaY<0?this._dollyIn(this._getZoomScale(t.deltaY)):t.deltaY>0&&this._dollyOut(this._getZoomScale(t.deltaY)),this.update()}_handleKeyDown(t){let e=!1;switch(t.code){case this.keys.UP:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(Qe*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),e=!0;break;case this.keys.BOTTOM:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateUp(-Qe*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),e=!0;break;case this.keys.LEFT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(Qe*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),e=!0;break;case this.keys.RIGHT:t.ctrlKey||t.metaKey||t.shiftKey?this.enableRotate&&this._rotateLeft(-Qe*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),e=!0;break}e&&(t.preventDefault(),this.update())}_handleTouchStartRotate(t){if(this._pointers.length===1)this._rotateStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._rotateStart.set(i,n)}}_handleTouchStartPan(t){if(this._pointers.length===1)this._panStart.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._panStart.set(i,n)}}_handleTouchStartDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,n=t.pageY-e.y,r=Math.sqrt(i*i+n*n);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enablePan&&this._handleTouchStartPan(t)}_handleTouchStartDollyRotate(t){this.enableZoom&&this._handleTouchStartDolly(t),this.enableRotate&&this._handleTouchStartRotate(t)}_handleTouchMoveRotate(t){if(this._pointers.length==1)this._rotateEnd.set(t.pageX,t.pageY);else{let i=this._getSecondPointerPosition(t),n=.5*(t.pageX+i.x),r=.5*(t.pageY+i.y);this._rotateEnd.set(n,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let e=this.domElement;this._rotateLeft(Qe*this._rotateDelta.x/e.clientHeight),this._rotateUp(Qe*this._rotateDelta.y/e.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(t){if(this._pointers.length===1)this._panEnd.set(t.pageX,t.pageY);else{let e=this._getSecondPointerPosition(t),i=.5*(t.pageX+e.x),n=.5*(t.pageY+e.y);this._panEnd.set(i,n)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(t){let e=this._getSecondPointerPosition(t),i=t.pageX-e.x,n=t.pageY-e.y,r=Math.sqrt(i*i+n*n);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(t.pageX+e.x)*.5,a=(t.pageY+e.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enablePan&&this._handleTouchMovePan(t)}_handleTouchMoveDollyRotate(t){this.enableZoom&&this._handleTouchMoveDolly(t),this.enableRotate&&this._handleTouchMoveRotate(t)}_addPointer(t){this._pointers.push(t.pointerId)}_removePointer(t){delete this._pointerPositions[t.pointerId];for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId){this._pointers.splice(e,1);return}}_isTrackingPointer(t){for(let e=0;e<this._pointers.length;e++)if(this._pointers[e]==t.pointerId)return!0;return!1}_trackPointer(t){let e=this._pointerPositions[t.pointerId];e===void 0&&(e=new wt,this._pointerPositions[t.pointerId]=e),e.set(t.pageX,t.pageY)}_getSecondPointerPosition(t){let e=t.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[e]}_customWheelEvent(t){let e=t.deltaMode,i={clientX:t.clientX,clientY:t.clientY,deltaY:t.deltaY};switch(e){case 1:i.deltaY*=16;break;case 2:i.deltaY*=100;break}return t.ctrlKey&&!this._controlActive&&(i.deltaY*=10),i}};function q0(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function X0(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function Y0(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(gu),this.state=Qt.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let t=this._pointers[0],e=this._pointerPositions[t];this._onTouchStart({pointerId:t,pageX:e.x,pageY:e.y});break}}function Z0(s){let t;switch(s.button){case 0:t=this.mouseButtons.LEFT;break;case 1:t=this.mouseButtons.MIDDLE;break;case 2:t=this.mouseButtons.RIGHT;break;default:t=-1}switch(t){case on.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=Qt.DOLLY;break;case on.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=Qt.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=Qt.ROTATE}break;case on.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=Qt.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=Qt.PAN}break;default:this.state=Qt.NONE}this.state!==Qt.NONE&&this.dispatchEvent(jl)}function K0(s){switch(this.state){case Qt.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case Qt.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case Qt.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function J0(s){this.enabled===!1||this.enableZoom===!1||this.state!==Qt.NONE||(s.preventDefault(),this.dispatchEvent(jl),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(gu))}function Q0(s){this.enabled!==!1&&this._handleKeyDown(s)}function j0(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case an.ROTATE:if(this.enableRotate===!1){this.state=Qt.NONE;break}this._handleTouchStartRotate(s),this.state=Qt.TOUCH_ROTATE;break;case an.PAN:if(this.enablePan===!1){this.state=Qt.NONE;break}this._handleTouchStartPan(s),this.state=Qt.TOUCH_PAN;break;default:this.state=Qt.NONE}break;case 2:switch(this.touches.TWO){case an.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=Qt.TOUCH_DOLLY_PAN;break;case an.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=Qt.TOUCH_DOLLY_ROTATE;break;default:this.state=Qt.NONE}break;default:this.state=Qt.NONE}this.state!==Qt.NONE&&this.dispatchEvent(jl)}function $0(s){switch(this._trackPointer(s),this.state){case Qt.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case Qt.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case Qt.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case Qt.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=Qt.NONE}}function tx(s){this.enabled!==!1&&s.preventDefault()}function ex(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function ix(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var vs={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var bi=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},nx=new as(-1,1,1,-1,0,1),$l=class extends we{constructor(){super(),this.setAttribute("position",new te([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new te([0,2,0,0,2,0],2))}},sx=new $l,ys=class{constructor(t){this._mesh=new Ve(sx,t)}dispose(){this._mesh.geometry.dispose()}render(t){t.render(this._mesh,nx)}get material(){return this._mesh.material}set material(t){this._mesh.material=t}};var _s=class extends bi{constructor(t,e="tDiffuse"){super(),this.textureID=e,this.uniforms=null,this.material=null,t instanceof pe?(this.uniforms=t.uniforms,this.material=t):t&&(this.uniforms=In.clone(t.uniforms),this.material=new pe({name:t.name!==void 0?t.name:"unspecified",defines:Object.assign({},t.defines),uniforms:this.uniforms,vertexShader:t.vertexShader,fragmentShader:t.fragmentShader})),this._fsQuad=new ys(this.material)}render(t,e,i){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=i.texture),this._fsQuad.material=this.material,this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(e),this.clear&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),this._fsQuad.render(t))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var lr=class extends bi{constructor(t,e){super(),this.scene=t,this.camera=e,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(t,e,i){let n=t.getContext(),r=t.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(n.REPLACE,n.REPLACE,n.REPLACE),r.buffers.stencil.setFunc(n.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),t.setRenderTarget(i),this.clear&&t.clear(),t.render(this.scene,this.camera),t.setRenderTarget(e),this.clear&&t.clear(),t.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(n.EQUAL,1,4294967295),r.buffers.stencil.setOp(n.KEEP,n.KEEP,n.KEEP),r.buffers.stencil.setLocked(!0)}},va=class extends bi{constructor(){super(),this.needsSwap=!1}render(t){t.state.buffers.stencil.setLocked(!1),t.state.buffers.stencil.setTest(!1)}};var ya=class{constructor(t,e){if(this.renderer=t,this._pixelRatio=t.getPixelRatio(),e===void 0){let i=t.getSize(new wt);this._width=i.width,this._height=i.height,e=new xe(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Me}),e.texture.name="EffectComposer.rt1"}else this._width=e.width,this._height=e.height;this.renderTarget1=e,this.renderTarget2=e.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new _s(vs),this.copyPass.material.blending=Vi,this.timer=new Ws}swapBuffers(){let t=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=t}addPass(t){this.passes.push(t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(t,e){this.passes.splice(e,0,t),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(t){let e=this.passes.indexOf(t);e!==-1&&this.passes.splice(e,1)}isLastEnabledPass(t){for(let e=t+1;e<this.passes.length;e++)if(this.passes[e].enabled)return!1;return!0}render(t){this.timer.update(),t===void 0&&(t=this.timer.getDelta());let e=this.renderer.getRenderTarget(),i=!1;for(let n=0,r=this.passes.length;n<r;n++){let o=this.passes[n];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(n),o.render(this.renderer,this.writeBuffer,this.readBuffer,t,i),o.needsSwap){if(i){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,t),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}lr!==void 0&&(o instanceof lr?i=!0:o instanceof va&&(i=!1))}}this.renderer.setRenderTarget(e)}reset(t){if(t===void 0){let e=this.renderer.getSize(new wt);this._pixelRatio=this.renderer.getPixelRatio(),this._width=e.width,this._height=e.height,t=this.renderTarget1.clone(),t.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=t,this.renderTarget2=t.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(t,e){this._width=t,this._height=e;let i=this._width*this._pixelRatio,n=this._height*this._pixelRatio;this.renderTarget1.setSize(i,n),this.renderTarget2.setSize(i,n);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(i,n)}setPixelRatio(t){this._pixelRatio=t,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var _a=class extends bi{constructor(t,e,i=null,n=null,r=null){super(),this.scene=t,this.camera=e,this.overrideMaterial=i,this.clearColor=n,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new zt}render(t,e,i){let n=t.autoClear;t.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(t.getClearColor(this._oldClearColor),t.setClearColor(this.clearColor,t.getClearAlpha())),this.clearAlpha!==null&&(r=t.getClearAlpha(),t.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&t.clearDepth(),t.setRenderTarget(this.renderToScreen?null:i),this.clear===!0&&t.clear(t.autoClearColor,t.autoClearDepth,t.autoClearStencil),t.render(this.scene,this.camera),this.clearColor!==null&&t.setClearColor(this._oldClearColor),this.clearAlpha!==null&&t.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),t.autoClear=n}};var xu={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new zt(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var bs=class s extends bi{constructor(t,e=1,i,n){super(),this.strength=e,this.radius=i,this.threshold=n,this.resolution=t!==void 0?new wt(t.x,t.y):new wt(256,256),this.clearColor=new zt(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new xe(r,o,{type:Me,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let p=new xe(r,o,{type:Me,depthBuffer:!1});p.texture.name="UnrealBloomPass.h"+h,p.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(p);let d=new xe(r,o,{type:Me,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}let a=xu;this.highPassUniforms=In.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=n,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new pe({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new wt(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=e,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=In.clone(vs.uniforms),this.blendMaterial=new pe({uniforms:this.copyUniforms,vertexShader:vs.vertexShader,fragmentShader:vs.fragmentShader,premultipliedAlpha:!0,blending:Ys,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new zt,this._oldClearAlpha=1,this._basic=new $i,this._fsQuad=new ys(null)}dispose(){for(let t=0;t<this.renderTargetsHorizontal.length;t++)this.renderTargetsHorizontal[t].dispose();for(let t=0;t<this.renderTargetsVertical.length;t++)this.renderTargetsVertical[t].dispose();this.renderTargetBright.dispose();for(let t=0;t<this.separableBlurMaterials.length;t++)this.separableBlurMaterials[t].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(t,e){let i=Math.round(t/2),n=Math.round(e/2);this.renderTargetBright.setSize(i,n);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(i,n),this.renderTargetsVertical[r].setSize(i,n),this.separableBlurMaterials[r].uniforms.invSize.value=new wt(1/i,1/n),i=Math.round(i/2),n=Math.round(n/2)}render(t,e,i,n,r){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),r&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=i.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=i.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[l]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[l]),t.clear(),this._fsQuad.render(t),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(i),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(t){let e=[],i=t/3;for(let o=0;o<t;o++)e.push(.39894*Math.exp(-.5*o*o/(i*i))/i);let n=[],r=[];for(let o=1;o<t;o+=2){let a=e[o],l=o+1<t?e[o+1]:0,c=a+l;n.push((o*a+(o+1)*l)/c),r.push(c)}return new pe({defines:{KERNEL_PAIRS:n.length},uniforms:{colorTexture:{value:null},invSize:{value:new wt(.5,.5)},direction:{value:new wt(.5,.5)},centerWeight:{value:e[0]},gaussianOffsets:{value:n},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(t){return new pe({defines:{NUM_MIPS:t},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};bs.BlurDirectionX=new wt(1,0);bs.BlurDirectionY=new wt(0,1);var tc=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`,vu=`
uniform highp sampler2D uPos,uCol,uSta,uFx;
vec4 T(highp sampler2D s,float i){int k=int(i+.5),w=textureSize(s,0).x;return texelFetch(s,ivec2(k%w,k/w),0);}`,cr="uniform vec2 uFog; float fogf(float d){return mix(1.,.16,smoothstep(uFog.x,uFog.y,d));}",yu=`
in float aIdx; uniform vec2 uRes; uniform float uPx,uMinPx,uOrb; uniform vec3 uSun;
${vu}${cr}
out vec2 vP; out vec3 vCol; out vec4 vSta,vFx; flat out int vType; out float vFog,vPix; out vec3 vL;
void main(){
 vec4 p=T(uPos,aIdx),c=T(uCol,aIdx); vSta=T(uSta,aIdx); vFx=T(uFx,aIdx);
 vType=int(c.a+.5); vCol=c.rgb;
 vec4 mv=viewMatrix*vec4(p.xyz,1.); float d=max(.1,-mv.z);
 float s=p.w*(1.+.35*vFx.y), pxr=s*uPx/d, mn=uMinPx*(vType==6?.5:vType==0?3.:1.);
 if(pxr<mn){s*=mn/pxr;pxr=mn;}
 float ext=vType==0?6.5:vType==2?3.4:4.;
 vP=position.xy*ext; vPix=pxr; vFog=fogf(d);
 vL=normalize((viewMatrix*vec4(uSun,1.)).xyz-mv.xyz);
 mv.xy+=position.xy*ext*s; gl_Position=projectionMatrix*mv;
 if(vFx.x<.004)gl_Position=vec4(2.,2.,2.,1.);
}`,_u=`
precision highp float;
in vec2 vP; in vec3 vCol; in vec4 vSta,vFx; flat in int vType; in float vFog,vPix; in vec3 vL;
uniform float uTime,uOrb; uniform vec3 uAccent; out vec4 o;
${tc}
float A(float d){return clamp(.5-d*vPix,0.,1.);}           // SDF -> cobertura com antialias
float ring(float r,float R,float w){return A(abs(r-R)-w);}
float seg(float a,float n,float duty){return step(fract(a/6.2831853*n),duty);}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float dia(vec2 p,float r){return (abs(p.x)+abs(p.y)-r)*.7071;}
void main(){
 vec2 p=vP; float r=length(p),a=atan(p.y,p.x),seed=vFx.z,hi=vFx.y,pulse=vFx.w; int st=int(vSta.a+.5);
 vec3 S=vSta.rgb,C=vCol; vec3 add=vec3(0.); vec4 body=vec4(0.); float lw=max(.045,.62/vPix);
 bool off=st==8||st==0; float live=off?.35:1.;
 if(vType==0){ // orquestrador: n\xFAcleo de luz em camadas
  float n=fbm(vec3(p*1.5,uTime*.09)); float n2=fbm(vec3(normalize(p+1e-4)*2.2,r*.8-uTime*.16));
  float core=exp(-r*r*2.3); float cor=exp(-max(r-.75,0.)*1.45)*(.35+1.1*n2*n2);
  add+=mix(uAccent,vec3(1.,.95,.84),core)*core*1.5+uAccent*vec3(1.,.8,.55)*cor*.5;
  float disc=A(r-1.); body=vec4(mix(uAccent*vec3(.95,.62,.32),vec3(1.,.93,.78),smoothstep(.95,.1,r+.28*(n-.5)))*(.75+.6*n),1.)*disc;
  add+=uAccent*ring(r,1.35,lw*.5)*.5;
 }else if(vType==2){ // \xE1rea: farol na Opera\xE7\xE3o/Mem\xF3ria, planeta na Orbital
  float disc=A(r-1.); vec3 nn=vec3(p,sqrt(max(0.,1.-r*r)));
  float lam=clamp(dot(nn,vL)*.86+.2,0.,1.)+.24*clamp(dot(nn,normalize(vec3(-.5,.6,.6))),0.,1.); vec3 q=nn*1.6+seed*40.;
  float bands=fbm(vec3(q.x*.7,q.y*3.4+fbm(q*1.3)*1.7,q.z*.7+uTime*.004)); float rim=pow(1.-nn.z,2.6);
  vec3 pl=mix(C*.3,mix(C,vec3(1.),.22),smoothstep(.25,.75,bands))*(.045+1.05*lam)+C*rim*(.18+.95*lam);
  float glowp=exp(-max(r-1.,0.)*2.6)*(1.-disc)*.34*(.35+.65*clamp(dot(normalize(vec3(p,.2)),vL)*.6+.5,0.,1.));
  float hub=exp(-r*r*7.)*1.1; float rr=ring(r,1.,lw*.55)*.75+ring(r,1.75,lw*.45)*.38*seg(a+seed*6.,27.,.62)+ring(r,2.5,lw*.4)*.16;
  add+=mix((C*rr+mix(C,vec3(1.),.6)*hub+C*exp(-r*1.5)*.22),C*glowp,uOrb); body=vec4(pl,1.)*disc*uOrb;
 }else if(vType==3){ // agente: esfera luminosa + anel de estado + assinatura pr\xF3pria
  float disc=A(r-.62); float z=sqrt(max(0.,.3844-r*r))/.62; vec3 nn=vec3(p/.62,z);
  float l=clamp(dot(nn,normalize(vec3(-.4,.65,.75))),0.,1.);
  vec3 b=mix(C*.42,mix(C,vec3(1.),.72),pow(l,1.7)); b+=vec3(1.)*pow(l,18.)*.4;
  if(off)b=mix(vec3(dot(b,vec3(.33))),b,.15)*.55;
  body=vec4(b,1.)*disc; float br=st==3?(.85+.15*sin(uTime*2.+seed*20.)):1.;
  add+=C*exp(-max(r-.55,0.)*2.3)*(st==3?.62:.3)*live*br;
  float k=0.,R=1.12; // cada estado tem um desenho de anel
  if(st==1)k=ring(r,R,lw*.5)*.5;
  else if(st==2)k=ring(r,R,lw*.6)*seg(a,12.,.5)*.95;
  else if(st==3)k=ring(r,R,lw*.95)+ring(r,R+.2,lw*.45)*.55;
  else if(st==4)k=ring(r,R,lw)*seg(a+.785,2.,.68);
  else if(st==5)k=ring(r,R,lw*1.5)*1.15+ring(r,R+.3+.12*sin(uTime*1.6),lw*.5)*.6;
  else if(st==6)k=ring(r,R,lw*.8)*.8;
  else if(st==7)k=ring(r,R,lw*1.4)*seg(a+.4,3.,.74)*1.2;
  else if(st==8)k=ring(r,R,lw*.5)*seg(a,24.,.35)*.8; else k=ring(r,R,lw*.45)*seg(a,36.,.3)*.6;
  add+=S*k;
  float tick=ring(r,1.52,.055)*step(fract(a/6.2831853*9.+seed*9.),.12)*step(.5,fract(sin(floor(a/6.2831853*9.+seed*9.)*12.99+seed*78.2)*437.5));
  add+=C*tick*.75*live*smoothstep(5.,9.,vPix);
 }else if(vType==4){ // miss\xE3o: c\xE1psula na cor do estado
  vec2 q=mat2(.8192,-.5736,.5736,.8192)*p; float d=box(q,vec2(1.15,.42),.42);
  body=vec4(S*.16,1.)*A(d); add+=S*(A(abs(d)-lw*.8)+A(box(q,vec2(.62*(st==6?1.:st==3?.62:.3),.13),.13))*.95+exp(-max(d,0.)*3.)*.24);
 }else if(vType==5){ // decis\xE3o
  float d=dia(p,1.25); body=vec4(uAccent*.14,1.)*A(d); add+=S*(A(abs(d)-lw)+A(dia(p,.5))+exp(-max(d,0.)*2.4)*.4);
 }else if(vType==6){ // documento: cristal
  float d=max(dia(p*vec2(1.25,.82),1.05),-9.); float f=p.x<0.?(p.y>0.?.95:.5):(p.y>0.?.68:.3);
  body=vec4(mix(C,vec3(1.),.45)*f,1.)*A(d); add+=C*exp(-max(d,0.)*3.)*.4;
  add+=mix(C,vec3(1.),.4)*(exp(-abs(p.x)*13.-abs(p.y)*1.5)+exp(-abs(p.y)*13.-abs(p.x)*2.2))*.28;
 }else if(vType==7){ // meta: marcador orbital
  add+=vec3(.86,.93,.95)*(ring(r,1.,lw*.6)*.8+ring(r,.34,lw)*.9+A(box(p-vec2(1.,0.),vec2(.16),.16))+exp(-r*2.)*.12);
 }else if(vType==8){ float d=box(p,vec2(.82),.22); body=vec4(C*.14,1.)*A(d); add+=C*(A(abs(d)-lw*.8)+A(box(p,vec2(.26),.08))*.8);
 }else if(vType==1){ add+=vec3(.8,.88,.9)*(ring(r,1.,lw*.6)*seg(a,4.,.7)*.6+exp(-r*r*9.)*.5);
 }else{ float d=box(p,vec2(.7,.86),.16); body=vec4(C*.2,1.)*A(d); add+=mix(C,S,.5)*(A(abs(d)-lw*.8)+exp(-max(d,0.)*3.)*.2); }
 float R=vType==0?2.2:vType==2?2.9:vType==3?1.9:1.95;
 if(hi>.01)add+=mix(vec3(.92,.98,1.),uAccent,.0)*ring(r,R,lw*.8)*seg(a+.785,4.,.5)*hi;   // sele\xE7\xE3o
 if(pulse>0.){float k=1.-pulse;add+=S*ring(r,1.2+k*2.4,.03+.1*pulse)*pulse;}               // mudan\xE7a registrada
 float ext=vType==0?6.5:vType==2?3.4:4.; add*=smoothstep(ext,ext*.72,r);
 float al=vFx.x*vFog; o=vec4((body.rgb+add)*al,body.a*mix(1.,al,.9)*step(.02,al));
}`,bu=`
in vec4 aE; in vec4 aS; in vec3 aW; // origem,destino,tipo,semente | alfa,progresso,realce,cauda | largura,voo,semantico
uniform vec2 uRes; uniform vec3 uBend; uniform float uPx,uPR; ${vu}${cr}
out float vT,vSide,vA,vLen; flat out vec4 vE,vS; flat out vec3 vW; out vec3 vCol; flat out float vPer;
vec3 P(float t,vec3 a,vec3 b,vec3 c){float u=1.-t;return u*u*a+2.*u*t*c+t*t*b;}
void main(){
 vec3 a=T(uPos,aE.x).xyz,b=T(uPos,aE.y).xyz; float d=distance(a,b);
 vec3 m=(a+b)*.5; float sg=aE.w>.5?1.:-1.;
 vec3 sd=normalize(cross(b-a+1e-4,vec3(0.,1.,0.))+1e-5);
 vec3 c=m*(1.-uBend.y)+vec3(0.,1.,0.)*d*uBend.x+sd*sg*d*uBend.z*(.3+aE.w*.5);
 // passo do tra\xE7o quase constante na tela, em pot\xEAncias de 2: n\xE3o desliza ao aproximar
 float want=(aE.z>1.5?(aW.z>.5?13.:5.5):15.)*uPR, ppw=uPx/max(1.,-(viewMatrix*vec4(m,1.)).z); vPer=exp2(floor(log2(want/ppw)+.5));
 float t0=0.,t1=1.; if(aW.y>.5){t1=clamp(aS.y,0.,1.);t0=max(0.,aS.y-aS.w);t0=min(t0,1.);}
 float t=mix(t0,t1,position.x); vec3 w=P(t,a,b,c),w2=P(t+.01,a,b,c);
 vec4 p=projectionMatrix*viewMatrix*vec4(w,1.),q=projectionMatrix*viewMatrix*vec4(w2,1.);
 vec2 dir=normalize((q.xy/q.w-p.xy/p.w)*uRes+1e-5),nrm=vec2(-dir.y,dir.x);
 float wpx=aW.x*(1.+aS.z*.8); float half_=wpx*.5+1.; if(aW.y>.5)half_*=mix(.3,1.,position.x);
 p.xy+=nrm*position.y*half_*2./uRes*p.w; gl_Position=p;
 vT=position.x; vSide=position.y*half_; vLen=d*1.08; vE=aE;vS=aS;vW=aW; vA=aS.x*fogf(-(viewMatrix*vec4(w,1.)).z);
 vec3 ca=T(uCol,aE.x).rgb,cb=T(uCol,aE.y).rgb; vCol=aW.y>.5?T(uSta,aW.z).rgb:mix(ca,cb,smoothstep(.15,.85,t));
 if(aS.x<.004||p.w<.1)gl_Position=vec4(2.,2.,2.,1.);
}`,Mu=`
precision highp float; in float vT,vSide,vA,vLen; flat in vec4 vE,vS; flat in vec3 vW; in vec3 vCol; flat in float vPer; out vec4 o;
void main(){
 float hw=vW.x*(1.+vS.z*.8)*.5; float cov=clamp(hw+.5-abs(vSide),0.,1.)*min(1.,vW.x);
 float k=1.; int ty=int(vE.z+.5); vec3 c=mix(vCol,vec3(.93,.98,1.),vS.z*.45);
 if(vW.y>.5){k=pow(vT,1.7);c=mix(vCol,vec3(1.),pow(vT,9.)*.7);k*=1.5*smoothstep(1.3,1.,vS.y)*smoothstep(1.,.955,vT);}
 else{ float s=vT*vLen;
  if(ty==1){float f=fract(s/vPer);k=smoothstep(0.,.62,f)*step(f,.66)*1.35;}  // tracejada que clareia no sentido do destino
  else if(ty==2){float f=abs(fract(s/vPer)-.5);k=smoothstep(.3,.2,f)*(vW.z>.5?.6:1.);}
  k*=smoothstep(0.,.05,vT)*smoothstep(1.,.95,vT);}
 o=vec4(c*cov*k*vA,0.);
}`,Su=`
in vec3 aNext; in vec3 aM; in vec3 aCol; uniform vec2 uRes; uniform float uFade; ${cr}
out float vS,vA; out vec3 vC; out float vD; flat out float vW;
void main(){ mat4 m=projectionMatrix*modelViewMatrix; vec4 p=m*vec4(position,1.),q=m*vec4(aNext,1.);
 vec2 d=normalize((q.xy/q.w-p.xy/p.w)*uRes+1e-5)*(aM.x<0.?1.:1.); vec2 n=vec2(-d.y,d.x)*sign(aM.x);
 float hw=abs(aM.x)*.5+1.; p.xy+=n*hw*2./uRes*p.w; gl_Position=p; vS=sign(aM.x)*hw; vW=abs(aM.x);
 vA=aM.y*uFade*fogf(-(modelViewMatrix*vec4(position,1.)).z); vC=aCol; vD=aM.z; if(p.w<.1)gl_Position=vec4(2.,2.,2.,1.); }`,wu=`precision highp float; in float vS,vA,vD; in vec3 vC; flat in float vW; out vec4 o;
void main(){ float c=clamp(vW*.5+.5-abs(vS),0.,1.)*min(1.,vW); if(vD>=0.)c*=step(fract(vD),.5); o=vec4(vC*c*vA,0.); }`,Au="out vec3 vW; void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",Eu=`
precision highp float; in vec3 vW; out vec4 o; uniform vec4 uReg[24]; uniform vec4 uRegC[24]; uniform int uN; uniform float uFade,uTime; uniform vec3 uCore; uniform vec3 uAccent;
${tc}${cr}
void main(){
 vec2 q=vW.xz; vec2 wq=q+(vec2(fbm(vec3(q*.075,3.)),fbm(vec3(q*.075,9.)))-.47)*9.;
 float b1=1e3,b2=1e3,r1=1.; vec4 c1=vec4(0.); float un=0.;
 for(int i=0;i<24;i++){ if(i>=uN)break; float s=length(wq-uReg[i].xy)/uReg[i].z;
  if(s<b1){b2=b1;b1=s;c1=uRegC[i];r1=uReg[i].z;}else if(s<b2)b2=s; }
 float px=fwidth(b1)+1e-5; float gap=(b2-b1);
 float inside=smoothstep(1.+px,1.-px,b1); float e=min((1.-b1),gap*.5-.018); // dist\xE2ncia at\xE9 a borda
 float in2=smoothstep(0.,px,e);
 float line=smoothstep(px*1.5,px*.3,abs(e-px)); float glow=exp(-max(e,0.)*13.)*in2; float outer=exp(-max(b1-1.,0.)*20.)*(1.-inside);
 float neb=fbm(vec3(q*.11,1.7)),neb2=fbm(vec3(q*.34+neb*3.,5.));
 float iso=abs(fract(b1*7.+neb*1.3)-.5); float isol=smoothstep(.5-fwidth(b1*7.+neb*1.3)*1.2,.5,iso)*.055*in2;
 vec3 col=c1.rgb*(in2*(.03+.42*smoothstep(.3,.74,neb)*neb2*(1.2-b1*.55))+line*.52+glow*.17+outer*.05+isol)*c1.a;
 float rc=length((q-uCore.xz)); col+=uAccent*vec3(1.,.72,.42)*exp(-rc*.2)*.15;
 float rr=length(q); float grid=0.; for(int k=0;k<4;k++){float R=34.+float(k)*22.;float d=abs(length(q*vec2(.72,1.))-R);grid+=smoothstep(fwidth(rr)*1.3,0.,d)*.05;}
 col+=vec3(.45,.68,.75)*grid*(1.-in2);
 float ed=smoothstep(200.,130.,rr); o=vec4(col*uFade*ed*fogf(distance(cameraPosition,vW)),0.);
}`,Tu="in float aFold,aPart; in vec3 aColor; out vec3 vN,vV,vC,vO; out float vF,vP; void main(){ vec4 mv=modelViewMatrix*vec4(position,1.); vN=normalMatrix*normal; vV=-mv.xyz; vC=aColor; vF=aFold; vP=aPart; vO=position; gl_Position=projectionMatrix*mv; }",Ru=`precision highp float; in vec3 vN,vV,vC,vO; in float vF,vP; uniform float uFade,uTime,uBack; out vec4 o;
void main(){ vec3 n=normalize(vN),v=normalize(vV); if(dot(n,v)<0.)n=-n; float nd=dot(n,v); float fr=pow(1.-nd,3.2);
 float fw=fwidth(vF)+.02; float ridge=smoothstep(.3,1.,vF); float shore=exp(-pow((vF-.42)/(.13+fw),2.)); // contorno de cada giro
 float l=pow(clamp(dot(n,normalize(vec3(-.35,.75,.55))),0.,1.),1.5); float sp=pow(clamp(dot(n,normalize(vec3(-.25,.7,.67))),0.,1.),22.);
 float i=fr*.5+shore*.26*(.35+l)+ridge*(.03+l*.15)+sp*ridge*.2; i*=vP>.5?.55:1.; i*=mix(1.,.13,uBack);
 vec3 c=mix(vC,vec3(.78,.94,1.),.1+.35*fr+.3*sp); o=vec4(c*i*uFade,0.); }`,Cu=`in vec4 aC; uniform float uPx,uFade,uTime,uPR; out vec3 vC; out float vA; ${cr}
void main(){ vec4 mv=modelViewMatrix*vec4(position*1.012,1.); gl_Position=projectionMatrix*mv; float s=.05+.09*fract(aC.a*7.3); float px=s*uPx/-mv.z; gl_PointSize=clamp(px*2.,1.2*uPR,6.*uPR); vA=min(1.,px/(.6*uPR))*fogf(-mv.z)*uFade*(.35+.65*fract(aC.a*3.7)); vC=aC.rgb; }`,Pu="precision highp float; in vec3 vC; in float vA; out vec4 o; void main(){ float r=length(gl_PointCoord-.5)*2.; o=vec4(vC*exp(-r*r*3.)*vA*.95,0.); }",Iu="out vec3 vD; void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",Lu=`precision highp float; in vec3 vD; uniform sampler2D uMap; uniform vec3 uBg; out vec4 o;
void main(){ vec3 d=normalize(vD); vec2 uv=vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/3.1415927+.5); o=vec4(uBg+textureLod(uMap,uv,0.).rgb,1.);} `,Du=`precision highp float; in vec2 vUv; out vec4 o; ${tc}
void main(){ float a=(vUv.x-.5)*6.2831853,b=(vUv.y-.5)*3.1415927; vec3 d=vec3(cos(b)*cos(a),sin(b),cos(b)*sin(a));
 float w=fbm(d*2.1+3.); float n=fbm(d*3.+w*2.4),m=fbm(d*5.5-w*2.+11.); float band=exp(-pow((d.y+.22*sin(a*1.+1.))*2.4,2.));
 vec3 c=vec3(.012,.05,.062)*smoothstep(.35,.85,n)*1.5+vec3(.045,.026,.075)*smoothstep(.45,.9,m)*band*1.2+vec3(.008,.03,.04)*band;
 c*=.25+.75*smoothstep(.2,.7,w); o=vec4(c,1.);} `,Nu="in vec2 aS; uniform float uPR; out float vA; out float vT; void main(){vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;gl_PointSize=(1.+aS.x*1.8)*uPR;vA=.12+.55*aS.x*aS.x;vT=aS.y;}",Fu="precision highp float; in float vA,vT; out vec4 o; void main(){float r=length(gl_PointCoord-.5)*2.;o=vec4(mix(vec3(.62,.82,.92),vec3(1.,.9,.8),vT)*smoothstep(1.,.2,r)*vA,0.);}",Uu=`precision highp float; in vec2 vUv; uniform sampler2D tDiffuse; uniform float uSeed,uOn; out vec4 o;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ vec3 c=texture(tDiffuse,vUv).rgb; c=max(c,0.); float L=max(c.r,max(c.g,c.b)); // comprime altas luzes sem lavar a cor
 float k=L<.62?L:.62+.38*(1.-exp(-(L-.62)/.55)); c*=k/max(L,1e-4); c=mix(c,vec3(k),smoothstep(1.,3.2,L)*.7);
 vec2 q=vUv-.5; c*=1.-dot(q,q)*.62; c+=(h(gl_FragCoord.xy+uSeed)-.5)/200.; o=vec4(c,1.);} `,ec="out vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";var ba=class{constructor(t=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let e=0;e<256;e++)this.p[e]=Math.floor(t.random()*256);this.perm=[];for(let e=0;e<512;e++)this.perm[e]=this.p[e&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(t,e){let i,n,r,o=.5*(Math.sqrt(3)-1),a=(t+e)*o,l=Math.floor(t+a),c=Math.floor(e+a),h=(3-Math.sqrt(3))/6,p=(l+c)*h,d=l-p,u=c-p,m=t-d,v=e-u,f,g;m>v?(f=1,g=0):(f=0,g=1);let S=m-f+h,R=v-g+h,A=m-1+2*h,w=v-1+2*h,y=l&255,x=c&255,M=this.perm[y+this.perm[x]]%12,C=this.perm[y+f+this.perm[x+g]]%12,T=this.perm[y+1+this.perm[x+1]]%12,N=.5-m*m-v*v;N<0?i=0:(N*=N,i=N*N*this._dot(this.grad3[M],m,v));let O=.5-S*S-R*R;O<0?n=0:(O*=O,n=O*O*this._dot(this.grad3[C],S,R));let L=.5-A*A-w*w;return L<0?r=0:(L*=L,r=L*L*this._dot(this.grad3[T],A,w)),70*(i+n+r)}noise3d(t,e,i){let n,r,o,a,c=(t+e+i)*.3333333333333333,h=Math.floor(t+c),p=Math.floor(e+c),d=Math.floor(i+c),u=1/6,m=(h+p+d)*u,v=h-m,f=p-m,g=d-m,S=t-v,R=e-f,A=i-g,w,y,x,M,C,T;S>=R?R>=A?(w=1,y=0,x=0,M=1,C=1,T=0):S>=A?(w=1,y=0,x=0,M=1,C=0,T=1):(w=0,y=0,x=1,M=1,C=0,T=1):R<A?(w=0,y=0,x=1,M=0,C=1,T=1):S<A?(w=0,y=1,x=0,M=0,C=1,T=1):(w=0,y=1,x=0,M=1,C=1,T=0);let N=S-w+u,O=R-y+u,L=A-x+u,P=S-M+2*u,B=R-C+2*u,X=A-T+2*u,z=S-1+3*u,G=R-1+3*u,k=A-1+3*u,K=h&255,nt=p&255,ut=d&255,At=this.perm[K+this.perm[nt+this.perm[ut]]]%12,Z=this.perm[K+w+this.perm[nt+y+this.perm[ut+x]]]%12,st=this.perm[K+M+this.perm[nt+C+this.perm[ut+T]]]%12,dt=this.perm[K+1+this.perm[nt+1+this.perm[ut+1]]]%12,_t=.6-S*S-R*R-A*A;_t<0?n=0:(_t*=_t,n=_t*_t*this._dot3(this.grad3[At],S,R,A));let lt=.6-N*N-O*O-L*L;lt<0?r=0:(lt*=lt,r=lt*lt*this._dot3(this.grad3[Z],N,O,L));let Rt=.6-P*P-B*B-X*X;Rt<0?o=0:(Rt*=Rt,o=Rt*Rt*this._dot3(this.grad3[st],P,B,X));let $t=.6-z*z-G*G-k*k;return $t<0?a=0:($t*=$t,a=$t*$t*this._dot3(this.grad3[dt],z,G,k)),32*(n+r+o+a)}noise4d(t,e,i,n){let r=this.grad4,o=this.simplex,a=this.perm,l=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,h,p,d,u,m,v=(t+e+i+n)*l,f=Math.floor(t+v),g=Math.floor(e+v),S=Math.floor(i+v),R=Math.floor(n+v),A=(f+g+S+R)*c,w=f-A,y=g-A,x=S-A,M=R-A,C=t-w,T=e-y,N=i-x,O=n-M,L=C>T?32:0,P=C>N?16:0,B=T>N?8:0,X=C>O?4:0,z=T>O?2:0,G=N>O?1:0,k=L+P+B+X+z+G,K=o[k][0]>=3?1:0,nt=o[k][1]>=3?1:0,ut=o[k][2]>=3?1:0,At=o[k][3]>=3?1:0,Z=o[k][0]>=2?1:0,st=o[k][1]>=2?1:0,dt=o[k][2]>=2?1:0,_t=o[k][3]>=2?1:0,lt=o[k][0]>=1?1:0,Rt=o[k][1]>=1?1:0,$t=o[k][2]>=1?1:0,It=o[k][3]>=1?1:0,Zt=C-K+c,ee=T-nt+c,kt=N-ut+c,ve=O-At+c,ae=C-Z+2*c,De=T-st+2*c,ie=N-dt+2*c,Ge=O-_t+2*c,ye=C-lt+3*c,Pe=T-Rt+3*c,Ne=N-$t+3*c,Fe=O-It+3*c,F=C-1+4*c,Ue=T-1+4*c,ne=N-1+4*c,se=O-1+4*c,ct=f&255,ce=g&255,Ct=S&255,Lt=R&255,E=a[ct+a[ce+a[Ct+a[Lt]]]]%32,_=a[ct+K+a[ce+nt+a[Ct+ut+a[Lt+At]]]]%32,V=a[ct+Z+a[ce+st+a[Ct+dt+a[Lt+_t]]]]%32,tt=a[ct+lt+a[ce+Rt+a[Ct+$t+a[Lt+It]]]]%32,$=a[ct+1+a[ce+1+a[Ct+1+a[Lt+1]]]]%32,rt=.6-C*C-T*T-N*N-O*O;rt<0?h=0:(rt*=rt,h=rt*rt*this._dot4(r[E],C,T,N,O));let ht=.6-Zt*Zt-ee*ee-kt*kt-ve*ve;ht<0?p=0:(ht*=ht,p=ht*ht*this._dot4(r[_],Zt,ee,kt,ve));let J=.6-ae*ae-De*De-ie*ie-Ge*Ge;J<0?d=0:(J*=J,d=J*J*this._dot4(r[V],ae,De,ie,Ge));let Q=.6-ye*ye-Pe*Pe-Ne*Ne-Fe*Fe;Q<0?u=0:(Q*=Q,u=Q*Q*this._dot4(r[tt],ye,Pe,Ne,Fe));let ot=.6-F*F-Ue*Ue-ne*ne-se*se;return ot<0?m=0:(ot*=ot,m=ot*ot*this._dot4(r[$],F,Ue,ne,se)),27*(h+p+d+u+m)}_dot(t,e,i){return t[0]*e+t[1]*i}_dot3(t,e,i,n){return t[0]*e+t[1]*i+t[2]*n}_dot4(t,e,i,n,r){return t[0]*e+t[1]*i+t[2]*n+t[3]*r}};var ic=27,ox={random:()=>(ic=ic*16807%2147483647,ic/2147483647)},hr=new ba(ox),ai=34,un=(s,t,e)=>{let i=Math.min(1,Math.max(0,(e-s)/(t-s)));return i*i*(3-2*i)};function Ma(s,t,e,i,n={}){let r=s*.6,o=t*.8,a=e*1.14,l=r*i<0;r*=1-.2*un(.35,1.1,a)-.12*un(-.5,-1.1,a),o*=1-.14*un(-.4,-1.1,a)-.1*un(.55,1.1,a),o<-.3&&(o=-.3+(o+.3)*.52);let c=Math.exp(-((o+.42)**2)/.05-(a-.18)**2/.24);l||(r+=i*.1*c,o-=.13*c);let h=o+.17-.2*(a-.1)*-1,p=l?0:Math.exp(-(h*h)/.0022)*un(-.55,-.2,a)*(1-un(.5,.75,a));l&&(r*=.3);let d=hr.noise3d(r*2.1+i*7,o*2.1,a*2.1)*.2,u=hr.noise3d(r*2.1,o*2.1+9,a*2.1)*.2,m=Math.abs(hr.noise3d((r+d)*3.1+i*3,(o+u)*3.1,a*2.7)),v=Math.abs(hr.noise3d((r+u)*5.6,(o+d)*5.6+i,a*5)),f=Math.min(un(0,.34,m),.3+.7*un(0,.3,v));f=Math.min(f,1-p);let g=1-.062*(1-f)*(1-f);return n.x=(r*g+i*.33)*ai,n.y=(o*g+.08)*ai,n.z=a*g*ai,n.fold=f,n}function Ou(s=1){let t=[],e=[],i=[],n=[],r=Math.round(230*s),o=Math.round(170*s),a={};for(let p of[-1,1]){let d=t.length/3;for(let u=0;u<=o;u++)for(let m=0;m<=r;m++){let v=u/o*Math.PI,f=m/r*Math.PI*2;Ma(Math.sin(v)*Math.cos(f),Math.sin(v)*Math.sin(f),Math.cos(v),p,a),t.push(a.x,a.y,a.z),e.push(a.fold),n.push(0)}for(let u=0;u<o;u++)for(let m=0;m<r;m++){let v=d+u*(r+1)+m,f=v+r+1;i.push(v,f,v+1,f,f+1,v+1)}}let l=Math.round(110*s),c=Math.round(80*s);for(let p of[-1,1]){let d=t.length/3;for(let u=0;u<=c;u++)for(let m=0;m<=l;m++){let v=u/c*Math.PI,f=m/l*Math.PI*2,g=Math.sin(v)*Math.cos(f),S=Math.cos(v),R=Math.sin(v)*Math.sin(f),A=.5+.5*Math.cos(S*34+R*5+hr.noise3d(g*2,S*2,R*2)*1.6),w=1-.06*(1-A);t.push((g*.33*w+p*.24)*ai,(S*.225*w-.52)*ai,(R*.33*w-.66)*ai),e.push(A),n.push(1)}for(let u=0;u<c;u++)for(let m=0;m<l;m++){let v=d+u*(l+1)+m,f=v+l+1;i.push(v,f,v+1,f,f+1,v+1)}}{let p=t.length/3,d=40,u=24;for(let m=0;m<=u;m++)for(let v=0;v<=d;v++){let f=m/u,g=v/d*Math.PI*2,S=.13-.05*f+.03*Math.exp(-((f-.25)**2)/.02);t.push(Math.cos(g)*S*ai,(-.32-f*.68)*ai,(Math.sin(g)*S-.2-f*.17)*ai),e.push(.6*(1-f)),n.push(1)}for(let m=0;m<u;m++)for(let v=0;v<d;v++){let f=p+m*(d+1)+v,g=f+d+1;i.push(f,f+1,g,g,f+1,g+1)}}let h=new we;return h.setAttribute("position",new te(t,3)),h.setAttribute("aFold",new te(e,1)),h.setAttribute("aPart",new te(n,1)),h.setAttribute("aColor",new te(new Float32Array(t.length),3)),h.setIndex(i),h.computeVertexNormals(),h}var Sa=[[[-.55,.35,.75],-1],[[.55,.35,.75],1],[[.62,.72,.05],1],[[-.62,.72,.05],-1],[[-.85,-.42,.2],-1],[[.85,-.42,.2],1],[[.55,.42,-.72],1],[[-.55,.42,-.72],-1],[[.3,-.05,.98],1],[[-.3,-.05,.98],-1],[[.45,-.25,-.88],1],[[-.45,-.25,-.88],-1]];var Le=Math.PI*2,ax=Math.PI*(3-Math.sqrt(5)),Ln={orchestrator:2.3,project:.9,department:1,agent:.62,mission:.42,decision:.55,document:.24,goal:.5,tool:.42,content:.34,result:.34};function Bu(s,t,e,i){let n=t.length,r=new Map(t.map((w,y)=>[w,y])),o=new Float32Array(n*4),a={view:e,pos:o,regions:[],orbits:[],update:null},l=t.map(w=>s.nodes.get(w)),c=l.filter(w=>w.type==="department"),h=l.filter(w=>w.type==="project"),p=(w,y,x,M,C)=>{let T=r.get(w);T!==void 0&&(o[T*4]=y,o[T*4+1]=x,o[T*4+2]=M,o[T*4+3]=C??Ln[s.nodes.get(w).type])},d=w=>{let y=r.get(w);return y===void 0?null:[o[y*4],o[y*4+1],o[y*4+2]]},u=(w,y)=>(s.children.get(w)||[]).map(x=>s.nodes.get(x)).filter(x=>x&&r.has(x.id)&&(!y||x.type===y)),m=new Set,v=(w,...y)=>{p(w,...y),m.add(w)},f=(w,y)=>{let x=new Map;for(let M of l){if(m.has(M.id))continue;let C=M.assigneeId&&r.has(M.assigneeId)?M.assigneeId:null;if(!C)continue;let T=x.get(C)||0;x.set(C,T+1);let N=d(C),O=qt(C)*Le+T*2.2+.7;v(M.id,N[0]+Math.cos(O)*w,N[1]+y(T),N[2]+Math.sin(O)*w)}},g=w=>{for(let y of l)m.has(y.id)||w(y)};if(e==="operacao"){let w=i==="tall"?.8:i==="square"?1.05:1.62,y=i==="tall"?1.3:i==="square"?1:.86,x=P=>9+Math.sqrt((s.children.get(P.id)||[]).length)*1.45,M=h[0]?.id,C=[],T=P=>{let B=h.findIndex(X=>X.id===P.parentId);return B<0?0:B},N=c.filter(P=>T(P)===0),O=c.filter(P=>T(P)!==0);N.forEach((P,B)=>{let X=-2.2+B/Math.max(1,N.length)*Le+(qt(P.id)-.5)*.3,z=27+B%2*8+(qt(P.id+"r")-.5)*5;C.push({d:P,x:Math.cos(X)*z*w,z:Math.sin(X)*z*y,r:x(P)})}),O.forEach((P,B)=>{let X=T(P),z=(i==="tall"?1.35:i==="square"?.7:.12)+(X-1)*1.1,G=i==="tall"?62:47;C.push({d:P,x:Math.cos(z)*G*w+(i==="tall"?B%2?14:-14:B%2*4),z:Math.sin(z)*G*y+(i==="tall"?0:B%2?13:-13),r:x(P)})});let L={x:-3,z:1,r:10,fixed:!0};C.push(L);for(let P=0;P<160;P++)for(let B=0;B<C.length;B++)for(let X=B+1;X<C.length;X++){let z=C[B],G=C[X],k=G.x-z.x,K=G.z-z.z,nt=Math.hypot(k,K)||.01,ut=z.d&&G.d&&z.d.parentId!==G.d.parentId?9:.6,At=z.r+G.r+ut;if(nt<At){let Z=(At-nt)/nt/2;k*=Z,K*=Z,z.fixed||(z.x-=k*(G.fixed?2:1),z.z-=K*(G.fixed?2:1)),G.fixed||(G.x+=k*(z.fixed?2:1),G.z+=K*(z.fixed?2:1))}}l.filter(P=>P.type==="orchestrator").forEach((P,B)=>v(P.id,L.x+B*9,5.4,L.z));for(let P of C){if(!P.d)continue;let{d:B}=P,X=(qt(B.id+"h")-.3)*2.4;Array.isArray(B.position)&&B.position.length===3&&B.position.every(Number.isFinite)&&(P.x=B.position[0],P.z=B.position[2]),v(B.id,P.x,0,P.z),a.regions.push({id:B.id,x:P.x,z:P.z,y:0,r:P.r,g:T(B)});let z=u(B.id,"agent"),G=Math.PI/2+Math.PI/Math.max(1,z.length);z.forEach((At,Z)=>{let st=G+Z/z.length*Le,dt=z.length>1?P.r*.4:0;v(At.id,P.x+Math.cos(st)*dt,1.6+X*.4,P.z+Math.sin(st)*dt)});let k=u(B.id).filter(At=>At.type!=="agent"&&At.type!=="department");k.sort((At,Z)=>At.type.localeCompare(Z.type)||String(At.tags?.[0]||"").localeCompare(String(Z.tags?.[0]||""))||At.label.localeCompare(Z.label,"pt"));let K=Math.max(6,Math.floor(Le*P.r*.84/4.6)),nt=k.length>K,ut=nt?Math.ceil(k.length*.58):k.length;k.forEach((At,Z)=>{let st=Z>=ut,dt=st?k.length-ut:ut,_t=st?Z-ut:Z,lt=-Math.PI/2+(_t+(st?.5:0))/dt*Le,Rt=P.r*(st?.64:.86);v(At.id,P.x+Math.cos(lt)*Rt,-2.3,P.z+Math.sin(lt)*Rt)})}return h.forEach(P=>{let B=C.filter(X=>X.d?.parentId===P.id);P.id===M||!B.length?v(P.id,L.x,0,L.z+8):v(P.id,B.reduce((X,z)=>X+z.x,0)/B.length,0,Math.min(...B.map(X=>X.z-X.r))-3)}),f(2.7,P=>.9+P*.9),l.filter(P=>P.type==="goal"&&!m.has(P.id)).forEach((P,B)=>{let X=-.9+B*.75;v(P.id,L.x+Math.cos(X)*11.5,7.5,L.z+Math.sin(X)*9.5)}),g(P=>{let B=qt(P.id)*Le,X=74+qt(P.id+"r")*8;v(P.id,Math.cos(B)*X*w*.8,(qt(P.id+"y")-.5)*8,Math.sin(B)*X*y*.8)}),a}if(e==="orbital"){let w=[],y=(M,C,T,N,O,L,P,B,X)=>{let z=r.get(M);if(z===void 0)return;m.add(M),o[z*4+3]=X??Ln[l[z].type];let G=Math.cos(B),k=Math.sin(B),K=Math.cos(P),nt=Math.sin(P);return w.push({i:z,p:C===null?-1:r.get(C),c:T,r:N,a:O,w:L,u:[G,0,k],v:[-k*K,nt,G*K]}),w[w.length-1]};(h.length?h:[{id:null}]).forEach((M,C)=>{let T=c.filter(P=>M.id===null||P.parentId===M.id||C===0&&!P.parentId),N=l.find(P=>P.type==="orchestrator"&&(M.id===null||P.parentId===M.id))||(M.id?M:null),O=C===0?[0,0,0]:i==="tall"?[(C%2?1:-1)*16,6,-58-C*8]:[78+(C-1)*40,5,-26+(C-1)*30],L=C===0?1:.72;N&&y(N.id,null,O,0,0,0,0,0,(N.type==="orchestrator"?3.3:2.2)*(C===0?1:.9)),M.id&&N!==M&&y(M.id,null,[O[0],O[1]-9*L,O[2]],0,0,0,0,0,.6),T.forEach((P,B)=>{let X=(14+B*7.6)*L,z=.05+qt(P.id+"t")*.12,G=qt(P.id+"n")*Le,k=(s.children.get(P.id)||[]).length,K=(1.6+Math.sqrt(k)*.21)*L,nt=1.9+(B-6)*2.4-G,ut=y(P.id,null,O,X,nt,.05/Math.pow(X/14,1.5),z,G,K);a.orbits.push({c:O,r:X,u:ut.u,v:ut.v,id:P.id});let At=.35+qt(P.id+"rt")*.35,Z=qt(P.id+"rn")*Le;u(P.id,"agent").forEach((dt,_t,lt)=>y(dt.id,P.id,[0,0,0],K*(3.1+_t*.36),_t/lt.length*Le+qt(P.id)*6,.07,At*.5,Z,Ln.agent*.8*L));let st=u(P.id).filter(dt=>dt.type!=="agent");st.forEach((dt,_t)=>y(dt.id,P.id,[0,0,0],K*(1.65+.7*qt(dt.id+"r")),_t/st.length*Le,.05,At,Z,Ln[dt.type]*.66*L)),a.orbits.push({parent:P.id,c:[0,0,0],r:K*1.95,...A(Z,At),minor:!0})})});for(let M of l)!m.has(M.id)&&r.has(M.assigneeId)&&y(M.id,M.assigneeId,[0,0,0],1.25,qt(M.id)*Le,.12,.6,qt(M.id+"n")*Le,Ln[M.type]*.8);return l.filter(M=>M.type==="goal"&&!m.has(M.id)).forEach((M,C)=>y(M.id,null,[0,0,0],8.6,1.2+C*2.1,.03,.9,.4,.55)),g(M=>y(M.id,null,[0,0,0],74+qt(M.id)*6,qt(M.id+"a")*Le,.004,.1,1,Ln[M.type])),a.update=M=>{for(let C of w){let T=C.a+C.w*M,N=Math.cos(T)*C.r,O=Math.sin(T)*C.r,L=C.i*4,P=C.p;o[L]=C.c[0]+C.u[0]*N+C.v[0]*O+(P>=0?o[P*4]:0),o[L+1]=C.c[1]+C.u[1]*N+C.v[1]*O+(P>=0?o[P*4+1]:0),o[L+2]=C.c[2]+C.u[2]*N+C.v[2]*O+(P>=0?o[P*4+2]:0)}},a.update(0),a}let S={},R=w=>{let y=Math.hypot(...w)||1;return w.map(x=>x/y)};return l.filter(w=>w.type==="orchestrator").forEach((w,y)=>v(w.id,0,1.5-y*5,0,2)),c.forEach((w,y)=>{let x,M;if(y<Sa.length)x=R(Sa[y][0]),M=Sa[y][1];else{let G=1-2*(y*.618%1),k=y*ax;x=R([Math.cos(k)*Math.sqrt(1-G*G),G,Math.sin(k)*Math.sqrt(1-G*G)]),M=x[0]<0?-1:1}Ma(...x,M,S);let C=[S.x,S.y,S.z],T=M*.33*ai,N=(G,k)=>[T*.8+(G[0]-T*.8)*k,G[1]*k,G[2]*k];v(w.id,...N(C,.7),.9),a.regions.push({id:w.id,x:C[0],y:C[1],z:C[2],r:14,side:M});let O=R(Math.abs(x[1])<.9?[x[2],0,-x[0]]:[1,0,0]),L=[x[1]*O[2]-x[2]*O[1],x[2]*O[0]-x[0]*O[2],x[0]*O[1]-x[1]*O[0]],P=(G,k)=>{let K=R([0,1,2].map(nt=>x[nt]+(O[nt]*Math.cos(G)+L[nt]*Math.sin(G))*k));return K[0]*M<.12&&(K[0]=M*(.12+Math.abs(K[0])*.5)),Ma(...R(K),M,S),[S.x,S.y,S.z]},B=u(w.id,"agent"),X=qt(w.id)*Le;B.forEach((G,k)=>v(G.id,...N(P(X+k/B.length*Le,.34),.84),.55));let z=u(w.id).filter(G=>G.type!=="agent").sort((G,k)=>String(G.tags?.at(-1)).localeCompare(String(k.tags?.at(-1)))||(G.id<k.id?-1:1));z.forEach((G,k)=>v(G.id,...N(P(X+k/z.length*Le,.2+.5*Math.sqrt(qt(G.id+"m"))),1.02),Ln[G.type]*1.2))}),h.forEach((w,y)=>v(w.id,0,-.62*ai-y*5,6,.6)),f(1.5,w=>.7+w*.6),l.filter(w=>w.type==="goal"&&!m.has(w.id)).forEach((w,y)=>v(w.id,(y%2?1:-1)*5,7,4-y*2)),g(w=>{let y=1-2*qt(w.id),x=qt(w.id+"a")*Le,M=ai*1.45;v(w.id,Math.cos(x)*Math.sqrt(1-y*y)*M,y*M,Math.sin(x)*Math.sqrt(1-y*y)*M)}),a;function A(w,y){let x=Math.cos(w),M=Math.sin(w),C=Math.cos(y),T=Math.sin(y);return{u:[x,0,M],v:[-M*C,T,x*C]}}}var Aa=nr,Ms=34,ur=24,wa=36,zu={operacao:[.17,0,.1],orbital:[.12,0,.12],memoria:[.02,.42,.06]},lx={transparent:!0,depthWrite:!1,depthTest:!1,glslVersion:Aa,blending:Mo,blendSrc:ds,blendDst:ds,blendSrcAlpha:So,blendDstAlpha:ds},ku=(s,t,e)=>{let i=Math.min(1,Math.max(0,(e-s)/(t-s)));return i*i*(3-2*i)},nc=s=>s<.5?4*s*s*s:1-Math.pow(-2*s+2,3)/2,Ea=class{constructor(t,e,i){this.host=t,this.store=e,this.opts=i,this.view=i.view,this.time=0,this.sel=null,this.hover=null,this.filter={},this.inset={l:0,r:0,t:0,b:0},this.w={operacao:0,orbital:0,memoria:0},this.w[this.view]=1,this.reduced=!!i.reducedMotion,this.ambient=!1,this.ids=[],this.idx=new Map,this.n=0,this.links=[],this.flights=[],this.disposables=[],this.listeners=[],this.stats={fps:0,ratio:1};let n=this.renderer=new fa({antialias:!1,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!!i.preserve});n.autoClear=!1,n.outputColorSpace=Mn,n.toneMapping=hi,this.canvas=n.domElement,this.canvas.className="d27v-canvas",this.canvas.tabIndex=0,this.canvas.setAttribute("role","application"),this.canvas.setAttribute("aria-label","Mapa 3D. Setas giram, mais e menos aproximam, W A S D deslocam, Esc limpa a sele\xE7\xE3o. A lista 2D traz o mesmo conte\xFAdo em texto."),t.appendChild(this.canvas),this.scene=new is,this.cam=new qe(Ms,1,.5,1600),this.ctl=new xa(this.cam,this.canvas),Object.assign(this.ctl,{enableDamping:!0,dampingFactor:.07,rotateSpeed:.55,zoomSpeed:.9,panSpeed:.8,zoomToCursor:!0,minDistance:6,maxDistance:420,minPolarAngle:.03,maxPolarAngle:Math.PI-.03}),this.ctl.addEventListener("start",()=>{this.fly=null,this.follow=null,this.touched=!0});let r=new U(...fi(i.accent));this.u={uRes:{value:new wt(1,1)},uPx:{value:1},uMinPx:{value:2.4},uTime:{value:0},uFog:{value:new wt(80,300)},uPR:{value:1},uAccent:{value:r},uPos:{value:null},uCol:{value:null},uSta:{value:null},uFx:{value:null},uBend:{value:new U(...zu[this.view])},uOrb:{value:this.w.orbital},uSun:{value:new U},uCore:{value:new U}},this.buildSky(),this.buildRegions(),this.buildLinks(1),this.buildCore(),this.buildComposer(),this.on(this.canvas,"webglcontextlost",o=>{o.preventDefault(),this.lost=!0,i.onLost?.()})}on(t,e,i,n){t.addEventListener(e,i,n),this.listeners.push(()=>t.removeEventListener(e,i,n))}mat(t){let e=new pe({...lx,...t,uniforms:{...this.u,...t.uniforms||{}}});return this.disposables.push(e),e}mesh(t,e,i){let n=new Ve(t,e);return n.frustumCulled=!1,n.renderOrder=i,this.scene.add(n),n}buildSky(){let t=new xe(1024,512,{type:Me,depthBuffer:!1});t.texture.wrapS=Qn;let e=new pe({glslVersion:Aa,vertexShader:ec,fragmentShader:Du,depthTest:!1}),i=new Ve(new tn(2,2),e),n=new is;n.add(i),this.renderer.setRenderTarget(t),this.renderer.render(n,new En),this.renderer.setRenderTarget(null),e.dispose(),i.geometry.dispose(),this.disposables.push(t);let r=new U(...fi(this.opts.background));this.mesh(new Hs(1,48,24),new pe({glslVersion:Aa,vertexShader:Iu,fragmentShader:Lu,uniforms:{uMap:{value:t.texture},uBg:{value:r}},side:Ye,depthTest:!1,depthWrite:!1}),0);let o=[],a=[];for(let h=0;h<2600;h++){let p=1-2*qt("sy"+h),d=qt("st"+h)*6.2832,u=Math.sqrt(1-p*p);o.push(Math.cos(d)*u,p,Math.sin(d)*u),a.push(Math.pow(qt("sz"+h),5),qt("sc"+h))}let l=new we;l.setAttribute("position",new te(o,3)),l.setAttribute("aS",new te(a,2));let c=new rs(l,this.mat({vertexShader:Nu,fragmentShader:Fu}));c.frustumCulled=!1,c.renderOrder=1,this.scene.add(c)}buildRegions(){let t=()=>Array.from({length:24},()=>new oe);this.regU={uReg:{value:t()},uRegC:{value:t()},uN:{value:0},uFade:{value:1}};let e=new tn(420,420);e.rotateX(-Math.PI/2),this.regMesh=this.mesh(e,this.mat({vertexShader:Au,fragmentShader:Eu,side:Ye,uniforms:this.regU}),2),this.regMesh.position.y=-3}buildLinks(t){this.linkMesh&&(this.scene.remove(this.linkMesh),this.linkMesh.geometry.dispose());let e=new ls,i=[],n=[];for(let o=0;o<=wa;o++)i.push(o/wa,-1,0,o/wa,1,0);for(let o=0;o<wa;o++){let a=o*2;n.push(a,a+1,a+2,a+1,a+3,a+2)}e.setAttribute("position",new te(i,3)),e.setIndex(n),this.linkCap=t;let r=(o,a)=>{let l=new ss(new Float32Array(t*a),a);return l.setUsage(aa),e.setAttribute(o,l),l};this.aE=r("aE",4),this.aS=r("aS",4),this.aW=r("aW",3),e.instanceCount=0,this.linkMat||=this.mat({vertexShader:bu,fragmentShader:Mu,side:Ye}),this.linkMesh=this.mesh(e,this.linkMat,6)}lineGeo(t){let e=[],i=[],n=[],r=[],o=[];for(let c of t){let h=e.length/3,p=c.pts.length,d=0;for(let u=0;u<p;u++){let m=c.pts[u],v=u<p-1?c.pts[u+1]:m.map((f,g)=>2*f-c.pts[u-1][g]);for(let f of[-1,1])e.push(...m),i.push(...v),n.push(f*c.w,c.fadeTo!==void 0?c.a+(c.fadeTo-c.a)*(u/(p-1)):c.a,c.dash?d:-1),r.push(...c.col);if(c.dash&&(d+=c.dash),u<p-1){let f=h+u*2;o.push(f,f+1,f+2,f+1,f+3,f+2)}}}let a=new we,l=(c,h)=>a.setAttribute(c,new te(h,3));return l("position",e),l("aNext",i),l("aM",n),l("aCol",r),a.setIndex(o),a}lineMat(t){return this.mat({vertexShader:Su,fragmentShader:wu,side:Ye,uniforms:{uFade:t}})}buildCore(){this.core=new Bi,this.scene.add(this.core),this.coreFade={value:1};let t=this.lineMat(this.coreFade),e=fi(this.opts.accent),i=[.75,.9,.96];this.gimbals=[2.05,2.75,3.5].map((n,r)=>{let a=[{pts:Array.from({length:163},(c,h)=>[Math.cos(h/162*6.28319)*n,0,Math.sin(h/162*6.28319)*n]),col:r===1?i:e,a:[.62,.3,.42][r],w:[1.6,1,1.3][r]}];for(let c=0;c<27;c++){let h=c/27*6.28319,p=c%9===0?.34:.14,d=Math.cos(h),u=Math.sin(h);a.push({pts:[[d*n,0,u*n],[d*(n+p),0,u*(n+p)]],col:r===1?i:e,a:c%9===0?.8:.42,w:1.2})}let l=new Ve(this.lineGeo(a),t);return l.frustumCulled=!1,l.renderOrder=7,l.rotation.set([.35,1.15,-.5][r],0,[.2,.5,-.75][r]),this.core.add(l),l})}buildBrainMesh(){let t=this.opts.power==="economia"?.6:1,e=this.brainGeo=Ou(t);this.brainFade={value:0};let i=new $i({colorWrite:!1});this.disposables.push(i);let n=p=>this.mat({vertexShader:Tu,fragmentShader:Ru,...p});this.brainParts=[this.mesh(e,n({side:Ie,uniforms:{uFade:this.brainFade,uBack:{value:1}}}),3),this.mesh(e,i,3.1),this.mesh(e,n({depthTest:!0,uniforms:{uFade:this.brainFade,uBack:{value:0}}}),3.2)],this.brain=this.brainParts[2];let r=e.attributes.position,o=e.attributes.aFold,a=t<1?9e3:22e3,l=new Float32Array(a*3);this.cloudSrc=new Uint32Array(a);let c=0;for(let p=0;c<a&&p<a*12;p++){let d=Math.floor(qt("c"+p)*r.count);o.getX(d)<.55&&qt("d"+p)>.12||(this.cloudSrc[c]=d,l.set([r.getX(d),r.getY(d),r.getZ(d)],c*3),c++)}let h=new we;h.setAttribute("position",new Ze(l,3)),h.setAttribute("aC",new Ze(new Float32Array(a*4),4)),this.cloud=new rs(h,this.mat({vertexShader:Cu,fragmentShader:Pu,depthTest:!0,uniforms:{uFade:this.brainFade}})),this.cloud.frustumCulled=!1,this.cloud.renderOrder=4,this.scene.add(this.cloud),this.paintBrain()}paintBrain(){if(!this.brain)return;let t=this.L.memoria.regions.map(a=>[a.x,a.y,a.z,fi(this.store.colorOf(a.id)),a.side]),e=this.brainGeo.attributes.position,i=this.brainGeo.attributes.aColor,n=this.brainGeo.attributes.aPart,r=[.42,.6,.68];for(let a=0;a<e.count;a++){let l=e.getX(a),c=e.getY(a),h=e.getZ(a),p=.02,d=r.map(u=>u*.02);if(n.getX(a)<.5)for(let u of t){let m=(l-u[0])**2+(c-u[1])**2+(h-u[2])**2,v=Math.exp(-m/210)*(u[4]*l<-1?.1:1);p+=v,d[0]+=u[3][0]*v,d[1]+=u[3][1]*v,d[2]+=u[3][2]*v}i.setXYZ(a,d[0]/p,d[1]/p,d[2]/p)}i.needsUpdate=!0;let o=this.cloud.geometry.attributes.aC;this.cloudSrc.forEach((a,l)=>o.setXYZW(l,i.getX(a),i.getY(a),i.getZ(a),qt("e"+l))),o.needsUpdate=!0}buildComposer(){let t=new xe(4,4,{type:Me,depthBuffer:!0});this.comp=new ya(this.renderer,t),this.comp.addPass(new _a(this.scene,this.cam)),this.bloom=new bs(new wt(4,4),.5,.72,.52),this.comp.addPass(this.bloom),this.final=new _s(new pe({glslVersion:Aa,vertexShader:ec,fragmentShader:Uu,uniforms:{tDiffuse:{value:null},uSeed:{value:0},uOn:{value:1}}})),this.comp.addPass(this.final)}shape(){let t=(this.W-this.inset.l-this.inset.r)/Math.max(1,this.H-this.inset.t-this.inset.b);return t>1.6?"wide":t>.85?"square":"tall"}sync(){let t={ids:this.ids,idx:this.idx,cur:this.cur,fx:this.fx,L:this.L},e=[...this.store.nodes.values()];if(this.hidden=0,e.length>this.opts.maxNodes){let h=e.filter(d=>d.type!=="document"),p=e.filter(d=>d.type==="document").sort((d,u)=>String(u.updatedAt).localeCompare(String(d.updatedAt)));e=h.concat(p).slice(0,this.opts.maxNodes),this.hidden=this.store.nodes.size-e.length}this.ids=e.map(h=>h.id),this.idx=new Map(this.ids.map((h,p)=>[h,p]));let i=this.n=this.ids.length,n=Math.max(8,2**Math.ceil(Math.log2(Math.sqrt(i+1))));if(n!==this.side){this.side=n;for(let p of["uPos","uCol","uSta","uFx"]){this.u[p].value?.dispose();let d=new ns(new Float32Array(n*n*4),n,n,oi,Je);d.needsUpdate=!0,this.u[p].value=d}this.nodeMesh&&(this.scene.remove(this.nodeMesh),this.nodeMesh.geometry.dispose());let h=new ls;h.setAttribute("position",new te([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)),h.setIndex([0,1,2,0,2,3]),this.aIdx=new ss(new Float32Array(n*n),1),this.aIdx.setUsage(aa),h.setAttribute("aIdx",this.aIdx),this.nodeMat||=this.mat({vertexShader:yu,fragmentShader:_u,blendDst:Zs}),this.nodeMesh=this.mesh(h,this.nodeMat,8)}this.cur=this.u.uPos.value.image.data;let r=new Float32Array(n*n*4),o=new Float32Array(n*n*4);this.from=new Float32Array(i*4),this.m0=new Float32Array(i).fill(-9),this.target=new Float32Array(i).fill(1),this.order=Array.from({length:i},(h,p)=>p),this.L={};let a=this.shapeNow=this.shape();for(let h of qi)this.L[h]=Bu(this.store,this.ids,h,a),this.L[h].update?.(this.time);let l=this.L[this.view].pos,c=t.L?.[this.view].pos;t.L&&t.L[this.view].update?.(this.time);for(let h=0;h<i;h++){let p=t.idx?.get(this.ids[h]),d=e[h];if(p!==void 0&&t.cur){for(let m=0;m<4;m++)r[h*4+m]=t.curCopy?0:t.cur[p*4+m],o[h*4+m]=t.fx[p*4+m];(Math.abs(l[h*4]-c[p*4])+Math.abs(l[h*4+1]-c[p*4+1])+Math.abs(l[h*4+2]-c[p*4+2])+Math.abs(l[h*4+3]-c[p*4+3])>.01||t.m0>this.time)&&(this.m0[h]=this.time)}else{let u=this.idx.get(d.parentId||d.assigneeId),m=t.L&&u!==void 0?u:h;r.set(l.subarray(m*4,m*4+4),h*4),r[h*4+3]=l[h*4+3],t.L&&(this.m0[h]=this.time),o[h*4]=t.L?0:1}o[h*4+2]=qt(d.id),this.from.set(r.subarray(h*4,h*4+4),h*4)}this.viewT0>this.time-2&&this.m0.fill(this.time),this.cur.set(r),this.fx=this.u.uFx.value.image.data,this.fx.set(o),this.paint(),this.links=[...this.store.edges.values()].filter(h=>this.idx.has(h.source)&&this.idx.has(h.target)),this.links.length>this.opts.maxNodes*3&&(this.links.length=this.opts.maxNodes*3),this.links.length+ur>this.linkCap&&this.buildLinks(Math.ceil((this.links.length+ur)*1.4)),this.linkA=new Float32Array(this.links.length),this.linkMesh.geometry.instanceCount=this.links.length+ur,this.links.forEach((h,p)=>{this.aE.setXYZW(p,this.idx.get(h.source),this.idx.get(h.target),Ii[h.type].line,qt(h.id)),this.aW.setXYZ(p,h.type==="hands_off_to"?1.7:h.origin==="semantic"?1.1:1.25,0,h.origin==="semantic"?1:0),this.aS.setXYZW(p,0,0,0,0)}),this.flights=this.flights.filter(h=>this.idx.has(h.id)&&this.idx.has(h.a)&&this.idx.has(h.b)),this.aE.needsUpdate=this.aW.needsUpdate=!0,this.structure(),this.focusSet(),this.dirty=!0}paint(){let t=this.u.uCol.value.image.data,e=this.u.uSta.value.image.data;this.ids.forEach((i,n)=>{let r=this.store.nodes.get(i),o=ge[r.status],a=fi(this.store.colorOf(i)),l=fi(o.color);t.set([...a,Ce[r.type].code],n*4),e.set([...l,o.code],n*4)}),this.u.uCol.value.needsUpdate=this.u.uSta.value.needsUpdate=!0,this.dirty=!0}structure(){let t=this.L,e=t.operacao.regions;this.regU.uN.value=Math.min(24,e.length),e.slice(0,24).forEach((l,c)=>{this.regU.uReg.value[c].set(l.x,l.z,l.r,0);let h=this.regU.uRegC.value[c],p=fi(this.store.colorOf(l.id));h.set(p[0],p[1],p[2],h.w||.4)});let i=[],n=t.operacao.pos;this.ids.forEach((l,c)=>{let h=this.store.nodes.get(l);if(h.type!=="agent"&&h.type!=="orchestrator")return;let p=n[c*4],d=n[c*4+1],u=n[c*4+2],m=fi(h.type==="orchestrator"?this.opts.accent:this.store.colorOf(l));(this.room?this.store.area.get(l)!==this.room:h.type!=="orchestrator")||(i.push({pts:[[p,d-.7,u],[p,-3,u]],col:m,a:.42,fadeTo:.1,w:1}),i.push({pts:Array.from({length:21},(v,f)=>[p+Math.cos(f/20*6.283)*.42,-3,u+Math.sin(f/20*6.283)*.42]),col:m,a:.32,w:1}))}),this.stemFade||={value:1},this.stemMat||=this.lineMat(this.stemFade),this.orbFade||={value:0},this.orbMat||=this.lineMat(this.orbFade);let r=(l,c,h,p)=>{this[l]&&(this.scene.remove(this[l]),this[l].geometry.dispose()),this[l]=c&&this.mesh(c,h,p)};r("stems",i.length?this.lineGeo(i):null,this.stemMat,5);let o=(l,c)=>Array.from({length:c+1},(h,p)=>{let d=p/c*6.283185,u=Math.cos(d)*l.r,m=Math.sin(d)*l.r;return[0,1,2].map(v=>(l.parent?0:l.c[v])+l.u[v]*u+l.v[v]*m)}),a=t.orbital.orbits.filter(l=>!l.minor);if(r("orbits",a.length?this.lineGeo(a.map(l=>({pts:o(l,220),col:fi(this.store.colorOf(l.id)).map(c=>c*.7+.12),a:.4,w:1.15}))):null,this.orbMat,5),this.minors?.forEach(l=>{this.scene.remove(l),l.geometry.dispose()}),this.minors=t.orbital.orbits.filter(l=>l.minor).map(l=>{let c=this.mesh(this.lineGeo([{pts:o(l,90),col:fi(this.store.colorOf(l.parent)),a:.2,w:1}]),this.orbMat,5);return c.userData.i=this.idx.get(l.parent),c}),this.brain?this.paintBrain():this.view==="memoria"&&this.buildBrainMesh(),this.coreId=this.ids.findIndex(l=>this.store.nodes.get(l).type==="orchestrator"),this.coreId>=0){let l=t.operacao.pos;this.u.uCore.value.set(l[this.coreId*4],0,l[this.coreId*4+2])}}effect(t){if(t){if(t.kind==="handoff"){let e=this.idx.get(t.from),i=this.idx.get(t.to),n=this.idx.get(t.id),r=n!==void 0&&this.cur.slice(n*4,n*4+3);if(this.sync(),this.paint(),e===void 0||i===void 0||n===void 0||this.reduced){this.pulse(t.id);return}let o=this.links.find(l=>l.type==="hands_off_to"&&l.source===t.from&&l.target===t.to);this.flights.length>=ur&&this.flights.shift();let a=this.cur.slice(e*4,e*4+3);this.flights.push({id:t.id,a:t.from,b:t.to,seed:qt(o?o.id:t.id),t0:this.time,dur:3.4,off:[0,1,2].map(l=>r[l]-a[l])});return}if(t.kind==="status"){this.paint(),this.focusSet(),this.pulse(t.id);return}if(t.kind==="structure"){this.sync(),t.born&&this.pulse(t.born);return}this.dirty=!0}}pulse(t){let e=this.idx.get(t);e!==void 0&&(this.fx[e*4+3]=1)}setView(t){if(t===this.view){this.reset();return}this.room=null,this.view=t,t==="memoria"&&!this.brain&&this.buildBrainMesh(),this.from.set(this.cur.subarray(0,this.n*4)),this.viewT0=this.time;for(let e=0;e<this.n;e++)this.m0[e]=this.time+(this.reduced?-9:qt(this.ids[e])*.45);this.flights.length=0,this.focusSet(),this.reset()}select(t,e=null){this.sel=t,this.selEdge=e,this.focusSet()}setFilter(t){this.filter=t,this.focusSet()}enter(t){if(t&&!this.L.operacao.regions.some(e=>e.id===t))return!1;if(this.room=t||null,this.wheelK=0,this.structure(),this.focusSet(),t&&this.view==="operacao"){let e=this.roomHome(t);this.roomD=e.d,this.follow=null,this.touched=!0,this.flyTo(e.pos,e.target,1.25)}else t?this.focus(t):this.reset();return!0}roomHome(t){let e=this.L.operacao.regions.find(h=>h.id===t),i=Math.tan(Ms*Math.PI/360),n=(this.W-this.inset.l-this.inset.r)/this.W,r=(this.H-this.inset.t-this.inset.b)/this.H,o=new U(0,.98,.86).normalize(),a=e.r*1.06,l=Math.max(a/(i*this.cam.aspect*n),a*.86/(i*r))+a*.45,c=new U(e.x,-1.2,e.z);return{target:c,pos:c.clone().addScaledVector(o,l),d:l}}rooms(){return[...this.L.operacao.regions].sort((t,e)=>Math.atan2(t.z,t.x)-Math.atan2(e.z,e.x)).map(t=>t.id)}ground(t,e){if(this.view!=="operacao")return null;let i=new U(t/this.W*2-1,1-e/this.H*2,.5).unproject(this.cam).sub(this.cam.position),n=(-3-this.cam.position.y)/i.y;if(!(n>0))return null;let r=this.cam.position.x+i.x*n,o=this.cam.position.z+i.z*n,a=null,l=1.02;for(let c of this.L.operacao.regions){let h=Math.hypot(r-c.x,o-c.z)/c.r;h<l&&(l=h,a=c.id)}return a}wheel(t,e,i){if(this.view!=="operacao")return!1;let n=t.deltaY*(t.deltaMode===1?30:1);if(!this.room){if(this.fly)return!0;if(this.wheelK=Math.sign(this.wheelK||n)===Math.sign(n)?(this.wheelK||0)+n:n,this.wheelK<-90){let r=this.ground(e,i)||this.nearestRoom(e,i);this.wheelK=0,r&&this.onRoom?.(r)}return!0}return n>0&&this.cam.position.distanceTo(this.ctl.target)>this.roomD*.93?(this.wheelK=(this.wheelK||0)+n,this.wheelK>160&&(this.wheelK=0,this.onRoom?.(null)),!0):(this.wheelK=0,!!this.fly)}nearestRoom(t,e){let i=null,n=1e9;for(let r of this.L.operacao.regions){let o=this.idx.get(r.id),a=this.project(o,{}),l=Math.hypot(a.x-t,a.y-e);a.ok&&l<n&&(n=l,i=r.id)}return i}busy(t){let e=this.store.counts(t);return!!(e.open||e.awaiting)}focusSet(){this.pass=new Uint8Array(this.n),this.ids.forEach((e,i)=>{this.pass[i]=this.store.match(e,this.filter)?1:0}),this.near=null;let t=this.sel;if(t&&this.store.nodes.has(t)){let e=this.store.nodes.get(t);if(this.near=new Set([t]),this.flowId===t)this.store.flow(t).forEach(i=>this.near.add(i));else{for(let{other:i}of this.store.adj.get(t))this.near.add(i);if(e.type==="department"||e.type==="project")for(let i of this.ids)(this.store.area.get(i)===t||this.store.project.get(i)===t)&&this.near.add(i);e.parentId&&this.near.add(e.parentId)}}else this.selEdge&&(this.near=new Set([this.selEdge.source,this.selEdge.target]));this.dirty=!0}bounds(t){let e=this.L[t],i=[];if(t==="operacao")for(let n of e.regions)for(let[r,o]of[[1,0],[-1,0],[0,1],[0,-1]])i.push([n.x+r*n.r*1.12,0,n.z+o*n.r*1.12]);else if(t==="orbital"){for(let n of e.orbits)if(!n.minor)for(let r=0;r<12;r++){let o=r/12*6.283,a=Math.cos(o)*(n.r+5),l=Math.sin(o)*(n.r+5);i.push([0,1,2].map(c=>n.c[c]+n.u[c]*a+n.v[c]*l))}}else for(let n=0;n<60;n++){let r=1-2*(n+.5)/60,o=n*2.4,a=Math.sqrt(1-r*r);i.push([Math.cos(o)*a*33,r*32-1,Math.sin(o)*a*40])}return i.length||i.push([20,0,20],[-20,0,-20]),i}home(t){let e=this.shape(),i={operacao:{wide:[.08,.92,1],square:[.12,1.1,1],tall:[.1,1.5,1]},orbital:{wide:[-.18,.46,1],square:[-.2,.7,1],tall:[-.12,1.1,1]},memoria:{wide:[.95,.42,.62],square:[.8,.42,.8],tall:[.62,.55,.9]}}[t][e],n=new U(...i).normalize(),r=new U(0,1,0).cross(n).normalize(),o=n.clone().cross(r),a=this.bounds(t).map(v=>new U(...v)),l=Math.tan(Ms*Math.PI/360),c=(this.W-this.inset.l-this.inset.r)/this.W,h=(this.H-this.inset.t-this.inset.b)/this.H,p=l*h*.97,d=l*this.cam.aspect*c*.97,u=new U,m=0;for(let v=0;v<14;v++){let f=-1e9,g=1e9,S=-1e9,R=1e9;m=0;let A=new U;for(let w of a)A.copy(w).sub(u),m=Math.max(m,Math.abs(A.dot(r))/d+A.dot(n),Math.abs(A.dot(o))/p+A.dot(n));for(let w of a){A.copy(w).sub(u);let y=m-A.dot(n),x=A.dot(r)/y,M=A.dot(o)/y;f=Math.max(f,x),g=Math.min(g,x),S=Math.max(S,M),R=Math.min(R,M)}u.addScaledVector(r,(f+g)/2*m*.8).addScaledVector(o,(S+R)/2*m*.8)}return{target:u,pos:u.clone().addScaledVector(n,m),d:m}}reset(t){if(this.room&&this.view==="operacao"&&this.L.operacao.regions.some(i=>i.id===this.room)){let i=this.roomHome(this.room);this.roomD=i.d,this.flyTo(i.pos,i.target,t?0:1);return}let e=this.home(this.view);this.fit=e.d,this.follow=null,this.touched=!1,this.flyTo(e.pos,e.target,t?0:1.7)}flyTo(t,e,i){if(this.reduced&&(i=0),!i){this.fly=null,this.cam.position.copy(t),this.ctl.target.copy(e),this.cam.lookAt(e),this.ctl.update();return}this.fly={t:0,dur:i,p0:this.cam.position.clone(),c0:this.ctl.target.clone(),p1:t.clone(),c1:e.clone()}}focus(t){let e=this.idx.get(t);if(e===void 0)return!1;let i=this.L[this.view];i.update?.(this.time);let n=new U(i.pos[e*4],i.pos[e*4+1],i.pos[e*4+2]),r=this.store.nodes.get(t),o=i.pos[e*4+3],a=r.type==="department"?this.view==="operacao"?i.regions.find(p=>p.id===t).r*1.25:this.view==="orbital"?o*6.5:19:r.type==="project"?40:r.type==="orchestrator"?15:this.view==="orbital"?6:r.type==="agent"?13:15,l=Math.min(1,this.cam.aspect*(this.W-this.inset.l-this.inset.r)/this.W),c=a/Math.tan(Ms*Math.PI/360)/l,h=this.cam.position.clone().sub(this.ctl.target).normalize();return this.view==="memoria"&&r.type!=="orchestrator"&&r.type!=="project"&&h.copy(n).normalize().lerp(new U(0,.4,0),.15).normalize(),this.flyTo(n.clone().addScaledVector(h,c),n,1.3),this.follow=this.view==="orbital"?e:null,!0}resize(){let t=this.host.clientWidth,e=this.host.clientHeight;if(!t||!e)return;let i=!this.W;this.W=t,this.H=e;let n=Math.min(this.opts.pixelRatio||devicePixelRatio||1,this.opts.power==="economia"?1:2);this.stats.ratio=n*(this.scale||=1),this.renderer.setPixelRatio(this.stats.ratio),this.renderer.setSize(t,e),this.comp.setPixelRatio(this.stats.ratio),this.comp.setSize(t,e),this.bloom.setSize(t*this.stats.ratio*.5,e*this.stats.ratio*.5),this.bloom.enabled=this.opts.power!=="economia",this.cam.aspect=t/e;let{l:r,r:o,t:a,b:l}=this.inset;if(this.cam.setViewOffset(t,e,(o-r)/2,(l-a)/2,t,e),this.cam.updateProjectionMatrix(),this.u.uRes.value.set(t*this.stats.ratio,e*this.stats.ratio),this.u.uPR.value=this.stats.ratio,this.u.uPx.value=e*this.stats.ratio/(2*Math.tan(Ms*Math.PI/360)),this.u.uMinPx.value=2.3*this.stats.ratio,this.n&&this.shape()!==this.shapeNow&&this.sync(),this.n&&this.room&&this.view==="operacao"&&!i){let c=this.roomHome(this.room);this.roomD=c.d,this.flyTo(c.pos,c.target,0)}else this.n&&!this.touched&&!i&&!this.sel&&this.reset(!0);this.dirty=!0}setInset(t){["l","r","t","b"].every(e=>this.inset[e]===t[e])||(this.inset=t,this.W&&this.resize())}step(t){t=Math.min(t,.1),this.time+=t;let e=this.time;this.reduced||(this.u.uTime.value=e);let i=this.view,n=this.L[i],r=this.reduced?1:1-Math.exp(-t*3.2),o=!1;for(let u of qi){let m=u===i?1:0;this.w[u]+=(m-this.w[u])*r,Math.abs(m-this.w[u])>.002?o=!0:this.w[u]=m}this.u.uBend.value.lerp(new U(...zu[i]),r),this.u.uOrb.value=this.w.orbital,this.reduced||n.update?.(e);let a=this.cur,l=n.pos,c=this.from;for(let u=0;u<this.n;u++){let m=(e-this.m0[u])/1.7,v=u*4;if(m>=1||this.reduced){a[v]=l[v],a[v+1]=l[v+1],a[v+2]=l[v+2],a[v+3]=l[v+3];continue}let f=nc(Math.max(0,m));o=!0;for(let g=0;g<4;g++)a[v+g]=c[v+g]+(l[v+g]-c[v+g])*f}if(this.stepFlights(e),this.flights.length&&(o=!0),this.u.uPos.value.needsUpdate=!0,this.keys?.size&&this.keyMove(t),this.fly){let u=this.fly;u.t+=t/u.dur;let m=nc(Math.min(1,u.t));this.ctl.target.lerpVectors(u.c0,u.c1,m);let v=u.p0.clone().sub(u.c0),f=u.p1.clone().sub(u.c1),g=v.length(),S=f.length(),R=v.normalize().lerp(f.normalize(),m);R.lengthSq()<1e-4&&R.set(0,1,.01),this.cam.position.copy(this.ctl.target).addScaledVector(R.normalize(),g*Math.pow(S/g,m)),u.t>=1&&(this.fly=null),o=!0}else if(this.follow!=null&&this.follow<this.n){let u=this.follow*4,m=new U(a[u],a[u+1],a[u+2]),v=m.sub(this.ctl.target);this.ctl.target.add(v),this.cam.position.add(v)}if(this.ambient&&!this.reduced&&!this.fly){let u=this.cam.position.clone().sub(this.ctl.target);u.applyAxisAngle(new U(0,1,0),t*.012),this.cam.position.copy(this.ctl.target).add(u)}if(this.spin&&!this.fly){let u=this.cam.position.clone().sub(this.ctl.target);u.applyAxisAngle(new U(0,1,0),t*this.spin),this.cam.position.copy(this.ctl.target).add(u),o=!0}this.ctl.update()&&(o=!0);let h=this.cam.position.distanceTo(this.ctl.target),p=h/(this.fit||h);this.lod={a:ku(.86,.55,p),b:ku(.52,.3,p)},this.u.uFog.value.set(h*.95+8,h*2.1+60),o=this.stepLook(r)||o,this.decor(t),this.sortNodes();let d=o||this.dirty||!this.reduced;return this.dirty=!1,d}stepFlights(t){let e=this.links.length,i=this.cur,n=this.u.uBend.value;this.flights=this.flights.filter(r=>t-r.t0<r.dur+1.1);for(let r=0;r<ur;r++){let o=this.flights[r],a=e+r;if(!o){this.aS.setXYZW(a,0,0,0,0);continue}let l=this.idx.get(o.a),c=this.idx.get(o.b),h=this.idx.get(o.id),p=(t-o.t0)/o.dur,d=nc(Math.min(1,p)),u=Math.max(0,p-1)*1.4;if(this.aE.setXYZW(a,l,c,0,o.seed),this.aW.setXYZ(a,3.6,1,h),this.aS.setXYZW(a,1,d+u,0,.34+u*.5),p<1){let m=i.subarray(l*4,l*4+3),v=i.subarray(c*4,c*4+3),f=Math.hypot(v[0]-m[0],v[1]-m[1],v[2]-m[2]),g=Math.hypot(v[0]-m[0],v[2]-m[2])||1,S=o.seed>.5?1:-1,R=S*f*n.z*(.3+o.seed*.5),A=this.L[this.view].pos,w=[(m[0]+v[0])/2*(1-n.y)-(v[2]-m[2])/g*R,(m[1]+v[1])/2*(1-n.y)+f*n.x,(m[2]+v[2])/2*(1-n.y)+(v[0]-m[0])/g*R];for(let y=0;y<3;y++)i[h*4+y]=(1-d)**2*m[y]+2*(1-d)*d*w[y]+d*d*v[y]+o.off[y]*(1-d)+(A[h*4+y]-v[y])*d}else o.hit||(o.hit=!0,this.pulse(o.id),this.pulse(o.b),this.m0[h]=-9)}this.aE.needsUpdate=this.aW.needsUpdate=!0}stepLook(t){let{a:e,b:i}=this.lod,n=this.view,r=this.near,o=this.fx,a=this.n,l=!1,c=Math.min(1,t*2.2),h=n==="operacao"?{document:.62+.38*i,mission:1,tool:.5+.5*e,content:.5+.5*e,result:.5+.5*e,project:0,goal:.8}:n==="orbital"?{document:.6+.4*i,mission:.9,project:0,tool:.6,content:.6,result:.6,goal:.7}:{document:1,mission:.55+.45*e,agent:.95,department:.55,project:0,tool:.7,goal:.8};for(let u=0;u<a;u++){let m=this.ids[u],v=this.store.nodes.get(m).type,f=u*4,g=h[v]??1,S=this.store.nodes.get(m),R=this.room&&this.store.area.get(m)===this.room,A=!["idle","queued","completed","unknown","disconnected"].includes(S.status);this.room?g=R?v==="department"?.3:1:0:n!=="memoria"&&(g=v==="agent"||v==="orchestrator"||v==="department"?g:(v==="mission"||v==="decision")&&A?1:0),this.pass[u]?r&&(g=r.has(m)&&!(this.room&&!R)?1:g*(this.room?.34:.3)):g=0;let w=m===this.sel?1:m===this.hover?.55:0,y=g-o[f],x=w-o[f+1];Math.abs(y)>.003||Math.abs(x)>.003?(o[f]+=y*c,o[f+1]+=x*c,l=!0):(o[f]=g,o[f+1]=w),o[f+3]>0&&(o[f+3]=Math.max(0,o[f+3]-(this.reduced?1:t*.28)),l=!0)}this.u.uFx.value.needsUpdate=!0;let p=n==="operacao"?{hands_off_to:.5,assigned_to:.16+.3*e,depends_on:.1+.4*e,references:.05+.4*i,produces:.3*e,reviews:.3*e,supports_goal:.07+.2*e,contains:0}:n==="orbital"?{hands_off_to:.24,assigned_to:.35*e,depends_on:.3*e,references:.25*i,produces:.2*e,reviews:.2*e,supports_goal:.05,contains:0}:{references:.44,hands_off_to:.13,assigned_to:.3*e,depends_on:.2*e,produces:.2,reviews:.2,supports_goal:.1,contains:0},d=this.hover;return this.links.forEach((u,m)=>{let v=this.idx.get(u.source),f=this.idx.get(u.target),g=(this.wires?1:n==="memoria"&&u.type==="references"?.32:0)*p[u.type]*(u.origin==="semantic"?.8:1),S=0;!this.pass[v]||!this.pass[f]?g=0:this.selEdge?u.id===this.selEdge.id?(g=1,S=1):g*=.2:r?(this.flowId===this.sel?r.has(u.source)&&r.has(u.target)&&u.type!=="contains":u.source===this.sel||u.target===this.sel)&&u.type!=="contains"?(g=.95,S=.7):g*=r.has(u.source)&&r.has(u.target)?1:.2:d&&(u.source===d||u.target===d)&&u.type!=="contains"&&(g=Math.max(g,.6)),this.room&&(this.store.area.get(u.source)!==this.room||this.store.area.get(u.target)!==this.room)&&(g=0);let R=this.linkA[m];Math.abs(g-R)>.003?(this.linkA[m]=R+(g-R)*c,l=!0):this.linkA[m]=g,this.aS.setXYZW(m,this.linkA[m],0,S,0)}),this.aS.needsUpdate=!0,l}decor(t){let e=this.L.operacao.regions,i=this.reduced?1:1-Math.exp(-t*4);e.slice(0,24).forEach((a,l)=>{let c=this.regU.uRegC.value[l],h=this.room?a.id===this.room?.8:0:this.busy(a.id)?.95:.4;c.w+=(h-c.w)*i}),this.ctl.maxPolarAngle=this.view==="operacao"?this.room?1.12:1.2:Math.PI-.03;let n=this.near?.75:1;this.regU.uFade.value=this.w.operacao*n,this.stemFade.value=this.w.operacao*n,this.orbFade.value=this.w.orbital*n,this.regMesh.visible=this.w.operacao>.004,this.stems&&(this.stems.visible=this.w.operacao>.004),this.orbits&&(this.orbits.visible=this.w.orbital>.004);for(let a of this.minors){a.visible=this.w.orbital>.004;let l=a.userData.i*4;a.position.set(this.cur[l],this.cur[l+1],this.cur[l+2])}if(this.brain){this.brainFade.value=this.w.memoria*(this.near?.5:1);let a=this.w.memoria>.004;this.cloud.visible=a,this.brainParts.forEach(l=>{l.visible=a})}let r=this.coreId;if(this.core.visible=r>=0,r<0)return;let o=r*4;this.core.position.set(this.cur[o],this.cur[o+1],this.cur[o+2]),this.core.scale.setScalar(this.cur[o+3]),this.coreFade.value=this.fx[o],this.u.uSun.value.copy(this.core.position),!this.reduced&&this.store.nodes.get(this.ids[r]).status==="running"&&this.gimbals.forEach((a,l)=>a.rotateY(t*[.16,-.1,.06][l]))}sortNodes(){this.cam.updateMatrixWorld();let t=this.cam.matrixWorldInverse.elements,e=this.cur,i=this.order;this.depth||=[];for(let n=0;n<this.n;n++)this.depth[n]=t[2]*e[n*4]+t[6]*e[n*4+1]+t[10]*e[n*4+2];i.sort((n,r)=>this.depth[n]-this.depth[r]);for(let n=0;n<this.n;n++)this.aIdx.array[n]=i[n];this.aIdx.needsUpdate=!0,this.nodeMesh.geometry.instanceCount=this.n}draw(){this.lost||(this.final.uniforms.uSeed.value=this.reduced?0:this.time*60%97,this.comp.render())}project(t,e={}){let i=t*4,n=this.cur,r=this._v||=new U;r.set(n[i],n[i+1],n[i+2]).applyMatrix4(this.cam.matrixWorldInverse);let o=-r.z;return r.applyMatrix4(this.cam.projectionMatrix),e.x=(r.x*.5+.5)*this.W,e.y=(.5-r.y*.5)*this.H,e.z=o,e.r=Math.max(2.3,n[i+3]*this.H/(2*Math.tan(Ms*Math.PI/360))/o),e.ok=o>1,e.a=this.fx[i],e}pick(t,e,i){let n=null,r=1,o={};for(let p=0;p<this.n;p++){if(this.project(p,o),!o.ok||o.a<.06)continue;let d=this.store.nodes.get(this.ids[p]).type,u=Math.max(i?22:11,o.r*(d==="department"?1.5:1.7)),m=Math.hypot(o.x-t,o.y-e)/u*(d==="document"?1.25:1)+o.z*1e-5;m<r&&(r=m,n=this.ids[p])}if(n)return{id:n};let a=this.u.uBend.value,l=new U,c=null,h=i?14:7;return this.links.forEach((p,d)=>{if(this.linkA[d]<.12)return;let u=this.idx.get(p.source)*4,m=this.idx.get(p.target)*4,v=this.cur,f=Math.hypot(v[m]-v[u],v[m+1]-v[u+1],v[m+2]-v[u+2]),g=Math.hypot(v[m]-v[u],v[m+2]-v[u+2])||1,S=qt(p.id),R=(S>.5?1:-1)*f*a.z*(.3+S*.5),A=[(v[u]+v[m])/2*(1-a.y)-(v[m+2]-v[u+2])/g*R,(v[u+1]+v[m+1])/2*(1-a.y)+f*a.x,(v[u+2]+v[m+2])/2*(1-a.y)+(v[m]-v[u])/g*R];for(let w=1;w<24;w++){let y=w/24,x=C=>(1-y)**2*v[u+C]+2*(1-y)*y*A[C]+y*y*v[m+C];if(l.set(x(0),x(1),x(2)).project(this.cam),l.z>1)continue;let M=Math.hypot((l.x*.5+.5)*this.W-t,(.5-l.y*.5)*this.H-e);M<h&&(h=M,c=p)}}),c?{edge:c}:null}keyMove(t){let e=this.keys,i=this.cam.position.clone().sub(this.ctl.target),n=i.length(),r=new rn().setFromVector3(i),o=t*1.1;this.fly=null,this.follow=null,this.touched=!0,e.has("arrowleft")&&(r.theta-=o),e.has("arrowright")&&(r.theta+=o),e.has("arrowup")&&(r.phi-=o),e.has("arrowdown")&&(r.phi+=o),r.phi=Math.min(Math.PI-.03,Math.max(.03,r.phi)),(e.has("+")||e.has("="))&&(r.radius*=1-t*1.3),e.has("-")&&(r.radius*=1+t*1.3),r.radius=Math.min(this.ctl.maxDistance,Math.max(this.ctl.minDistance,r.radius)),i.setFromSpherical(r);let a=new U;this.cam.getWorldDirection(a);let l=a.clone().cross(this.cam.up).normalize(),c=new U,h=t*n*.6;e.has("w")&&c.addScaledVector(a,h),e.has("s")&&c.addScaledVector(a,-h),e.has("d")&&c.addScaledVector(l,h),e.has("a")&&c.addScaledVector(l,-h),e.has("e")&&(c.y+=h),e.has("q")&&(c.y-=h),this.ctl.target.add(c),this.cam.position.copy(this.ctl.target).add(i)}zoom(t){this.fly=null;let e=this.cam.position.clone().sub(this.ctl.target);this.touched=!0,this.flyTo(this.ctl.target.clone().addScaledVector(e,t),this.ctl.target.clone(),.35)}setScale(t){if(Math.abs(t-this.scale)<.02)return;this.scale=t;let e=this.touched;this.touched=!0,this.resize(),this.touched=e}dispose(){this.listeners.forEach(t=>t()),this.ctl.dispose(),this.scene.traverse(t=>{t.geometry?.dispose(),t.material&&(Array.isArray(t.material)?t.material:[t.material]).forEach(e=>e.dispose())});for(let t of["uPos","uCol","uSta","uFx"])this.u[t].value?.dispose();this.disposables.forEach(t=>t.dispose()),this.comp.passes.forEach(t=>t.dispose?.()),this.comp.dispose(),this.memory={...this.renderer.info.memory},this.renderer.dispose(),this.renderer.forceContextLoss(),this.canvas.remove()}};var cx={view:"operacao",mode:"completo",power:"auto",bottomInset:0,maxNodes:1500},sc=class{constructor(t,e){if(!(t instanceof HTMLElement))throw new TypeError("mount: container inv\xE1lido.");this.opts={...cx,...e},qi.includes(this.opts.view)||(this.opts.view="operacao"),this.opts.accent=e.theme?.accent||"#ffbf00",this.opts.background=e.theme?.background||"#04090c",this.alive=!0,this.selected=null,this.view=this.opts.view,this.off=[],this.store=new pr,this.mq=matchMedia("(prefers-reduced-motion: reduce)"),this.reduced=e.reducedMotion??this.mq.matches,this.root=q("div",{class:"d27v"}),this.root.style.setProperty("--accent",this.opts.accent),this.root.style.setProperty("--bg",this.opts.background),this.root.style.setProperty("--bottom",`${Math.max(0,+this.opts.bottomInset||0)}px`);let i=document.createElement("style");this.opts.nonce&&(i.nonce=this.opts.nonce),i.textContent=Mc,this.map=q("div",{class:"d27v-map"}),this.lab=q("div",{class:"d27v-labels","aria-hidden":"true"}),this.root.append(i,this.map),t.append(this.root),this.ui=new gr(this.root,this.store,this),this.labels=new xr(this.lab),this.labels.pics=this.opts.portraits||null,this.classes(),this.opts.force2D||this.start3D(),this.sc?this.map.append(this.lab):this.toggleList(!0,!0),this.on(this.mq,"change",()=>{this.opts.reducedMotion===void 0&&this.setReducedMotion(this.mq.matches)}),this.on(this.root,"keydown",n=>this.key(n)),this.on(document,"visibilitychange",()=>this.wake()),this.ro=new ResizeObserver(()=>{this.classes(),this.insets(),this.sc?.resize()}),this.ro.observe(this.root),this.ro.observe(this.map),this.io=new IntersectionObserver(n=>{this.seen=n.at(-1).isIntersecting,this.wake()}),this.io.observe(this.root),this.seen=!0,this.on(this.root,"pointermove",()=>{this.root.classList.contains("is-ambiente")&&(this.ui.exit.classList.add("is-on"),clearTimeout(this.xt),this.xt=setTimeout(()=>this.ui.exit.classList.remove("is-on"),2500))}),this.setReducedMotion(this.reduced),this.ui.setView(this.view),this.ui.bFrame.disabled=!0,this.insets(),this.sc?.resize(),this.opts.data?this.setData(this.opts.data):this.ui.all(),this.setMode(this.opts.mode),this.wake()}on(t,e,i,n){t.addEventListener(e,i,n),this.off.push(()=>t.removeEventListener(e,i,n))}start3D(){try{let a=Ea;this.sc=new a(this.map,this.store,{...this.opts,reducedMotion:this.reduced,onLost:()=>{this.sc&&(this.sc.lost=!0),this.ui.note.textContent="O 3D foi interrompido pelo navegador. A lista continua dispon\xEDvel.",this.ui.note.hidden=!1,this.toggleList(!0,!0)}})}catch(a){console.warn("D27 Visual: WebGL indispon\xEDvel, usando lista 2D.",a),this.map.querySelector("canvas")?.remove(),this.sc=null,this.ui.note.textContent="Este aparelho n\xE3o abriu o 3D. O conte\xFAdo est\xE1 em lista.",this.ui.note.hidden=!1;return}let t=this.sc.canvas,e=null,i=a=>{let l=t.getBoundingClientRect();return[a.clientX-l.left,a.clientY-l.top]},n=a=>a.pointerType!=="mouse";this.on(t,"pointerdown",a=>{let l=e&&e.n?e.n+1:1;e={x:a.clientX,y:a.clientY,n:l,id:a.pointerId}}),this.on(t,"pointerup",a=>{let l=e;if(e=null,!l||l.n>1||a.button>0||Math.hypot(a.clientX-l.x,a.clientY-l.y)>(n(a)?10:5)||this.root.classList.contains("is-ambiente"))return;let c=this.sc.pick(...i(a),n(a)),h=this.view==="operacao",p=c?.id&&this.store.nodes.get(c.id).type!=="orchestrator"?this.store.area.get(c.id):null;if(h&&!this.sc.room&&!(c?.id&&["mission","decision"].includes(this.store.nodes.get(c.id).type))){let d=p||(c?.id?null:this.sc.ground(...i(a)));if(d){this.enter(d),c?.id&&this.store.nodes.get(c.id).type==="agent"&&this.select(c.id);return}}if(c?.id&&h&&this.store.nodes.get(c.id).type==="department"){this.select(null);return}c?.id?(this.select(c.id),this.store.nodes.get(c.id).type==="department"&&this.sc.focus(c.id)):c?.edge?this.select(null,c.edge):this.select(null)}),this.on(t,"pointercancel",()=>{e=null}),this.on(t,"pointermove",a=>{!n(a)&&!a.buttons?this.mouse=i(a):this.mouse=null}),this.on(t,"pointerleave",()=>{this.mouse=null,this.hover(null)}),this.sc.onRoom=a=>this.enter(a),this.on(this.map,"wheel",a=>{this.sc.wheel(a,...i(a))&&(a.preventDefault(),a.stopPropagation()),this.wake()},{capture:!0,passive:!1}),this.on(t,"contextmenu",a=>a.preventDefault());let r=this.sc.keys=new Set,o=["arrowleft","arrowright","arrowup","arrowdown","w","a","s","d","q","e","+","=","-"];this.on(t,"keydown",a=>{let l=a.key.toLowerCase();a.ctrlKey||a.metaKey||a.altKey||(o.includes(l)&&(r.add(l),a.preventDefault(),this.wake()),(l==="0"||l==="home")&&this.resetCamera(),l==="pagedown"&&this.step(1),l==="pageup"&&this.step(-1))}),this.on(t,"keyup",a=>r.delete(a.key.toLowerCase())),this.on(t,"blur",()=>r.clear())}key(t){if(t.key==="Escape"){if(this.ui.reader)this.ui.closeReader();else if(!this.ui.results.hidden||!this.ui.fpanel.hidden||!this.ui.legend.hidden)this.ui.results.hidden=this.ui.fpanel.hidden=this.ui.legend.hidden=!0;else if(this.root.classList.contains("is-ambiente"))this.setMode("completo");else if(this.selected||this.ui.edge)this.select(null);else if(this.sc?.room)this.enter(null);else return;t.stopPropagation()}}classes(){let t=this.root.clientWidth,e=this.root.clientHeight,i=this.root.classList,n=t<760||t<1e3&&e>t,r=i.contains("is-stack");i.toggle("is-stack",n),i.toggle("is-phone",t<560),i.toggle("is-compact",!n&&t<1500),r!==n&&this.ui.drawLists()}insets(){if(!this.sc)return;if(this.opts.inset){this.sc.setInset({l:24,r:24,t:24,b:24,...this.opts.inset});return}let t=this.root.classList,e=Math.max(0,+this.opts.bottomInset||0),i=t.contains("is-compact");this.sc.setInset(t.contains("is-ambiente")?{l:24,r:24,t:24,b:e+24}:t.contains("is-stack")?{l:10,r:10,t:10,b:66}:{l:i?296:348,r:this.ui.detail.hidden?32:i?362:420,t:74,b:e+84})}setData(t){let e=this.store.setData(t),i=!this.sc?.n;return this.selected&&!this.store.nodes.has(this.selected)&&this.select(null),this.labels.clear(),this.sc&&(this.sc.sync(),i&&this.sc.reset(!0)),this.sc?.room&&!this.store.nodes.has(this.sc.room)&&this.sc.enter(null),this.ui.all(),this.ui.drawRooms(),this.sc?.hidden&&(e.warnings.push(`${this.sc.hidden} itens fora do desenho pelo limite maxNodes.`),this.ui.note.textContent=`Mostrando ${this.sc.n} de ${this.store.nodes.size} itens no mapa. A busca encontra todos.`,this.ui.note.hidden=!1),e.warnings.forEach(n=>console.warn("D27 Visual:",n)),this.wake(),e}applyEvent(t){let e=this.store.applyEvent(t);if(e.applied){if(this.selected&&!this.store.nodes.has(this.selected)&&this.select(null),["connection","detail"].includes(e.effect?.kind)===!1&&this.sc?.effect(e.effect),e.effect?.kind==="status"||e.effect?.kind==="handoff")for(let i of[...this.ui.req.keys()])i.startsWith(`${t.nodeId}|`)&&this.ui.req.delete(i);e.effect?.kind==="structure"?this.ui.all():this.soon(),this.wake()}return{applied:e.applied,...e.reason?{reason:e.reason}:{}}}soon(){this.st||(this.st=setTimeout(()=>{this.st=0,this.alive&&(this.ui.refresh(),this.ui.drawRooms())},60))}setView(t){if(!qi.includes(t))return;let e=t!==this.view;this.view=t,this.ui.setView(t),this.sc&&!this.sc.lost&&(this.toggleList(!1),this.sc.setView(t),this.ui.drawRooms()),e&&this.opts.onNavigate?.(t),this.wake()}setMode(t){let e=t==="ambiente";e&&this.sc&&(this.select(null),this.toggleList(!1)),this.root.classList.toggle("is-ambiente",e),this.insets(),this.sc&&(this.sc.ambient=e,this.sc.resize(),this.sc.reset()),this.wake()}setReducedMotion(t){this.reduced=t,this.root.classList.toggle("is-still",t),this.ui.setStill(t),this.sc&&(this.sc.reduced=t,this.sc.ctl.enableDamping=!t,t&&(this.sc.flights.length=0),this.sc.dirty=!0),this.wake()}select(t,e=null){if(t&&!this.store.nodes.has(t))return;let i=t!==this.selected;this.selected=t,this.sc&&(i&&(this.sc.flowId=null),this.sc.select(t,e)),this.ui.select(t,e),this.insets(),i&&this.opts.onSelectNode?.(t),this.wake()}focus(t){return this.store.nodes.has(t)?(t!==this.selected&&this.select(t),this.sc?.focus(t),this.wake(),!0):!1}roomOf(t){let e=this.view==="operacao"&&this.sc&&!this.sc.lost?this.store.area.get(t):null;return e&&this.store.nodes.get(t)?.type!=="orchestrator"&&this.sc.L.operacao.regions.some(i=>i.id===e)?e:null}go(t){let e=this.roomOf(t);if(e&&this.ui.list.hidden){this.sc.room!==e&&this.enter(e),this.store.nodes.get(t).type!=="department"&&this.select(t);return}this.sc?.room&&this.enter(null),this.select(t),this.ui.list.hidden&&this.sc?.focus(t)}resetCamera(){if(this.sc?.room){this.enter(null);return}this.sc?.reset(),this.wake()}enter(t){if(!this.sc)return!1;if(this.view!=="operacao"&&this.setView("operacao"),this.selected&&this.select(null),t===(this.sc.room||null))return this.sc.reset(),this.wake(),!0;let e=this.sc.enter(t);return this.ui.drawRooms(),e&&this.opts.onRoom?.(t),this.wake(),e}step(t){let e=[null,...this.sc.rooms()],i=e.indexOf(this.sc.room||null);this.enter(e[(i+t+e.length)%e.length])}wires(t){this.sc&&(this.sc.wires=t,this.sc.dirty=!0),this.wake()}spin(t){this.sc&&(this.sc.spin=t,t&&(this.sc.touched=!0)),this.wake()}zoom(t){this.sc?.zoom(t),this.wake()}filter(t){this.sc?.setFilter(t),this.wake()}openTask(t){this.opts.onOpenTask?this.opts.onOpenTask(t):this.ui.toast("Nenhum sistema conectado para abrir a tarefa.")}flowing(){return!!this.sc&&this.sc.flowId===this.selected}viewFlow(t){if(!this.sc){this.ui.f.dependsOf=this.ui.f.dependsOf===t?null:t,this.ui.apply();return}this.sc.flowId=this.sc.flowId===t?null:t,this.sc.focusSet(),this.ui.drawDetail(),this.sc.flowId&&this.sc.reset(),this.wake()}toggleList(t=this.ui.list.hidden,e){!t&&(!this.sc||this.sc.lost)||(this.ui.list.hidden=!t,this.map.hidden=t,this.ui.bList.setAttribute("aria-pressed",String(t)),this.ui.b3d.forEach(i=>{i.hidden=t}),t?this.ui.drawList():this.sc?.resize(),e&&!this.sc&&(this.ui.bList.hidden=!0),this.wake())}hover(t){!this.sc||this.sc.hover===t||(this.sc.hover=t,this.sc.canvas.classList.toggle("is-hit",!!t))}wake(){this.raf||!this.alive||!this.sc||this.manual||(this.last=0,this.raf=requestAnimationFrame(t=>this.loop(t)))}loop(t){if(this.raf=0,!this.alive||!this.sc||this.sc.lost||document.hidden||this.seen===!1||!this.ui.list.hidden)return;let e=this.root.classList.contains("is-ambiente"),i=this.opts.power==="economia",n=this.opts.maxFps||(e||i?24:60),r=1e3/n;if(this.last&&t-this.last<r-2.5){this.raf=requestAnimationFrame(l=>this.loop(l));return}let o=this.last?(t-this.last)/1e3:1/n;this.last=t;let a=this.frame(o);if(this.measure(t,o,n),this.reduced&&!a){if(this.idle=(this.idle||0)+1,this.idle>20){this.idle=0,this.poll||=setTimeout(()=>{this.poll=0,this.wake()},160);return}}else this.idle=0;this.raf=requestAnimationFrame(l=>this.loop(l))}frame(t){let e=this.sc;if(this.mouse&&!e.fly){let n=e.pick(...this.mouse,!1);this.hover(n?.id||null);let r=this.map.getBoundingClientRect(),o=this.root.getBoundingClientRect();this.ui.hint(n?.edge?n:null,this.mouse[0]+r.left-o.left,this.mouse[1]+r.top-o.top)}else this.mouse||this.ui.hint(null);let i=e.step(t);return(i||!this.reduced)&&(e.draw(),this.labels.update(e,this.store)),i}measure(t,e,i){let n=this.m||={t,n:0,bad:0,good:0};if(n.n++,t-n.t<1e3)return;let r=n.n*1e3/(t-n.t);n.t=t,n.n=0,this.sc.stats.fps=Math.round(r),!(this.opts.power!=="auto"||this.reduced)&&(r<i*.68?(n.good=0,++n.bad>=2&&this.sc.scale>.5&&(n.bad=0,this.sc.setScale(Math.max(.5,this.sc.scale*.82)))):r>i*.93?(n.bad=0,++n.good>=12&&this.sc.scale<1&&(n.good=0,this.sc.setScale(Math.min(1,this.sc.scale*1.1)))):n.bad=n.good=0)}getStats(){return{fps:this.sc?.stats.fps||0,pixelRatio:this.sc?.stats.ratio||0,nodes:this.sc?.n??this.store.nodes.size,edges:this.sc?.links.length??this.store.edges.size,renderer:this.sc&&!this.sc.lost?"webgl":"2d"}}unmount(){this.alive&&(this.alive=!1,cancelAnimationFrame(this.raf),[this.poll,this.st,this.xt].forEach(clearTimeout),this.off.forEach(t=>t()),this.ro.disconnect(),this.io.disconnect(),this.ui.dispose(),this.sc?.dispose(),this.root.remove(),this.sc=null)}};function hx(s,t={}){let e=new sc(s,t),i={};for(let n of["setData","applyEvent","setView","setMode","setReducedMotion","focus","select","enter","step","wires","spin","zoom","resetCamera","getStats","unmount"])i[n]=(...r)=>e[n](...r);return Object.defineProperty(i,"_app",{value:e}),i}return Qu(ux);})();
