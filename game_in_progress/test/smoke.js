const BW=require('./load.js');
for(const s of BW.STARTERS){ console.log(s.n,s.ids.length,BW.deckProblems(s.ids)); }
let seed=7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
for(const k in BW.STYLES) for(const t of [1,3,5]){ const d=BW.styleDeck(k,t,rnd); const p=BW.deckProblems(d); if(p.length) console.log(k,t,p); }
const d=BW.styleDeck('peach',5,rnd); const n={}; d.forEach(i=>n[BW.BY[i].n]=(n[BW.BY[i].n]||0)+1); console.log(n);
// one narrated game
const S=BW.newGame({decks:[BW.styleDeck('peach',3,rnd),BW.styleDeck('steel',3,rnd)],seed:5}); BW.begin(S,[]);
const mem=[{},{}]; let acts=0,t0=Date.now();
while(!S.over&&acts<2000){ const s=S.cur; const a=BW.choose(S,[4,3][s],mem[s],rnd); if(!BW.isLegal(S,a)){console.log('ILLEGAL',a);break;} const ev=[]; const before=S.turn; BW.act(S,a,ev); acts++; }
console.log('winner',S.over,'turns',S.turn,'actions',acts,'ms',Date.now()-t0,'life',S.p.map(p=>p.life));
