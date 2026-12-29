"""Gera os retratos e hologramas da equipe a partir das 10 artes do Daniel. Uso: retratos.py <pasta das artes> <pasta web/retratos>"""
import cv2,numpy as np,sys,os
A,R=sys.argv[1],sys.argv[2]
ESP={ # arte, olhos, elipse do rosto (cx,cy,rx,ry), contorno da gola da esquerda para a direita
'gerencia':('01-gerente',[(413,342),(625,342)],(512,410,205,280),[(0,560),(305,560),(320,650),(430,735),(500,860),(560,770),(700,650),(715,560),(1024,560)]),
'estrategia':('02-estrategia',[(391,277),(640,277),(391,356),(640,356)],(515,400,170,250),[(0,560),(345,560),(355,650),(440,715),(500,800),(550,790),(610,695),(670,640),(680,560),(1024,560)]),
'inteligencia':('03-inteligencia',[(411,347),(613,347)],(512,400,205,265),[(0,570),(350,570),(352,650),(510,745),(665,655),(670,570),(1024,570)]),
'editorial':('04-editorial',[(413,393),(610,393)],(512,455,180,245),[(0,690),(362,690),(370,745),(545,790),(655,745),(660,690),(1024,690)]),
'audiovisual':('05-audiovisual',[(410,373),(617,373)],(512,470,160,215),[(0,620),(362,620),(372,690),(480,765),(655,690),(660,620),(1024,620)]),
'arte':('06-arte',[(416,420),(610,420)],(512,500,165,205),[(0,640),(382,640),(400,690),(430,760),(480,950),(510,770),(560,740),(640,690),(645,640),(1024,640)]),
'social':('07-social',[(385,298),(640,298)],(515,340,235,275),[(0,560),(325,560),(335,625),(440,690),(480,870),(530,840),(565,690),(675,625),(680,560),(1024,560)]),
'tecnologia':('08-tecnologia',[(413,380),(621,380)],(517,430,185,250),[(0,570),(300,570),(320,650),(430,715),(480,850),(520,740),(705,650),(720,570),(1024,570)]),
'pesquisa':('09-pesquisa',[(418,358),(617,358)],(515,430,185,250),[(0,640),(365,640),(375,690),(460,750),(480,920),(530,780),(655,700),(660,640),(1024,640)]),
'operacoes':('10-operacoes',[(400,328),(647,328)],(520,330,200,230),[(0,560),(262,560),(300,630),(420,700),(440,770),(550,820),(590,710),(740,620),(775,560),(1024,560)])}
COR={'gerencia':'#ffbf00','estrategia':'#4fd1b5','inteligencia':'#6fb1ff','editorial':'#b79bff','audiovisual':'#ff8fc0','arte':'#5fd4ea','social':'#ffa26b','tecnologia':'#9fd8e6','pesquisa':'#8fd46a','operacoes':'#8fd0e6'}
hexa=lambda h:np.array([int(h[i:i+2],16) for i in(5,3,1)],np.float32)/255
AMB='#ffb21d'
# h: gira o tom; c: força da cor; l: luz; t: tinta (a,b); k: o mesmo só para cabelo, crista e barbatana; o: olhos; d: detalhe; f: espelha
P={
14:('estrategia',{}),9:('estrategia',dict(t=(-7,-26),c=.55,l=.93,o='#8fd8ff',d='riscos',f=1)),15:('estrategia',dict(t=(20,4),c=.9,l=.98,o='#ffd27a',d='pontos')),13:('estrategia',dict(l=.55,c=.9,t=(-2,-6),k=dict(t=(6,26),l=1.25),o='#ffb21d',d='linha',f=1)),
1:('inteligencia',{}),11:('inteligencia',dict(h=48,o='#ffc34d',d='lente')),26:('inteligencia',dict(h=-62,o='#a8ffe0',d='pontos',f=1)),10:('inteligencia',dict(h=128,c=.92,o='#ffe2a0',d='linha')),
29:('editorial',{}),3:('editorial',dict(l=.86,c=.35,t=(0,-7),k=dict(l=.55,c=.2),o='#ff9d5c',d='riscos',f=1)),19:('editorial',dict(t=(20,2),c=.9,k=dict(t=(30,-4),l=.92),o='#ffd0c0',d='pontos')),2:('editorial',dict(l=1.27,c=.6,k=dict(l=1.2,c=.5),o='#7fd0ff',d='riscos',f=1)),6:('editorial',dict(c=.85,k=dict(t=(-2,-42),l=.86),o='#8fb8ff',d='linha')),
4:('audiovisual',{}),20:('audiovisual',dict(h=-48,o='#8fe6ff',d='riscos',f=1)),21:('audiovisual',dict(h=38,l=1.03,o='#ffe08a',d='pontos')),24:('audiovisual',dict(h=-118,c=.9,o='#ffd24d',d='faixa',f=1)),28:('audiovisual',dict(c=.3,l=1.12,o='#ffd24d',d='linha')),
7:('arte',{}),17:('arte',dict(t=(4,30),l=1.0,o='#7fe0ff',d='pontos',f=1)),22:('arte',dict(t=(-8,-34),l=.86,o='#bfe8ff',d='lente')),23:('arte',dict(t=(30,-4),l=.98,o='#ffc0dc',d='linha',f=1)),30:('arte',dict(t=(-34,12),l=.84,o='#d8ff8a',d='riscos')),
5:('social',{}),12:('social',dict(h=30,c=.95,l=1.12,o='#6fd0a0',d='riscos',f=1)),
16:('tecnologia',{}),25:('tecnologia',dict(h=95,o='#d9b8ff',d='linha',f=1)),27:('tecnologia',dict(h=-58,o='#b8ff9a',d='pontos')),31:('tecnologia',dict(h=162,c=.95,o='#ffc0d0',d='riscos',f=1)),33:('tecnologia',dict(h=-128,c=1.05,l=1.03,o='#ffe07a',d='lente')),
0:('gerencia',{}),8:('operacoes',dict(d='fone',o='#ffcf70')),32:('pesquisa',{})}
RES={'estrategia':[dict(t=(-26,14),l=.88,c=.8,o='#d6ff9a',d='faixa'),dict(l=1.22,c=.25,o='#9fd8ff',d='linha',f=1)],'inteligencia':[dict(h=88,o='#ffb8f0',d='riscos',f=1),dict(c=.22,l=1.12,o='#ffffff',d='faixa')],'editorial':[dict(t=(-24,8),c=.8,o='#c8ff9a',d='faixa'),dict(t=(6,30),l=1.1,o='#ffd24d',d='linha',f=1)],'audiovisual':[dict(h=-85,o='#a8fff0',d='lente'),dict(h=82,k=dict(h=30),o='#fff0b0',d='riscos',f=1)],'arte':[dict(t=(14,-36),l=.86,o='#e0c0ff',d='faixa'),dict(c=.3,l=.7,o='#ffd24d',d='pontos',f=1)],'social':[dict(h=-38,l=.96,o='#ffd0e8',d='pontos',f=1),dict(c=.22,l=1.1,o='#7fd0ff',d='faixa')],'tecnologia':[dict(h=45,o='#9fc0ff',d='faixa',f=1),dict(c=.2,l=1.15,o='#ffb21d',d='lente')]}
liso=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lab(i):return cv2.cvtColor(np.clip(i,0,1).astype(np.float32),cv2.COLOR_BGR2Lab)
def bgr(l):return np.clip(cv2.cvtColor(l.astype(np.float32),cv2.COLOR_Lab2BGR),0,1)
def muda(L,p,fria):
    L=L.copy();h=np.radians(p.get('h',0));a,b=L[...,1].copy(),L[...,2].copy()
    # a luz quente da borda continua quente quando a pele é de cor fria
    w=np.ones_like(a)
    if fria and h:ang=np.degrees(np.arctan2(b,a));w=1-.75*np.exp(-((ang-68)/26)**2)*liso(8,26,np.hypot(a,b))
    r=h*w;c=p.get('c',1);L[...,1]=(a*np.cos(r)-b*np.sin(r))*c;L[...,2]=(a*np.sin(r)+b*np.cos(r))*c
    if 't' in p:m=np.sin(np.pi*np.clip(L[...,0]/100,0,1))**.7;L[...,1]+=p['t'][0]*m;L[...,2]+=p['t'][1]*m
    g=p.get('l',1);L[...,0]=np.where(g>1,100*(L[...,0]/100)**(1/g),L[...,0]*(g+(1-g)*(L[...,0]/100)**2));return L
