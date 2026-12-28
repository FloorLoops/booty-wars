# Downloads finished paintings whose links the status answer left out. Rows: generation id | title as in the link | mm:ss | signature
import json,re,sys,os,subprocess,urllib.parse as U
from concurrent.futures import ThreadPoolExecutor
base='/home/claude/booty/paint'; sc=json.load(open(base+'/scenes.json')); norm=lambda t:re.sub(r'\s+',' ',t).strip()
sess={}
for f in sys.argv[2:]:
    j=json.load(open(f)); 
    for g in j['generations']:
        if g.get('prompt'):
            h=[k for k,v in sc.items() if norm(v['text'])[:150]==norm(g['prompt'])[:150]]
            if len(h)==1: sess[g['id']]=(j['session_id'],h[0])
rows=[l.rstrip('\n').split('|') for l in open(sys.argv[1]) if l.strip()]
def go(r):
    g,t,ms,sig=r; s,c=sess[g]; mm,ss=ms.split(':')
    q=lambda x:U.quote(x,safe='')
    a=q(t); b=q(a); st=f'2026-12-27T03%3A{mm}%3A{ss}'; st2=f'2026-12-27T03%253A{mm}%253A{ss}'
    u=f'link-removed'
    out=f'/home/claude/booty/raw/{c}.png'
    r=subprocess.run(['curl','-sS','-m','90','-o',out+'.tmp','-w','%{http_code}',u],capture_output=True,text=True)
    if r.stdout=='200': os.replace(out+'.tmp',out); open(out+'.gen','w').write(g); return c+' ok'
    os.path.exists(out+'.tmp') and os.remove(out+'.tmp'); return c+' FAILED '+r.stdout+r.stderr[:60]
with ThreadPoolExecutor(6) as ex: print(*ex.map(go,rows),sep='\n')
