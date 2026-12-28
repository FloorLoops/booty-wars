# word timings of each performance, saved once
import json
F='/tmp/results/'
src={'lead1':('result.txt','WTHo07L9pCz2ECvKJeMb'),'loud':('result.txt','RutyAV7xAVulkRX8SDHX'),'sultry':('result.txt','Ptvp8XqZJzKLqrDHrKxA')}
out={}
for n,(f,g) in src.items():
    m=[x for x in json.load(open(F+f))['media'] if x['generation_id']==g][0]; w=[]; tag=False
    for x in m['words']:
        t=x['text'].strip()
        if not t: continue
        if t.startswith('['): tag=True
        if not tag: w.append([t,x['start'],x['end']])
        if t.endswith(']'): tag=False
    out[n]=w; print(n,len(w),m['duration_secs'],' '.join(f'{a}@{b:.2f}-{c:.2f}' for a,b,c in w))
json.dump(out,open('/home/claude/booty/paint/voice/words.json','w'))
