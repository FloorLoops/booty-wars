"""Side jobs on fal that are not card paintings (cutouts, depth, sounds, video).
python3 paint/jobs.py add <submit result file> | left | got <wait result file>   -> files in raw/jobs/<key>[-n].<ext>, answers in raw/jobs/<key>.json"""
import json,sys,os,urllib.request,ssl
R='/home/claude/booty/raw/jobs/'; os.makedirs(R,exist_ok=True); P=R+'_jobs.json'; D=json.load(open(P)) if os.path.exists(P) else {}
def save(): json.dump(D,open(P,'w'))
def left():
    o=[(k,v) for k,v in D.items() if v['st']=='out']; print('out',len(o),flush=True); print(json.dumps([{'index':i,'endpoint_id':v['ep'],'request_id':v['rq']} for i,(k,v) in enumerate(o)][:32],separators=(',',':')))
def urls(x,path=''):
    if isinstance(x,dict):
        if isinstance(x.get('url'),str): yield path,x['url']
        for k,v in x.items(): yield from urls(v,path+('-' if path else '')+k)
    elif isinstance(x,list):
        for i,v in enumerate(x): yield from urls(v,path+f'{i}')
if __name__=='__main__':
    import signal; signal.signal(signal.SIGPIPE,signal.SIG_DFL); c=sys.argv[1]
    if c=='add':
        for f in sys.argv[2:]:
            for j in json.load(open(f))['jobs']:
                if j.get('request_id'): D.setdefault(j['submission_key'],{'ep':j['endpoint_id'],'rq':j['request_id'],'st':'out'})
        save(); left()
    elif c=='left': left()
    elif c=='got':
        by={v['rq']:k for k,v in D.items()}
        for j in json.load(open(sys.argv[2]))['jobs']:
            k=by.get(j['request_id']); s=j.get('status')
            if not k or D[k]['st']!='out' or s=='pending': continue
            if s!='completed' or not j.get('result'): D[k]['st']='no'; print('DECLINED',k,(j.get('field_error_codes') or [j.get('error','')])[0]); continue
            r=j['result']; json.dump(r,open(R+k+'.json','w')); n=[]
            for path,u in urls(r):
                ext=u.split('?')[0].rsplit('.',1)[-1][:4]; f=f'{R}{k}{"-"+path if path else ""}.{ext}'
                try:
                    q=urllib.request.Request(u,headers={'User-Agent':'curl/8'}); open(f,'wb').write(urllib.request.urlopen(q,timeout=120).read()); n.append(os.path.basename(f))
                except Exception as e: print('could not fetch',k,path,e)
            D[k]['st']='ok'; print('ok',k,n)
        save(); left()
