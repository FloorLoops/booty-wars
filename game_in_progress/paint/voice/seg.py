import numpy as np, subprocess, json, sys
sys.path.insert(0,'/home/claude/booty/paint/voice'); from script import G
SR=44100; T='/home/claude/booty/raw/voice/takes/'
W=json.load(open(T+'words.json'))
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
def cut(x,n):
    h=441; e=np.sqrt(np.convolve(x**2,np.ones(h*2)/(h*2),'same')[::h]+1e-12); db=20*np.log10(e+1e-9); fl=np.percentile(db,5); th=max(fl+9,db.max()-48)
    on=db>th; s=[]; i=0
    while i<len(on):
        if on[i]:
            j=i
            while j+1<len(on) and on[j+1]: j+=1
            s.append([i,j]); i=j+1
        else: i+=1
    s=[a for a in s if a[1]-a[0]>=3] # 30 ms at least
    gaps=sorted(range(len(s)-1),key=lambda k:-(s[k+1][0]-s[k][1]))[:n-1]; gaps=sorted(gaps); out=[]; a=0
    for g in gaps+[len(s)-1]: out.append((s[a][0]*h/SR,s[g][1]*h/SR)); a=g+1
    return out,[round((s[k+1][0]-s[k][1])*h/SR,2) for k in gaps],round((sorted([(s[k+1][0]-s[k][1])*h/SR for k in range(len(s)-1)],reverse=True)+[0]*40)[n-1],2)
if __name__=='__main__':
    for g in G:
        for t in (1,2):
            x=load(T+f'{g}{t}.mp3'); c,gp,nxt=cut(x,len(G[g])); print(g,t,len(c),'smallest gap used',min(gp),'next biggest',nxt)
            w=[v for v in (W[f'{g}{t}']['words'] or []) if v['text'].strip()]
            print('  ',' '.join(f'{G[g][i][0]}:{a:.1f}-{b:.1f}' for i,(a,b) in enumerate(c)))
