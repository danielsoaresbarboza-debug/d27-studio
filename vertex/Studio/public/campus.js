import {nick,presets} from './teams.js'
import {states} from './model.js'
const canvas=document.querySelector('canvas'),map=canvas.parentElement
let c=canvas.getContext('2d')
const layer=document.createElement('canvas')
function glow(x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 box(x-r,y-r,2*r,2*r,g)
}
function shadow(x,y,w,h){
 c.fillStyle='#0b071a60';c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
}
export const colors=['#ffbf00','#55ceff','#ce99ff','#52e4ac','#ff8367','#52e4ac']
const accents=['#ffc451','#6bc3ff','#fc8ea7','#65d9bc','#b595fa','#fca86d','#76b2fa','#b1d875']

let data,click,z=innerWidth<650?1.6:1,H,targets=[]
const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)}
function label(s,x,y,size,color='#fff'){
 c.save();c.scale(.5,.5);c.fillStyle=color;c.font='bold '+size*2+'px Segoe UI, sans-serif';c.textAlign='center';c.fillText(s,2*x,2*y, size===8?320:149);c.restore()
}
const outline='#231f38'
function finish(fill,stroke=outline,weight=1.35){
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
}
function rect(x,y,w,h,r,fill,stroke,weight){
 c.beginPath();c.roundRect(x,y,w,h,r);finish(fill,stroke,weight)
}
function oval(x,y,w,h,fill,stroke,weight,angle=0){
 c.beginPath();c.ellipse(x,y,w,h,angle,0,Math.PI*2);finish(fill,stroke,weight)
}
function grad(y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
function slab(x,y,w,h,depth,r,top,side){
 rect(x,y+depth,w,h,r,side)
 rect(x,y,w,h,r,top)
 rect(x+2,y+1,w-4,1.15,1,'#ffffff42',null)
}
function plant(x,y,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 shadow(1,6,7,2.6)
 rect(-5,-2,10,9,3,grad(-2,9,'#ffdeaf','#e07855'))
 oval(0,-1,5.7,2.3,'#945448')
 for(const [a,b,t,h] of [[-4,-9,-.75,'#41997b'],[3,-11,.44,'#69c88a'],[-1,-11,-.22,'#90df94'],[4,-5,.95,'#55b97b'],[-4,-5,-.9,'#72d784']]){
  oval(a,b,2.8,5.7,h,outline,1.05,t)
  oval(a-.6,b-.9,.6,2,'#ffffff65',null,0,t)
 }
 rect(-5.8,-1,11.6,2.8,1.4,'#ffcb98',outline,1)
 c.restore()
}
function shelf(x,y){
 rect(x,y,32,24,3,'#965843')
 rect(x+2,y+2,28,19,2,'#50354a',null)
 for(let j=0;j<2;j++){
  for(let i=0;i<6;i++){
   const a=x+3+i*4.4,b=y+11+j*10,h=6+(i*5+j)%3
   rect(a,b-h,4.1,h,1,accents[(i+j*4)%8],outline,.72)
   rect(a+1,b-2.3,2,.7,.3,'#ffffffad',null)
  }
  rect(x-.4,y+11+j*10,32.8,2.7,1.2,'#da9065',outline,.95)
 }
}
function sofa(x,y,hue){
 shadow(x,y+8,17,4)
 slab(x-14,y-10,28,16,3,5,grad(y-10,16,hue,'#655978'),'#453c5c')
 rect(x-12,y-2,24,8,3,hue,outline,1)
 for(const i of [-1,1])rect(x+i*12-2.5,y-5,5,12,2.5,hue)
}
function chair(x,y,hue){
 shadow(x,y+3,13,4)
 rect(x-1.5,y-5,3,9,1.5,'#4d5066')
 rect(x-8,y+2,16,2,1,'#656783')
 for(const i of [-1,1])oval(x+i*7,y+4,1.7,1.7,outline,null)
 slab(x-9,y-18,18,14,2,5,grad(y-18,14,hue,'#51496a'),'#3b3653')
 slab(x-10,y-9,20,7,2.2,3.5,'#8585a9','#413b5d')
 for(const i of [-1,1])rect(x+i*10-1.7,y-12,3.4,8,1.7,'#454362',outline,1)
}
function sprite(a,p,t,walk,meeting){
 const {x,y}=p,id=a.id,s=status(id),work=s===1&&!walk
 const {shirt:hue,skin,hair}=presets(a)
 const rim='#211c30',style=(a.face??id)%7
 const phase=t/99+id, swing=walk?Math.sin(phase):0
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const breath=reduced?0:Math.sin(t/580+id)*.48
 function paint(path,fill,line=rim,width=1.45){
  if(fill){c.fillStyle=fill;c.fill(path)}
  if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(path)}
 }
 function curve(d,...args){paint(new Path2D(d),...args)}
 function oval(x,y,w,h,...args){
  const path=new Path2D();path.ellipse(x,y,w,h,0,0,Math.PI*2);paint(path,...args)
 }
 function pill(x,y,w,h,r,...args){
  const path=new Path2D();path.roundRect(x,y,w,h,r);paint(path,...args)
 }
 c.save()
 c.translate(x,y)
 c.lineCap='round';c.lineJoin='round'
 shadow(0,0,11,2.6)
 if(work)glow(0,-13,21,'#68dfff66')
 for(const side of [-1,1]){
  c.save()
  c.translate(side*3.45,-2-Math.max(0,side*swing)*3)
  pill(-2.3,-6,4.6,7,2,'#42425a')
  pill(-3,-1.8,6,3.4,1.6,'#e9e4ef',rim,1.25)
  c.restore()
 }
 c.translate(0,walk?-Math.abs(swing)*1.4:breath)
 if([1,3,5].includes(style))pill(-10,-29,20,19,6,hair)
 const shirt=c.createLinearGradient(-5,-16,5,-4)
 shirt.addColorStop(0,'#fff');shirt.addColorStop(.25,hue);shirt.addColorStop(1,hue)
 pill(-6.6,-16,13.2,11.5,4,shirt)
 curve('M-5 -7 Q0 -5 5 -7 L5 -5.5 Q0 -4 -5 -5.5Z','#201c3e3a',null)
 if(id===0){
  curve('M-3 -14 L0 -9 L3 -14','#fff',null)
  curve('M0 -12 L1 -8 L0 -6 L-1 -8Z',rim,null)
 }else curve('M-3 -14 Q0 -10 3 -14',null,'#ffffffbf',1.15)
 for(const side of [-1,1]){
  c.save();c.scale(side,1);c.translate(5.8,-12)
  const wave=meeting&&!walk&&!work&&side===1
  c.rotate(wave?-1.9+(reduced?0:.36*Math.sin(t/230+id)):work?1.15+(reduced?0:side*.33*Math.sin(t/100)):-.18+side*swing*.63)
  pill(-1.9,-1.3,4.3,7,2,hue,rim,1.3)
  oval(.25,5.5,2.1,2.2,skin,rim,1.2)
  c.restore()
 }
 c.translate(0,-23)
 if(work)c.rotate(.08)
 for(const i of [-1,1])oval(i*9,1,2.1,2.5,skin,rim,1.25)
 pill(-9,-8.5,18,17.8,7.6,skin)
 curve('M-8 2 Q-2 12 8 3 Q7 9 0 8.6 Q-7 9 -8 2','#9a47302e',null)
 if(id===0)curve('M-8 2 Q0 12 8 2 Q7 10 0 10 Q-8 9 -8 2',hair,rim,.6)
 if(style===1)oval(4,-10,5,4.5,hair)
 const fringe=[
 'M-9 0 Q-13 -9 -6 -10 Q-1 -14 9 -10 Q13 -6 9 0 L6 -5 Q0 -2 -5 -5Z',
 'M-9 3 Q-14 -9 -4 -10 Q9 -14 10 -4 L9 3 Q6 1 5 -6 Q0 -1 -7 -2Z',
 'M-9 0 Q-12 -5 -10 -8 Q-8 -12 0 -11 Q12 -12 9 0 L6 -4 L-6 -5Z',
 'M-9 4 Q-14 -9 -3 -11 Q12 -13 9 4 L6 -3 Q0 -3 -2 -7 Q-4 -3 -8 -2Z',
 'M-9 0 Q-14 -3 -10 -6 Q-12 -11 -6 -10 Q-3 -14 1 -11 Q6 -14 8 -10 Q14 -9 10 -4 L9 0 L6 -3 Q3 -1 0 -4 Q-3 -1 -6 -3Z',
 'M-9 4 Q-13 -11 -1 -11 Q12 -11 9 4 L7 -2 L2 -2 L0 -5 L-1 -2 L-7 -2Z',
 'M-9 -1 Q-11 -10 -4 -10 Q1 -11 5 -13 L4 -11 Q13 -10 9 0 L6 -5 Q3 -2 -6 -4Z'
 ]
 curve(fringe[style],hair)
 curve('M-6 -7 Q-4 -9 0 -9',null,'#ffffff38',1.4)
 if(style===2){
  curve('M-10 -5 Q-9 -13 0 -12 Q9 -12 10 -5Z',hue)
  pill(-4,-6,16,3,1.5,hue,rim,1.2)
 }
 const blink=!reduced&&(t+id*727)%4580<110
 for(const i of [-1,1]){
  oval(i*5.7,4,1.75,.85,'#e356554f',null)
  oval(i*3.8,1.4,1.17,blink?.35:1.85,rim,null)
  if(!blink)oval(i*3.8-.23,.63,.37,.49,'white',null)
  if([1,3,8,11,13].includes(a.face??id))pill(i*4.1-3.4,-1.45,6.8,5.8,2,'#ffffff18',rim,1.1)
 }
 if([1,3,8,11,13].includes(a.face??id))curve('M-1 1 H1',null,rim,1.2)
 curve('M-1.65 5 Q0 6.6 1.65 5',null,'#753738',1.05)
 c.restore()
}
export function status(id){
 const list=data.missions.filter(m=>!m.done).flatMap(m=>m.tasks.filter(t=>t.owner===id).map(t=>t.status))
 return [1,4,2,0].find(i=>list.includes(states[i]))??5
}
const W=1000
let rise=0
let homes=new Map(),destinations=new Map(),places=[],moving=new Map(),backlight=''
function face(points,color,stroke='#20182e',size=1){
 c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()
 finish(color,stroke,size)
}
// Projection oblique des meubles et des planchers, axe vertical en pixels.
function block(x,y,w,depth,h,top,front='#704052',side='#3b2c45'){
 const dx=depth*.61,dy=-depth*.58,k=w*.065
 face([[x,y],[x+w,y+k],[x+w,y+k-h],[x,y-h]],front)
 face([[x+w,y+k],[x+w+dx,y+k+dy],[x+w+dx,y+k+dy-h],[x+w,y+k-h]],side)
 face([[x,y-h],[x+w,y+k-h],[x+w+dx,y+k+dy-h],[x+dx,y+dy-h]],top)
}
function sign(value,x,y,w,color='#ffd17c',size=17){
 c.save();c.translate(x,y);c.transform(1,.065,0,1,0,0)
 rect(-w/2,-size,w,size+9,6,grad(-size,size+10,'#32273b','#181932'),'#614057',1)
 c.fillStyle=color;c.textAlign='center';c.font='bold '+size+'px Segoe UI';c.shadowColor=color;c.shadowBlur=9;c.fillText(value,0,2,w-14);c.restore()
}
function skyline(x,y,w,h,night){
 c.save();c.translate(x,y);c.transform(1,.065,0,1,0,0)
 rect(0,0,w,h,2,grad(0,h,...(night?['#242349','#784682','#f48e74']:['#7963a4','#ffaf92','#fff2ba'])),null)
 c.save();c.clip()
 if(x>500&&x<740||w>400){oval(w*.71,h*.42,17,17,'#fff2ca',null);glow(w*.71,h*.42,59,'#ffeeba9e')}
 for(let i=0;i<w;i+=16){
  const height=h*(.16+Math.abs(Math.sin(i*9+x*.05)*.32))
  rect(i,h-height,16,height,0,i%3?'#594464':'#433f63',null)
  for(let j=0;j<height-6;j+=7)for(let m=0;m<3;m++)if(Math.sin(i*j+m)>0)rect(i+m*5+1,h-height+j+3,2,3,0,'#ffcf9d',null)
 }
 c.restore()
 for(let i=0;i<=w;i+=52)rect(i,-1,5,h+2,1,'#251f38',null)
 rect(0,h*.55,w,3,0,'#342843',null);rect(0,h-4,w,5,1,'#38273b',null)
 c.restore()
}
function scaled(fn,x,y,k,...args){c.save();c.translate(x,y);c.scale(k,k);fn(0,0,...args);c.restore()}
function floor(x,y,w,depth){
 const skew=w*.065
 block(x,y,w,depth,15,grad(y-depth*.6-15,depth*.65,'#88585a','#d09165','#a66753'),'#553243','#32273f')
 for(let j=8;j<depth;j+=13)face([[x+j*.61,y-j*.58-15],[x+w+j*.61,y+skew-j*.58-15],[x+w+j*.61,y+skew-j*.58-14]],'#4a22373a',null)
 face([[x,y-13],[x+w,y+skew-13],[x+w,y+skew-11],[x,y-11]],'#ffcd75',null)
}
function workspace(x,y,w,title,hue){
 floor(x,y,w,125)
 block(x+76,y-87,w,9,89+rise,'#786177',grad(y-170,100,'#34293e','#684150'),'#39283f')
 block(x,y-15,7,125,89+rise,'#897286','#372b48',grad(y-165,154,'#46324e','#6b4753'))
 for(let i=0;i<3;i++){const a=x+86+i*(w-28)/2;glow(a,y-117+(a-x)*.065,38,'#ffac576e')}
 sign(title,x+76+w/2,y-144-rise+w*.032,Math.min(w-15,248),hue,18)
}
function studioDesk(x,y,hue){
 shadow(x,y+4,46,13)
 for(const i of [-29,27])block(x+i,y,5,16,24,'#c5927b','#533647')
 block(x-34,y-22,66,27,6,'#f7bf84','#996042')
 rect(x-18,y-47,6,15,2,'#282031')
 rect(x-32,y-61,37,23,3,'#231e30')
 rect(x-30,y-59,33,18,2,grad(y-58,17,'#384c64','#202039'),null)
 for(let j=0;j<4;j++)rect(x-27,y-56+3*j,10+j%3*6,1.3,1,j%2?hue:'#e1d6ff',null)
 glow(x-13,y-49,22,hue+'55')
 oval(x+27,y-39,5,3,'#d18a54');rect(x+22,y-44,10,11,3,'#ffdbad');oval(x+27,y-44,5,2,'#804639')
 scaled(chair,x+8,y+7,1.42,hue)
}
function projectRoom(x,y,w,mission,title,crew,color){
 workspace(x,y,w,title,color)
 const count=crew.length
 const ac=title==='Acervo'
 const center=x+w/2+40
 c.save();c.translate(0,-rise*.63);rect(center-76,y-115,152,41,4,'#292543')
 if(ac){
  for(let i=0;i<49;i++){const h=3+24*Math.abs(Math.sin(i*.53)*Math.cos(i*.8));rect(center-72+i*3,y-94-h/2,1.8,h,1,'#56ffda',null)}
 }else for(let i=0;i<5;i++){
  const a=center-70+i*29;rect(a,y-111,25,32,2,accents[i],null)
  oval(a+13,y-102,5,5,'#fff6e6ae',null);rect(a+4,y-91,17,2,1,'#fff4df',null);rect(a+4,y-87,11,1,1,'#fff4df',null)
 }
 c.restore();scaled(plant,x+23,y-44,2.4)
 scaled(plant,x+w+41,y-50+w*.065,2.3)
 const tw=w*.73,ty=y-35+w*.032
 shadow(center,ty+9,tw*.54,15)
 for(const i of [-1,1])block(center+i*tw*.37,ty+13,10,15,28,'#aa705a')
 block(center-tw/2-12,ty-5-tw*.032,tw,48,8,'#efb477','#995542')
 for(let i=0;i<Math.min(4,Math.floor(tw/68));i++){
  const a=center-tw*.38+i*68
  rect(a,ty-38+(a-center)*.065,29,19,2,'#342e44')
  rect(a+3,ty-35+(a-center)*.065,23,12,1,i%2?'#9de0ee':'#ae8ae0',null)
 }
 if(!count)sign('D27',center,ty-9,61,color,13)
 crew.forEach((a,i)=>{
  const n=Math.ceil(count/2),row=i<n?0:1,l=row?count-n:n
  const ax=center+((i%n)-(l-1)/2)*Math.min(104,tw/l)-row*12
  const ay=ty+(row?18:-45)+(ax-center)*.065
  destinations.set(a.id,{x:ax,y:ay,meeting:true,mid:mission.id})
 })
 places.push({x:x+45,y:y-154,w,h:169,mission})
}
function scenery(){
 homes.clear();destinations.clear();places=[]
 const night=new Date().getHours()>=18||new Date().getHours()<6
 rect(0,0,W,H,0,grad(0,H,'#191734','#101023','#0e0e20'),null)
 glow(360,180,430,'#67558f88')
 const rows=Math.ceil(data.rooms.length/4)
 data.rooms.forEach((r,i)=>{
  const j=i%4,x=14+224*j,y=156+rise+Math.floor(i/4)*(176+rise)+j*14
  const hue=accents[r.id%8]
  floor(x,y,223,107)
  block(x+65,y-77,223,8,76+rise,'#776481','#49324b')
  skyline(x+68,y-150-rise,218,69+rise,night)
  block(x,y-15,5,107,76+rise,'#82627c','#422e49','#49384f')
  glow(x+66,y-88,54,'#ffb76568')
  const list=data.agents.filter(a=>a.active&&a.room===r.id)
  for(const lamp of [97,252]){
   const ly=y-124-rise
   rect(x+lamp,ly-10,2,21,1,'#302034',null)
   oval(x+lamp,ly+10,5,5,'#fff2b3','#d99241',1)
   glow(x+lamp,ly+12,32,'#ffc76b9c')
  }
  sign(r.name,x+173,y-129-rise,146,hue,15)
  scaled(plant,x+27,y-44,1.6)
  list.forEach((a,k)=>{
   const ax=x+(list.length===1?122:(r.flip?1-k:k)*96+69)
   const ay=y-37+(ax-x)*.065
   studioDesk(ax,ay,hue)
   homes.set(a.id,{x:ax+7,y:ay+10})
  })
  if(!list.length)scaled(sofa,x+119,y-48,2.4,hue)
 })
 const cy=rows*(176+rise)+141+rise
 floor(14,cy,895,120)
 block(86,cy-84,895,10,60+rise,'#594761','#392840')
 if(rise>20)skyline(406,cy-119-rise,555,59+rise,night)
 sign('D27 Studio',214,cy-99-rise*.55,212,'#ffbd47',26)
 for(let i=0;i<8;i++)block(30+9*i,cy-16-9*i,85,15,9,'#cc895e','#623f43')
 scaled(plant,130,cy-27,2.8)
 scaled(shelf,332,cy-112-rise*.55,2.35)
 scaled(plant,441,cy-39,3.2)
 scaled(sofa,549,cy-43,3.1,'#eda358')
 scaled(sofa,756,cy-29,3.1,'#e18550')
 sign('Café da agência',674,cy-69,188,'#ffdb8c',18)
 block(645,cy+1,10,14,22,'#bc8767')
 oval(655,cy-22,36,12,'#f7c084')
 scaled(plant,654,cy-27,1.35)
 scaled(plant,872,cy+3,3)
 const assigned=new Set()
 const list=groups()
 list.forEach((m,i)=>{
  const crew=m?[...new Set(m.tasks.map(t=>t.owner))].filter(n=>!assigned.has(n)&&data.agents.some(a=>a.active&&a.id===n)&&!list.some(other=>other&&other!==m&&other.tasks.some(t=>t.owner===n&&t.status===states[1]))).map(id=>({id})):[]
  crew.forEach(a=>assigned.add(a.id))
  const split=roomSplit(list[i-i%2],list[i-i%2+1])
  const x=i%2?split+24:14,y=cy+199+rise+Math.floor(i/2)*218+(i%2?split*.065:0),w=i%2?886-split:split
  const title=m?m.flow.replace(' editorial',''):(i%2?'Acervo':'Carrossel')
  projectRoom(x,y,w,m,title,crew,i%2?'#65ffe3':'#ffca65')
 })
}
function groups(){
 const ms=data.missions.filter(m=>!m.done&&(data.meeting===m.id||m.workspace)&&m.tasks.some(t=>t.status!==states[3]))
 ms.sort((a,b)=>Number(b.id===data.meeting)-Number(a.id===data.meeting))
 while(!ms.length||ms.length%2)ms.push(null)
 if(!ms.length)return [null,null]
 return ms
}
function roomSplit(a,b){
 const size=m=>m?m.tasks.length:3
 return Math.min(555,Math.max(330,443+26*(size(a)-size(b))))
}
function frame(t){
 requestAnimationFrame(frame)
 if(!data||document.hidden||t-(frame.last||0)<32)return
 const dt=Math.min(64,t-(frame.last||0));frame.last=t
 const ratio=Math.min(3,canvas.width/W)
 if(layer.width!==W*ratio||layer.height!==H*ratio||backlight!==new Date().getHours()){
  backlight=new Date().getHours()
  layer.width=W*ratio;layer.height=H*ratio;c=layer.getContext('2d');c.scale(ratio,ratio);c.lineJoin='round';scenery()
  c=canvas.getContext('2d')
 }
 c.clearRect(0,0,W,H);c.drawImage(layer,0,0,W,H);targets=[]
 const figures=[]
 for(const a of data.agents.filter(a=>a.active)){
  const home=homes.get(a.id),goal=destinations.get(a.id)||home
  if(!goal)continue
  let p=moving.get(a.id)||{...home}
  const key=goal.x+'-'+goal.y
  if(p.key!==key){
   p.key=key
   const lane=30+224*Math.round((p.x-30)/224)
   p.path=[{x:p.x,y:p.y+18},{x:lane,y:p.y+18},{x:lane,y:goal.y+16},{x:goal.x,y:goal.y+16},goal]
   if((!moving.has(a.id)&&!goal.meeting)||matchMedia('(prefers-reduced-motion: reduce)').matches){p.path=[];Object.assign(p,goal)}
  }
  const g=p.path[0]
  if(g){
   const dist=Math.hypot(g.x-p.x,g.y-p.y)
   const f=Math.min(1,dt*.38/(dist||1));p.x+=(g.x-p.x)*f;p.y+=(g.y-p.y)*f;if(f===1)p.path.shift()
  }
  moving.set(a.id,p);figures.push({a,p,meeting:goal.meeting})
 }
 figures.sort((a,b)=>a.p.y-b.p.y)
 for(const {a,p,meeting} of figures){
  const walk=!!p.path.length,scale=meeting?1.46:1.63
  c.save();c.translate(p.x,p.y);c.scale(scale,scale)
  sprite(a,{x:0,y:0},t,walk,meeting)
  if(!walk&&status(a.id)===1){
   rect(-13,-8,26,8,2,'#423554');rect(-10,-6,20,1.4,.5,'#7ff9ff',null)
   const v=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.sin(t/90)*1.4
   for(const h of [-1,1])oval(6*h,-7+v*h,2.3,1.7,presets(a).skin,outline,.7)
   glow(0,-8,15,'#73d9ff45')
  }
  c.restore()
  if(!walk){
   const px=p.x,py=p.y-(meeting?55:64)
   const width=meeting?58:90
   rect(px-width/2,py-15,width,19,7,'#13142bea','#f0c58a8a',.9)
   oval(px-width/2+7,py-5.5,3,3,colors[status(a.id)],null)
   c.fillStyle='#fff1d2';c.font='bold 12px Segoe UI';c.textAlign='center'
   c.fillText(nick(a)+(meeting?'':' · '+a.name),px+4,py-1,width-17)
  }
  targets.push([p.x-28,p.y-77,56,83,a])
 }
}
function resize(){
 if(!H||!map.clientWidth||!map.clientHeight)return
 const rows=Math.ceil(data.rooms.length/4)
 const next=Math.round(Math.min(84,Math.max(0,(map.clientHeight*W/Math.max(1,map.clientWidth)-rows*176-420)/(rows+2))))
 if(next!==rise){rise=next;layer.width=0}
 H=rows*176+420+rise*(rows+2)+(groups().length/2-1)*218
 const width=Math.min(map.clientWidth/W,map.clientHeight/(rows*176+420+rise*(rows+2)))*W*z
 canvas.style.width=width+'px'
 const scale=Math.max(1,Math.min(4,Math.ceil(width*devicePixelRatio/W*1.3),Math.floor(14000/H)))
 if(canvas.width!==W*scale||canvas.height!==H*scale){
  canvas.width=W*scale;canvas.height=H*scale
  canvas.getContext('2d').setTransform(scale,0,0,scale,0,0)
 }
}
export function draw(d,fn){
 data=d;click=fn;layer.width=0
 H=Math.ceil(data.rooms.length/4)*176+420+(groups().length/2-1)*218
 resize()
}
canvas.onclick=e=>{
 const x=e.offsetX*W/canvas.clientWidth,y=e.offsetY*H/canvas.clientHeight
 const hit=targets.findLast(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)
 if(hit)click(hit[4])
 else{
  const spot=places.find(q=>x>=q.x&&x<q.x+q.w&&y>q.y&&y<q.y+q.h)
  if(spot)document.dispatchEvent(new CustomEvent('roomselect',{detail:spot.mission?.id|| (spot===places[0]?'Carrossel editorial':'Acervo')}))
 }
}
canvas.style.cursor='pointer'
for(const [id,f] of [['plus',1.25],['minus',.8],['fit',0]])document.getElementById(id).onclick=()=>{z=Math.max(1,Math.min(4,z*f));resize()}
new ResizeObserver(resize).observe(map);requestAnimationFrame(frame)

