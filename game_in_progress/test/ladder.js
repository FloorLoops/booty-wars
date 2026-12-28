// Each level against the one below, same decks for both. usage: node ladder.js games seed
const BW=require('./load.js'); const {newGame,begin,act,choose}=BW; const N=+process.argv[2]||60; let seed=(+process.argv[3]||1)*31337+5; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const ST=Object.keys(BW.STYLES);
for(const [hi,lo] of [[2,1],[3,2],[4,3],[5,4],[5,3],[5,1]]){ let w=0,n=0,t=0,mx=0,calls=0,worst=0; for(let g=0;g<N;g++){ const k=ST[Math.floor(rnd()*ST.length)], j=ST[Math.floor(rnd()*ST.length)]; const D=[BW.styleDeck(k,3,rnd),BW.styleDeck(j,3,rnd)]; const base=Math.floor(rnd()*1e9);
  for(const side of [0,1]){ const S=newGame({decks:D,seed:base,first:g%2}); const L=side===0?[hi,lo]:[lo,hi]; for(const s of [0,1]) BW.swapHand(S,s,BW.mulligan(S,s,L[s])); begin(S,null); const mem=[{},{}]; let q=0;
    while(!S.over&&q++<900){ const s=S.cur,t0=process.hrtime.bigint(); const a=choose(S,L[s],mem[s],rnd); const ms=Number(process.hrtime.bigint()-t0)/1e6; if(L[s]===hi){t+=ms;calls++;worst=Math.max(worst,ms);} act(S,a,null);} if(S.over){n++; if(L[S.over.w]===hi)w++;} } }
  console.log(`level ${hi} beats level ${lo}: ${(100*w/n).toFixed(0)}% of ${n}   thinking per action avg ${(t/calls).toFixed(1)} ms, worst ${worst.toFixed(0)} ms`); }
