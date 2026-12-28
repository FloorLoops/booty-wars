// Style against style. usage: node arena.js gamesPerPair level tier seed
const BW=require('./load.js'); const {newGame,begin,act,choose,BY}=BW;
const G=+process.argv[2]||10, LV=+process.argv[3]||3, TIER=+process.argv[4]||3; let seed=(+process.argv[5]||1)*104729+7; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const ST=Object.keys(BW.STYLES), win={},cnt={},pair={}; let first=0,n=0,turns=0,err=0,acts=0; const card={}; const t0=Date.now(); const lens=[];
function play(da,db,la,lb,rules){ const S=newGame({decks:[da,db],seed:Math.floor(rnd()*1e9),rules}); for(const s of [0,1]) BW.swapHand(S,s,BW.mulligan(S,s,[la,lb][s])); begin(S,null); const mem=[{},{}]; let k=0;
  while(!S.over&&k++<900){ const s=S.cur; act(S,choose(S,s?lb:la,mem[s],rnd),null); } acts+=k; return S; }
for(let i=0;i<ST.length;i++) for(let j=i+1;j<ST.length;j++) for(let g=0;g<G;g++){ try{
  const A=BW.styleDeck(ST[i],TIER,rnd),B=BW.styleDeck(ST[j],TIER,rnd); const S=play(A,B,LV,LV); if(!S.over){err++;continue;} n++; turns+=S.turn; lens.push(S.turn);
  const w=S.over.w; if(w===S.first) first++; const W=[ST[i],ST[j]][w],L=[ST[i],ST[j]][1-w]; win[W]=(win[W]||0)+1; cnt[W]=(cnt[W]||0)+1; cnt[L]=(cnt[L]||0)+1; const k=ST[i]+'>'+ST[j]; pair[k]=(pair[k]||0)+(w===0?1:0);
  [A,B].forEach((d,s)=>{ for(const id of new Set(d)){ const c=card[id]=card[id]||[0,0]; c[1]++; if(s===w)c[0]++; } }); }catch(e){err++; if(err<4)console.log(e.stack.split('\n').slice(0,4).join('\n'));} }
lens.sort((a,b)=>a-b);
console.log(`games ${n} errors ${err} first-player wins ${(100*first/n).toFixed(1)}% turns avg ${(turns/n).toFixed(1)} (10% ${lens[Math.floor(n*.1)]}, median ${lens[n>>1]}, 90% ${lens[Math.floor(n*.9)]}) ms/game ${((Date.now()-t0)/n).toFixed(1)}`);
console.log(ST.map(s=>`${s} ${(100*(win[s]||0)/cnt[s]).toFixed(0)}%`).join('  '));
if(process.argv[6]){ const r=Object.entries(card).filter(([,c])=>c[1]>=25).map(([id,c])=>[id,BY[id].n,(100*c[0]/c[1]).toFixed(0),c[1]]).sort((a,b)=>b[2]-a[2]); console.log('best',r.slice(0,22).map(x=>x[0]+' '+x[2]+'%/'+x[3]).join(', ')); console.log('worst',r.slice(-22).map(x=>x[0]+' '+x[2]+'%/'+x[3]).join(', ')); }