def feito(esp,p):
    arte,olhos,(cx,cy,rx,ry),gola=ESP[esp];I=cv2.imread(f'{A}/{arte}.png',-1).astype(np.float32)/255;i,al=I[...,:3],I[...,3];S=1024;y,x=np.mgrid[0:S,0:S].astype(np.float32)
    # a cor escondida atrás do recorte não vaza na borda
    m=(al>.97).astype(np.float32);bl=lambda v:cv2.GaussianBlur(v,(0,0),5);i=np.where((al>.9)[...,None],i,(bl(i*m[...,None])/np.maximum(bl(m),1e-3)[...,None]))
    q=np.zeros((S,S),np.float32);cv2.fillPoly(q,[np.array([(0,0)]+gola+[(S,0)],np.int32)],1);pele=cv2.GaussianBlur(q,(0,0),5)
    rosto=1-liso(.86,1.16,np.sqrt(((x-cx)/rx)**2+((y-cy)/ry)**2));L0=lab(i);fria=esp in('inteligencia','audiovisual','tecnologia');sep=lambda v:v[...,None]
    L=muda(L0,p,fria)
    if 'k' in p:L2=muda(L0,p['k'],fria);L=L*sep(rosto)+L2*sep(1-rosto)
    L=L0*sep(1-pele)+L*sep(pele)
    d=np.zeros((S,S),np.float32);luz=np.zeros((S,S),np.float32);D=p.get('d');ex,ey,dx,dy=olhos[0][0],np.mean([o[1] for o in olhos]),olhos[1][0],olhos[-1][1];mx=(ex+dx)/2;U=4
    def traco(pts,g,alvo):
        pts=np.array(pts,np.float32);c=np.zeros((S,S),np.float32);cv2.polylines(c,[np.int32(pts*16)],False,1.,g,cv2.LINE_AA,4);np.maximum(alvo,c,out=alvo)
    def curva(p0,p1,p2,n=24):t=np.linspace(0,1,n)[:,None];return (1-t)**2*np.array(p0)+2*t*(1-t)*np.array(p1)+t*t*np.array(p2)
    e=(dx-ex)/2
    if D=='riscos':
        for s in(-1,1):
            for k in range(3):traco(curva((mx+s*(e*1.62-k*5),dy+48+k*25),(mx+s*e*1.15,dy+62+k*27),(mx+s*(e*.72+k*9),dy+84+k*29)),8-k,d)
    if D=='faixa':
        b=np.exp(-(np.abs((y-ey-5-((x-mx)/330)**2*20)/(34 if len(olhos)<3 else 66))**4));olh=sum(np.exp(-(((x-ox)/46)**2+((y-oy)/20)**2)**2) for ox,oy in olhos);d=np.maximum(d,b*rosto*.8*(1-np.clip(olh,0,1)))
    if D=='linha':traco([(mx,ey-215),(mx,ey-40)],9,d);[traco([(mx+s*20,ey-150),(mx+s*20,ey-62)],5,d) for s in(-1,1)]
    if D=='pontos':
        for a,b,r in[(0,-118,9),(0,-86,7),(0,-60,5)]+[(s*(e*1.28+j*11),44+j*17,6-j) for s in(-1,1) for j in range(3)]:cv2.circle(luz,(int((mx+a)*16),int((ey+b)*16)),int(r*16),1.,-1,cv2.LINE_AA,4)
    co=hexa(p.get('o',AMB));
    # pintura: segue a luz da pele, não é adesivo
    if d.max()>0:
        d=cv2.GaussianBlur(d,(0,0),1.6)*pele*al;tin=lab(np.broadcast_to(co*.72,(8,8,3)).copy())[0,0];M=L.copy();M[...,1]=tin[1];M[...,2]=tin[2];M[...,0]=np.clip(L[...,0]*.62+tin[0]*.3,0,100);L=L*sep(1-d*.86)+M*sep(d*.86)
    i=bgr(L)
    if 'o' in p:
        for(ox,oy)in olhos:
            r=np.hypot(x-ox,(y-oy)*1.15);w=(1-liso(15,25,r));v=i.max(2)*1.15;i=i*sep(1-w*.88)+sep(np.clip(v,0,1))*(co*.85+.15)*sep(w*.88)+co*sep(np.exp(-(r/26)**2)*.13)
    if luz.max()>0:luz=cv2.GaussianBlur(luz,(0,0),1.2);i=i*sep(1-luz*.9)+(co*.75+.25)*sep(luz*.9)+co*sep(cv2.GaussianBlur(luz,(0,0),9)*.8)
    if D=='lente': # visor fino sobre um olho
        ox,oy=olhos[1] if len(olhos)<3 else (dx,ey);a=np.zeros((S,S),np.float32)
        for r,g in((56,5),(68,2)):cv2.circle(a,(int(ox*16),int(oy*16)),r*16,1.,g,cv2.LINE_AA,4)
        for t in np.linspace(0,2*np.pi,24,endpoint=False):cv2.line(a,(int((ox+61*np.cos(t))*16),int((oy+61*np.sin(t))*16)),(int((ox+66*np.cos(t))*16),int((oy+66*np.sin(t))*16)),1.,2,cv2.LINE_AA,4)
        cv2.polylines(a,[np.int32(np.array([(ox+56,oy),(ox+112,oy+10),(ox+146,oy+40)])*16)],False,1.,5,cv2.LINE_AA,4);a=cv2.GaussianBlur(a,(0,0),.8);dn=(np.hypot(x-ox,y-oy)<56).astype(np.float32);i=i*sep(1-a*.92)+(co*.6+.4)*sep(a*.92)+co*sep(cv2.GaussianBlur(a,(0,0),10)*.55+cv2.GaussianBlur(dn,(0,0),3)*.09)
    if D=='fone':
        a=np.zeros((S,S),np.float32);px,py=758,392
        for r,cinza in((46,.13),(36,.3),(24,.1)):
            c=np.zeros((S,S),np.float32);cv2.ellipse(c,(px*16,py*16),(int(r*.62*16),r*16),0,0,360,1.,-1,cv2.LINE_AA,4);i=i*sep(1-c)+sep(c*(cinza+.12*liso(py+r,py-r,y)));al=np.maximum(al,c)
        h=np.zeros((S,S),np.float32);cv2.polylines(h,[np.int32(curva((px-6,py+38),(px-20,py+150),(600,py+128))*16)],False,1.,6,cv2.LINE_AA,4);i=i*sep(1-h)+sep(h*.42);al=np.maximum(al,h);z=np.zeros((S,S),np.float32);cv2.circle(z,(598*16,(py+128)*16),9*16,1.,-1,cv2.LINE_AA,4);cv2.ellipse(z,(px*16,py*16),(5*16,12*16),0,0,360,1.,-1,cv2.LINE_AA,4);i=i*sep(1-z)+hexa('#ffc95c')*sep(z)+hexa('#ffb21d')*sep(cv2.GaussianBlur(z,(0,0),10)*.9)
    # distintivo da gola: âmbar no chefe, a cor de cada um nos outros
    if 'o' in p and D!='fone':
        L3=lab(i);amb=liso(28,55,L3[...,2])*liso(38,62,L3[...,0])*(1-pele);amb=cv2.GaussianBlur(amb,(0,0),1.5)*(y>680);v=i.max(2);i=i*sep(1-amb)+(co*.9+.1)*sep(v*amb)
    i=np.clip(i,0,1)
    return (i[:,::-1],al[:,::-1]) if p.get('f') else (i,al)
