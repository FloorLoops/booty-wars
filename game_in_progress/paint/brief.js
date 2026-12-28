// node paint/brief.js id id ...  -> name | footer | old brief
global.window={BW:{}};global.BW=window.BW;require('/home/claude/booty/game/cards.js');const L=Object.values(BW.CARDS||BW.Cards||BW.cards),fs=require('fs'),S=JSON.parse(fs.readFileSync('/home/claude/booty/paint/scenes.json')),B=JSON.parse(fs.readFileSync('/home/claude/booty/paint/babes.json'));
for(const id of process.argv.slice(2)){const c=L.find(x=>x.id===id);console.log(id,'|',c.n,'|',c.k,c.fuse?JSON.stringify(c.fuse):'','|',c.ft,'|',(B[id]||(S[id]||{}).text||'').replace(/ palette/,''))}
