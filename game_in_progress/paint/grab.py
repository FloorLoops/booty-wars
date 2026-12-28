# download finished paintings from one status file by a word in the prompt: python3 grab.py status.json outdir name=needle ...
import json,sys,subprocess
j=json.load(open(sys.argv[1])); out=sys.argv[2]; want=dict(a.split('=',1) for a in sys.argv[3:])
mp={m['generation_id']:m.get('prompt','') for m in j.get('media',[])}; links={l['generation_id']:l for l in j.get('generation_links',[])}
for g in j['generations']:
    if g['status']!='completed' or g.get('model_id')=='iterator': continue
    t=(g.get('prompt') or '')+mp.get(g['id'],''); u=g.get('content_url') or links.get(g['id'],{}).get('download_url')
    for n,w in want.items():
        if w in t:
            r=subprocess.run(['curl','-sS','-L','-m','90','-o',f'{out}/{n}.png','-w','%{http_code}',u],capture_output=True,text=True); print(n,g['id'],r.stdout,r.stderr[:80])
