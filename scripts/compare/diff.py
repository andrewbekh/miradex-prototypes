import json, sys, re, collections
D='/tmp/mdx-compare/cmp/'
def load(n):
    s=open(D+n+'.json',encoding='utf8').read()
    if s.startswith('J='): s=s[2:]
    s=s.replace('\r\n','\n')
    return json.loads(s)['els']
pre=sys.argv[1]; w=sys.argv[2]
L=load(f'{pre}-live-{w}'); O=load(f'{pre}-ours-{w}')
norm=lambda v: re.sub(r'url\("?https?://[^/]+/','url("/',v) if isinstance(v,str) else v
tail=lambda k: '>'.join(k.split('|')[0].split('>')[-2:])[:110]
onlyL=[k for k in L if k not in O]; onlyO=[k for k in O if k not in L]
print('live',len(L),'ours',len(O),'only live',len(onlyL),'only ours',len(onlyO))
agg=collections.defaultdict(list)
for k in L:
    if k not in O: continue
    a,b=L[k],O[k]
    for p in a:
        if p in ('y','t'): continue
        va,vb=norm(a[p]),norm(b[p])
        if p in('x','w','h'):
            if abs(va-vb)>1: agg[(p,'Δ')].append((k,va,vb))
        elif va!=vb: agg[(p,va,vb)].append((k,))
    if a['t']!=b['t']: agg[('TEXT',a['t'][:40],b['t'][:40])].append((k,))
for key,v in sorted(agg.items(),key=lambda x:-len(x[1])):
    s=v[0]
    print(len(v), key if key[1]!='Δ' else key[0]+' size', '|', tail(s[0]), (s[1:] if len(s)>1 else ''), '|', L[s[0]]['t'][:30])
def grp(ks):
    c=collections.Counter(tail(k) for k in ks); return c.most_common(25)
print('--- only live'); [print(n,t) for t,n in grp(onlyL)]
print('--- only ours'); [print(n,t) for t,n in grp(onlyO)]
