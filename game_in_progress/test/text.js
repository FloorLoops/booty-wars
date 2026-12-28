const BW=require('../game/cards.js'); require('../game/engine.js');
for(const c of BW.CARDS) if(!c.alt) console.log(c.id, c.n.padEnd(40).slice(0,40), '|', BW.rulesLine(c.id)||'(no text)');
