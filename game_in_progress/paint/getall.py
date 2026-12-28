# python3 getall.py status.json outdir id=name ...   downloads finished generations by id and prints size and state
import json,sys,subprocess
j=json.load(open(sys.argv[1])); out=sys.argv[2]; nm=dict(a.split('=',1) for a in sys.argv[3:])
links={l['generation_id']:l for l in j.get('generation_links',[])}
for g in j['generations']:
    n=nm.get(g['id'])
    if not n: continue
    if g['status']!='completed': print(n,g['status'],g.get('failure_reason')); continue
    u=g.get('content_url') or links.get(g['id'],{}).get('download_url')
    ext={'image':'png','video':'mp4','audio':'mp3'}[g['modality']]
    r=subprocess.run(['curl','-sS','-m','150','-o',f'{out}/{n}.{ext}','-w','%{http_code}',u or ''],capture_output=True,text=True)
    print(n,g.get('width'),g.get('height'),g.get('duration_secs'),r.stdout,r.stderr[:80])
