import json,sys
D='/tmp/mdx-compare/cmp/'
def load(n):
    s=open(D+n+'.json',encoding='utf8').read()
    if s.startswith('J='): s=s[2:]
    return json.loads(s.replace('\r\n','\n'))['els']
pre,w=sys.argv[1],sys.argv[2]
L=load(f'{pre}-live-{w}');O=load(f'{pre}-ours-{w}')
def paths(A): return {k.split('|')[0] for k in A}
for nm,A,B in (('ONLY LIVE',L,O),('ONLY OURS',O,L)):
  print('=====',nm); PB=paths(B); miss={k for k in A if k not in B}; shown=set()
  for k,v in A.items():
    if k not in miss: continue
    p=k.split('|')[0]; par=p.rsplit('>',1)[0]
    if any(m.split('|')[0]==par for m in [par+'|1']) and (par+'|1') in miss: continue
    if p in shown: continue
    shown.add(p)
    n=sum(1 for m in miss if m.split('|')[0]==p)
    print(v['y'],'x%d'%n,'>'.join(p.split('>')[-3:])[-120:],'|',v['t'][:40])
