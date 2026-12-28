cd /home/claude/booty/symbols; node -e "
const R=require('./rarity.js');const s=(k,z)=>'<svg width='+z+' height='+z+' viewBox=\"0 0 24 24\" fill=\"'+R[k][2]+'\" style=\"color:'+R[k][2]+'\">'+R[k][3]+'</svg>';
require('fs').writeFileSync('sheet.html','<body style=\"margin:0;background:#240c11;--cut:#32121a;font:600 20px sans-serif;color:#f5ead8;width:780px\"><div style=\"display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:20px\">'+Object.keys(R).map(k=>'<div style=\"display:grid;justify-items:center;gap:8px;padding:18px 8px;border-radius:14px;background:#32121a\">'+s(k,104)+'<b>'+R[k][0]+'</b><span style=\"font-weight:400;font-size:16px;opacity:.75\">'+R[k][1]+'</span><span style=\"display:flex;gap:14px;align-items:center\">'+s(k,28)+s(k,18)+s(k,14)+'</span></div>').join('')+'</div>')"
python3 -c "
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); p=b.new_page(viewport={'width':780,'height':760},device_scale_factor=2); p.goto('file:///home/claude/booty/symbols/sheet.html'); p.screenshot(path='/home/claude/booty/rarity_symbols.png',full_page=True); b.close()"
