# Reads saved run-status answers, matches each painting to its card by the scene text, downloads new ones.
import json,sys,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
base='/home/claude/booty/paint'; scenes=json.load(open(base+'/scenes.json')); db_p=base+'/done.json'
done=json.load(open(db_p)) if os.path.exists(db_p) else {}
norm=lambda t: re.sub(r'\s+',' ',t).strip()
S={k:norm(v['text']) for k,v in scenes.items()}
loose=[]; fresh=set()
def match(p,full):
    p=norm(p)
    return [k for k,t in S.items() if (t in p if full else p[:150]==t[:150] or t.startswith(p[:150]))]
for f in sys.argv[1:]:
    j=json.load(open(f)); mp={m['generation_id']:match(m.get('prompt',''),True) for m in j.get('media',[])}
    bad=[]
    for g in j['generations']:
        if g.get('model_id')=='iterator': continue
        hit=mp.get(g['id']) or match(g.get('prompt') or '',False)
        if g['status']=='failed': bad.append((hit or ['?'])[0]+':'+str(g.get('failure_reason'))); continue
        if g['status']!='completed': continue
        if not g.get('content_url'): continue
        if len(hit)!=1: loose.append((g['id'],g['content_url'])); continue
        fresh.add(hit[0]); L=done.setdefault(hit[0],[])
        if not any(x['gen']==g['id'] for x in L): L.append({'gen':g['id'],'url':g['content_url']})
    print(j.get('status_counts'),'failed:',' '.join(bad))
json.dump(done,open(db_p,'w'))
os.makedirs('/home/claude/booty/raw/loose',exist_ok=True); jobs=[]
for k,v in done.items():
    x=v[-1]; out=f'/home/claude/booty/raw/{k}.png'; tag=out+'.gen'
    if os.path.exists(tag) and open(tag).read()==x['gen'] and os.path.exists(out): continue
    if os.path.exists(out) and k not in fresh: continue
    if os.path.exists(out):
        os.makedirs('/home/claude/booty/raw/old3',exist_ok=True); b=f'/home/claude/booty/raw/old3/{k}.png'
        if not os.path.exists(b): os.replace(out,b)
    jobs.append((x['url'],out,x['gen']))
have=set(open('/home/claude/booty/raw/'+n).read() for n in os.listdir('/home/claude/booty/raw') if n.endswith('.gen'))
for g,u in loose:
    out=f'/home/claude/booty/raw/loose/{g}.png'
    if g in have or os.path.exists(out): continue
    jobs.append((u,out,None))
def go(a):
    u,out,g=a; r=subprocess.run(['curl','-sS','-m','90','-o',out,'-w','%{http_code}',u],capture_output=True,text=True)
    if r.stdout!='200':
        if os.path.exists(out): os.remove(out)
        return out+' '+r.stdout+r.stderr[:80]
    if g: open(out+'.gen','w').write(g)
with ThreadPoolExecutor(6) as ex: print([x for x in ex.map(go,jobs) if x])
miss=[k for k in scenes if not os.path.exists(f'/home/claude/booty/raw/{k}.png')]
print('new',len(jobs),'have',len(scenes)-len(miss),'of',len(scenes),'| loose',len(os.listdir('/home/claude/booty/raw/loose')),'| missing',len(miss),' '.join(miss) if len(miss)<75 else '')
