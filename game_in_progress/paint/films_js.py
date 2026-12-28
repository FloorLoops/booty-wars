"""raw/film/*.json + raw/faces/*.json -> game/films.js"""
import json,os
R='/home/claude/booty/'; o={}
for i in ('sx01','sx01b'):
    d={}; f=R+f'raw/film/{i}.json'; g=R+f'raw/faces/{i}.json'
    if os.path.exists(f) and os.path.exists(R+f'site/art/film/{i}.mp4'): d.update({'src':f'art/film/{i}.mp4'},**json.load(open(f)))
    if os.path.exists(g): q=json.load(open(g)); d['face']={'img':f'art/f/{i}.webp','mask':f'art/f/{i}m.webp',**q}
    if d: o[i]=d
t='/* Filmed paintings: written by paint/films_js.py. n frames, a and b say where every spot of the painting is in each one; face is the sheet of her expressions. */\n(function (r) { const BW = r.BW || (r.BW = {}); BW.FILM = '+json.dumps(o,separators=(',',':'))+'; })(typeof window !== "undefined" ? window : globalThis);\n'
open(R+'game/films.js','w').write(t); print(len(t)//1024,'KB',{k:list(v) for k,v in o.items()})
