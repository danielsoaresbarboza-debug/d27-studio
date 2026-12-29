# monta o pacote: python3 empacota.py NOVA DESTINO base.txt(sha256sum do PC) versao "novidades"
import sys,os,hashlib,json,shutil,time,re
nova,dest,base,ver,nov=sys.argv[1:6];B={}
for l in open(base):
    h,p=l.rstrip('\n').split('  ',1);B[p.lstrip('./').lstrip('*')]=h
sha=lambda f:hashlib.sha256(open(f,'rb').read()).hexdigest();A={};b={}
for r,_,fs in os.walk(nova):
    for f in fs:
        p=os.path.relpath(os.path.join(r,f),nova).replace('\\','/')
        if re.match(r'(copias|atualizacoes|saidas|versoes|referencias|cache-apps|stories-local|lively)/|(minha|meu)',p) or not re.search(r'\.(mjs|js|css|html|webp|png|ico|webmanifest|jpg|woff2|md|cmd|py)$|^versao\.json$',p) or p in('CONTINUIDADE-CERBERUS.md','RELATORIO-GPT.md'):continue
        h=sha(os.path.join(nova,p))
        if B.get(p)==h:continue
        A[p]=h;b[p]=B.get(p);d=os.path.join(dest,'arquivos',p);os.makedirs(os.path.dirname(d),exist_ok=True);shutil.copyfile(os.path.join(nova,p),d)
json.dump({'id':ver+'-'+str(int(time.time())),'versao':ver,'novidades':nov,'base':b,'arquivos':A},open(os.path.join(dest,'manifesto.json'),'w'),ensure_ascii=False,indent=1);print(len(A),'arquivos');[print(' ',k,'novo' if b[k] is None else '') for k in A if not k.startswith('web/retratos')]
