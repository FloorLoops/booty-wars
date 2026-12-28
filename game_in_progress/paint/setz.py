"""Replace or add lines of zones.txt from stdin."""
import sys,re
p='/home/claude/booty/paint/zones.txt'; s=open(p).read()
for l in sys.stdin.read().strip().splitlines():
    i=l.split('|')[0].strip(); s,n=re.subn(rf'^{re.escape(i)} \|.*$',lambda m:l,s,flags=re.M); s=s if n else s.rstrip('\n')+'\n'+l+'\n'
open(p,'w').write(s)
