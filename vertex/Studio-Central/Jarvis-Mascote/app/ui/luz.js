'use strict';
/* A mesma esfera de luz da Central. */
window.LUZ = `precision highp float;
uniform vec2 R;uniform float T,F,E,V,L;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){return n(p)*.55+n(p*2.03+7.)*.28+n(p*4.1+3.)*.17;}
mat2 r(float a){float s=sin(a),c=cos(a);return mat2(c,-s,s,c);}
void main(){
vec2 u=(gl_FragCoord.xy*2.-R)/min(R.x,R.y)*1.22;
float br=1.+.012*sin(T*1.1)+V*.035;
float S=.70*br;
float a=atan(u.y,u.x);
float wob=(n(vec3(cos(a)*1.6,sin(a)*1.6,F*.9))-.5)*(.012+.05*V+.02*E);
float d=length(u)/(S+wob);
vec3 col=vec3(0.);
float hal=exp(-max(d-1.,0.)*4.6)*step(1.,d);
col+=vec3(.05,.24,.75)*hal*(.42+.22*V+.12*E);
col+=vec3(.25,.65,1.)*exp(-abs(d-1.)*46.)*.38;
if(d<1.){
float z=sqrt(1.-d*d);
vec3 N=vec3(u/(S+wob),z);
float fr=pow(1.-z,2.4);
vec3 acc=vec3(0.);
for(int i=0;i<9;i++){
float k=float(i)/8.;
vec3 p=vec3(N.xy,mix(z,-z,k));
p.xz*=r(F*.32);p.xy*=r(F*.13+.5);
vec3 q=p*1.12;
vec3 w=vec3(fb(q+F*.22),fb(q+vec3(5.2,1.3,-F*.18)),fb(q+vec3(-2.,F*.2,8.)));
float v=fb(q+w*2.3);
float rid=pow(1.-abs(v*2.-1.),10.);
float vv=smoothstep(.42,.8,v);
float fade=(1.-k*.65)*smoothstep(1.,.55,length(p));
acc+=mix(vec3(.05,.28,.95),vec3(.22,.74,1.),rid)*rid*fade*.40;
acc+=vec3(.02,.09,.36)*vv*fade*.20;
}
float core=exp(-dot(N.xy,N.xy)*5.5);
col=vec3(.008,.025,.075)+acc*(.95+.7*E+.7*V);
col+=vec3(.12,.42,1.)*core*(.16+.28*V+.14*E);
col+=vec3(.12,.50,1.)*fr*.85;
vec2 sp=N.xy-vec2(-.42,.52);
col+=vec3(.7,.88,1.)*exp(-dot(sp*vec2(1.,1.7)*r(.7),sp*vec2(1.,1.7)*r(.7))*16.)*.15;
float lo=pow(max(dot(N,normalize(vec3(.5,-.75,.25))),0.),5.);
col+=vec3(.05,.55,.8)*lo*.4;
}
for(int j=0;j<2;j++){
float rr=1.03+.0*float(j);
mat2 tl=r(.38);
vec2 e=tl*u;
float tq=.27;
float er=length(vec2(e.x,e.y/tq));
float back=step(0.,e.y);
float vis=(back>.5&&d<1.)?0.:1.;
float ang=atan(e.y/tq,e.x);
float A=L;
float dl=mod(A-ang,6.2831853);
float w=abs(er-rr)*mix(tq,1.,abs(cos(ang)));
if(j==0){
col+=vec3(.3,.7,1.)*exp(-w*230.)*.10*vis;
col+=vec3(.45,.85,1.)*exp(-w*170.)*exp(-dl*1.7)*.75*vis;
}else{
vec2 m=vec2(cos(A)*rr,sin(A)*rr*tq);
float dm=length(e-m);float mb=step(0.,sin(A));
float mv=(mb>.5&&d<1.)?0.:1.;
float sz=1.-.18*sin(A);
col+=(vec3(.85,.97,1.)*smoothstep(.026*sz,.014*sz,dm)+vec3(.2,.6,1.)*exp(-dm*21.)*.65)*mv;
}
}
if(L>=0.&&V>.01&&d>1.){float x=d-1.;float rp=sin((x*13.-T*5.));col+=vec3(.12,.45,1.)*pow(max(rp,0.),14.)*exp(-x*5.5)*V*.38;}
col=1.-exp(-col*1.55);
col+=(h(vec3(gl_FragCoord.xy,T))-.5)*.012;
float bo=1.-smoothstep(1.06,1.21,max(abs(u.x),abs(u.y)));col=max(col,0.)*bo;float al=max(max(col.r,max(col.g,col.b)),(1.-smoothstep(.985,1.,d)));gl_FragColor=vec4(col,al);
}`;
