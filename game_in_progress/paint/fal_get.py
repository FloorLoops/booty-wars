# download finished fal paintings: python3 paint/fal_get.py <wait_for_jobs file> index=name ...
import json,sys,subprocess
t=open(sys.argv[1]).read(); d=json.loads(t[t.index('{'):t.rindex('}')+1]); N=dict(a.split('=') for a in sys.argv[2:])
for j in d.get('jobs',[]):
    n=N.get(str(j['index']),str(j['index'])); r=j.get('result') or {}; u=(r.get('images') or [{}])[0].get('url'); e=j.get('field_errors') or j.get('validation_issues') or ''
    print(n,j['status'],(r.get('usage') or {}).get('cost',''),json.dumps(e)[:160] if e else '',subprocess.run(['curl','-sS','-m','120','-o',f'raw/fal/{n}.png','-w','%{http_code} %{size_download}',u],capture_output=True,text=True).stdout if u else '')
    if u: open('raw/fal/urls.txt','a').write(f'{n} {u}\n')
