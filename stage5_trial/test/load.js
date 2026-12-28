const path=require('path'),fs=require('fs'); const g=path.join(__dirname,'../game/');
for(const f of ['cards.js','engine.js','ai.js','decks.js']) require(g+f);
const BW=globalThis.BW;
// optional trial patch: {"st01":[da,dh,dc], "type:steel":[...], "all":...}
if(process.env.PATCH){ const P=JSON.parse(fs.readFileSync(process.env.PATCH)); for(const c of BW.CARDS){ if(c.k!=='mon'&&!P[c.id])continue; const base=c.alt||c.id;
  const add=(v)=>{ if(!v)return; c.a=Math.max(0,(c.a||0)+v[0]); c.h=Math.max(c.k==='mon'?1:0,(c.h||0)+v[1]); if(v[2])c.c=Math.max(1,c.c+v[2]); };
  if(c.k==='mon'){ const x=P.curve; if(x) add(c.c===1?[0,0]:c.c===2&&c.st!==3?x[0]:x[1]); add(P['type:'+c.t]); if(P['type:'+c.t+':big']&&(c.st===3||c.c>=4)) add(P['type:'+c.t+':big']); } add(P[base]); } }
module.exports=BW;
