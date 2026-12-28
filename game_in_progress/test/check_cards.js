const BW=require('../game/cards.js'); require('../game/paintings.js'); const P=BW.PAINT;
const C=BW.CARDS; const cnt=(f)=>C.reduce((o,c)=>{const k=f(c);o[k]=(o[k]||0)+1;return o},{});
console.log('total',C.length,'unique ids',new Set(C.map(c=>c.id)).size,'unique names',new Set(C.map(c=>c.n)).size);
console.log('rarity',cnt(c=>c.r)); console.log('cast',cnt(c=>c.cast)); console.log('type',cnt(c=>c.t)); console.log('kind',cnt(c=>c.k));
console.log('cast by type',cnt(c=>c.t+c.cast));
console.log('full-art 3:4',C.filter(c=>BW.RARITY[c.r].full).length,'standard 5:4',C.filter(c=>!BW.RARITY[c.r].full).length);
console.log('novas all women', C.filter(c=>c.r==='N').every(c=>c.cast==='W'));
const bad=[];
for(const c of C){ if(!c.ft||!c.s||!P[c.id]||!P[c.id].alt||P[c.id].c.length<2||P[c.id].c.length>8||!'shmatg'.includes(P[c.id].j)) bad.push([c.id,'missing text']); if(c.s.length>12) bad.push([c.id,'short name long',c.s,c.s.length]);
 if(c.from&&!BW.BY[c.from]) bad.push([c.id,'from']); if(c.fuse&&c.fuse.some(x=>!BW.BY[x])) bad.push([c.id,'fuse']);
 }
const gross=/\b(poop|fart|toilet|privy|latrine|dung|turd|crap|shit|piss|pee|sweat|snot|vomit|blood|gore|guts|filth|smell|stink|stench|odou?r|wind|gas|dump|whoopee|enema|sewer|muck)\b/i;
for(const c of C){ const m=(c.n+' '+c.ft+' '+P[c.id].alt+' '+(c.mv?c.mv.n:'')).match(gross); if(m) bad.push([c.id,'word check',m[0],P[c.id].alt.includes(m[0])?'scene':'text']); }
console.log('problems',bad);
const fl=C.map(c=>c.ft.length); console.log('flavor len max',Math.max(...fl),C.find(c=>c.ft.length===Math.max(...fl)).id);

console.log(C.length===181&&P.sx01b&&P.sx01b.c.length===2?'181 cards, and her back is there':'COUNT WRONG');
const brit=/\b(armour|colour|honour|favour|grey|centre|travell|recognis|organis|neighbour)/i; for(const c of C){const m=(c.n+' '+c.ft+' '+P[c.id].alt).match(brit); if(m) console.log('spelling',c.id,m[0]);}
