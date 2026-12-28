// Random legal play with rule checks after every action. usage: node fuzz.js games seed
const BW=require('./load.js'); const {BY,legal,act,newGame,begin,hp,atk}=BW;
const N=+process.argv[2]||2000; let seed=(+process.argv[3]||1)*7919+13; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const rules=Object.keys(BW.HOUSE); if(process.env.EN) BW.ENERGY.forEach(c=>BW.CARDS.push(c)); /* EN=1 puts energy cards in the random decks */ const ids=BW.CARDS.map(c=>c.id); const played={},fired={}; let acts=0,maxTurn=0,errs=[],long=0;
function randomDeck(){ // any mix at all, so odd cards meet
  const fam=['soft','firm','hide'][Math.floor(rnd()*3)], pool=BW.CARDS.filter(c=>c.k!=='mon'||BW.TYPES[c.t].fam===fam||rnd()<.05); const n={},d=[];
  const lines=pool.filter(c=>c.st===1); for(let i=0;i<2;i++){const l=lines[Math.floor(rnd()*lines.length)]; for(const c of [l,...pool.filter(x=>x.from===l.id),...pool.filter(x=>x.from&&BY[x.from].from===l.id)]) for(let k=0;k<2;k++) push(c.id);}
  const f=pool.filter(c=>c.fuse); const fu=f[Math.floor(rnd()*f.length)]; push(fu.id); fu.fuse.forEach(x=>{push(x);push(x)});
  function push(id){const b=BY[id].alt||id; if(d.length<30&&(n[b]||0)<BW.copyLimit(b)){n[b]=(n[b]||0)+1;d.push(id);}}
  let g=0; while(d.length<30&&g++<5000) push(pool[Math.floor(rnd()*pool.length)].id); return d; }
function check(S,why){
  for(let s=0;s<2;s++){const P=S.p[s]; let n=P.deck.length+P.hand.length+P.disc.length+P.eaten.length+P.traps.filter(Boolean).length+(P.stad?1:0);
    P.mons.forEach((m,i)=>{ if(!m)return; n+=1+m.stack.length+(m.item?1:0); if(!S.over&&hp(S,s,i)<=0) throw new Error('dead monster on board '+m.id+' after '+why); if(!Number.isFinite(atk(S,s,i))||!Number.isFinite(hp(S,s,i))) throw new Error('NaN'); });
    if(n!==30) throw new Error('cards lost or made: '+n+' after '+why); if(P.hand.length>9) throw new Error('hand '+P.hand.length+' after '+why);
    if(P.av.s<0||P.av.f<0||P.av.h<0||P.av.w<0) throw new Error('energy below zero after '+why); if(P.life>P.max) throw new Error('life above max'); if(!Number.isFinite(P.life)) throw new Error('life NaN');
    if(P.deck.includes(undefined)||P.hand.includes(undefined)||P.hand.includes(null)) throw new Error('hole in zone after '+why); }
}
for(let g=0;g<N;g++){
  const hr=rules.filter(()=>rnd()<.12); const d=[randomDeck(),randomDeck()]; const S=newGame({decks:d,rules:hr,seed:Math.floor(rnd()*1e9)});
  let last=''; try{ if(rnd()<.5) BW.swapHand(S,0,[0,2]); begin(S,[]); check(S,'begin'); let k=0;
    while(!S.over&&k++<3000){ const L=legal(S); let a; // lean toward doing things rather than ending
      if(L.length>1&&rnd()<.93){ const M=L.filter(x=>x.t!=='end'); const pr=M.filter(x=>x.t==='fuse'||x.t==='evolve'||x.t==='join'||x.t==='move'); a=pr.length&&rnd()<.4?pr[Math.floor(rnd()*pr.length)]:M[Math.floor(rnd()*M.length)]; } else a={t:'end'};
      const id=a.h!==undefined?S.p[S.cur].hand[a.h]:a.id; last=JSON.stringify(a)+' '+(id||''); if(!BW.isLegal(S,a)) throw new Error('illegal by own list');
      const ev=[]; act(S,a,ev); acts++; if(id&&a.t!=='eat') played[id]=(played[id]||0)+1; ev.forEach(e=>{if(e.t==='trap')fired[e.id]=(fired[e.id]||0)+1; if(e.t==='move')fired['mv '+e.id]=(fired['mv '+e.id]||0)+1;}); check(S,last);
      const T=BW.clone(S); if(JSON.stringify(T)!==JSON.stringify(S)) throw new Error('clone differs'); }
    if(!S.over) long++; maxTurn=Math.max(maxTurn,S.turn);
  }catch(e){ errs.push(e.message+' | '+last+' | rules '+hr); if(errs.length>8) break; } }
const never=BW.CARDS.filter(c=>!played[c.id]).map(c=>c.id); const traps=BW.CARDS.filter(c=>c.k==='trap'&&!fired[c.id]).map(c=>c.id); const mv=BW.CARDS.filter(c=>c.mv&&!fired['mv '+c.id]).map(c=>c.id);
console.log(JSON.stringify({games:N,acts,maxTurn,unfinished:long,errors:errs.length,errs:errs.slice(0,5),neverPlayed:never,trapsNeverFired:traps,movesNeverUsed:mv},null,1));