def quadro(i,al,esp):
    z=dict(audiovisual=910,estrategia=800,editorial=850,arte=830).get(esp,810);top=-46;x0=512-z//2
    M=np.float32([[1,0,-x0],[0,1,-top]]);w=lambda v:cv2.warpAffine(v,M,(z,z),flags=cv2.INTER_LINEAR,borderValue=0);return w(i*al[...,None]),w(al)
def salva(nome,i,al,esp,setor=None):
    pi,a=quadro(i,al,esp);c=hexa(COR[esp]);S=480;pi=cv2.resize(pi,(S,S),interpolation=cv2.INTER_AREA);a=cv2.resize(a,(S,S),interpolation=cv2.INTER_AREA);y,x=np.mgrid[0:S,0:S]/S
    g=np.exp(-(((x-.5)/.42)**2+((y-.42)/.46)**2));f=np.float32([.055,.04,.022])+c*(g*.27)[...,None];p=f*(1-a[...,None])+pi;grava=lambda n,v,q=88:cv2.imwrite(f'{R}/{n}.webp',(np.clip(v,0,1)*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,q])
    grava(nome,p)
    if setor:grava(setor,cv2.resize(p.astype(np.float32),(320,320),interpolation=cv2.INTER_AREA))
    if not nome.startswith('p'):return
    H=360;pi,a=[cv2.resize(v,(H,H),interpolation=cv2.INTER_AREA) for v in(pi,a)];y,x=np.mgrid[0:H,0:H]/H;co=pi/np.maximum(a,.02)[...,None];lu=co.max(2)
    gx=cv2.Sobel(cv2.GaussianBlur(a,(0,0),2.2),cv2.CV_32F,1,0);gy=cv2.Sobel(cv2.GaussianBlur(a,(0,0),2.2),cv2.CV_32F,0,1);rim=np.clip(np.hypot(gx,gy)*1.5,0,1)*a
    linha=1-.2*(np.arange(H)%4<1.5).astype(np.float32)[:,None];co=co*.8+c*(lu*.3)[...,None]+(c*.7+.3)*(rim*.75)[...,None];co=np.clip(co*1.12,0,1)*linha[...,None]
    pe=1-liso(.72,.985,y);la=liso(0,.08,x)*liso(0,.08,1-x);av=np.clip(a*(.74+.26*lu)*linha+cv2.GaussianBlur(a,(0,0),7)*(1-a)*.3,0,1)*pe*la;halo=co*a[...,None]+c*(1-a[...,None])
    cv2.imwrite(f'{R}/h{nome[1:]}.webp',(np.dstack([np.clip(halo,0,1),av])*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,86])
CHEFE={14:'estrategia',1:'inteligencia',29:'editorial',4:'audiovisual',7:'arte',5:'social',16:'tecnologia',0:'gerencia'}
if __name__=='__main__':
    for n,(esp,p) in P.items():salva(f'p{n:02d}',*feito(esp,p),esp,CHEFE.get(n))
    for esp,l in RES.items():
        for k,p in enumerate(l):salva(f'reserva-{esp}-{k+1}',*feito(esp,p),esp)
