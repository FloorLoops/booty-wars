// Strixa in both decks, with the "cannot be defeated" switch on, then off: random play with every check
const fs=require('fs'); const src=fs.readFileSync(__dirname+'/fuzz.js','utf8');
const run=(on)=>{ const m={exports:{}}; const code=src.replace("const ids=","BY.sx01.eternal="+on+"; const ids=").replace("let g=0; while","push('sx01'); let g=0; while").replace("const f=pool.filter","push('sx01'); const f=pool.filter"); process.argv[2]='300'; process.argv[3]='5'; new Function('require','process','console',code)(require('module').createRequire(__dirname+'/fuzz.js'),process,{log:(t)=>{const r=JSON.parse(t);console.log('eternal',on,'games',r.games,'errors',r.errors,r.errs.slice(0,3),'unfinished',r.unfinished,'maxTurn',r.maxTurn);}}); };
run(1); run(0);
