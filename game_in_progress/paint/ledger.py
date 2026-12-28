"""Keep track of every fal job. add: python3 paint/ledger.py add <submit result file>   got: python3 paint/ledger.py got <wait result file>   left: what is still out"""
import json,sys,subprocess,os,re
R='/home/claude/booty/'; L=R+'paint/ledger.json'; D=json.load(open(L)) if os.path.exists(L) else {}
def js(f): t=open(f).read(); return json.loads(t[t.index('{'):t.rindex('}')+1])
PRICE={'openai/gpt-image-2.6/sunburst/edit':.56,'bytedance/seedream/v5.5/edit':.1305,'google/nano-banana-3/edit':.19}
def left():
    o=[(k,v) for k,v in D.items() if v['st']=='out']; print('out',len(o)); print(json.dumps([{'index':i,'endpoint_id':v['ep'],'request_id':v['rq']} for i,(k,v) in enumerate(o)][:32]).replace(': ',':').replace(', ',','))
cmd=sys.argv[1]
if cmd=='add':
    for f in sys.argv[2:]:
        d=js(f)
        if d.get('status')!='submitted': print('NOT ALL SUBMITTED',d.get('status'),d.get('batch_status'),json.dumps({k:d[k] for k in d if 'cost' in k or 'est' in k})[:400])
        for j in d.get('jobs',[]):
            if not j.get('request_id'): print('no id',j.get('submission_key'),j.get('status')); continue
            r=(j.get('recipe') or {}).get('input',{}); D[j['submission_key']]={'ep':j['endpoint_id'],'rq':j['request_id'],'st':'out','p':r.get('prompt',''),'sz':r.get('image_size') or r.get('aspect_ratio')}
    left()
elif cmd=='got':
    by={v['rq']:k for k,v in D.items()}
    for f in sys.argv[2:]:
        for j in js(f).get('jobs',[]):
            k=by.get(j.get('request_id')); 
            if not k: continue
            v=D[k]; u=((j.get('result') or {}).get('images') or [{}])[0].get('url'); u=u or ((j.get('media') or [{}])[0].get('url'))
            if u and v['st']!='ok':
                n=k; c=subprocess.run(['curl','-sS','-m','180','-o',f'{R}raw/fal/{n}.png','-w','%{http_code}',u],capture_output=True,text=True).stdout; v.update(st='ok' if c=='200' else 'out',url=u,cost=((j.get('result') or {}).get('usage') or {}).get('cost') or PRICE.get(v['ep'],0)); print('ok',k,c); open(R+'raw/fal/urls.txt','a').write(f'{n} {u}\n')
            elif j.get('status')=='failed': v['st']='no'; v['why']=(j.get('field_error_codes') or [j.get('error','')])[0]; print('DECLINED' if 'policy' in str(v['why']) else 'FAILED',k,v['why'])
    left()
elif cmd=='left': left()
elif cmd=='cost': print('jobs',len(D),'spent about $%.2f'%sum(v.get('cost') or 0 for v in D.values() if v['st']=='ok'),'declined',sum(v['st']=='no' for v in D.values()))
elif cmd=='url':
    for k in sys.argv[2:]: print(k,D.get(k,{}).get('url'))
json.dump(D,open(L,'w'),indent=0)
