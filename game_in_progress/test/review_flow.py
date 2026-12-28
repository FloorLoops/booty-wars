import sys,json; sys.path.insert(0,'/home/claude/booty/test'); import review as R
from playwright.sync_api import sync_playwright
kind=sys.argv[1]; bad=[]
def ok(n,v,extra=''): print(('ok   ' if v else 'FAIL ')+n,extra); (not v) and bad.append(n)
with sync_playwright() as pw:
    b,c,p=R.open_(pw,kind); s=lambda n: p.screenshot(path=f'shots/rf-{kind}-{n}.png'); m=lambda: json.loads(p.evaluate("JSON.stringify(BW.Review.marks.sx01||null)"))
    s('0')
    r=R.box(p,'.rv-turn .card'); X=lambda f: r['x']+r['width']*f; Y=lambda f: r['y']+r['height']*f
    p.locator('[data-tool=pencil]').click(); R.drag(p,kind,[(X(.62+.12*__import__('math').cos(t/3)),Y(.18+.08*__import__('math').sin(t/3))) for t in range(20)]); p.wait_for_timeout(150)
    ok('a drawn line is kept',len(m()['a']['ink'])==1, m()['a']['ink'][0][:40]); ok('drawing means change',m()['say']=='change')
    g=[int(v) for v in m()['a']['ink'][0].split()]; ok('the line sits where the finger went',abs(g[0]-740)<12 and abs(g[1]-252)<14,(g[0],g[1]))
    p.locator('[data-tool=pin]').click(); R.tap(p,kind,X(.5),Y(.3)); p.wait_for_timeout(200); p.keyboard.type('bigger pendant, more gold'); p.wait_for_timeout(200); s('1')
    ok('a note lands with its words',m()['a']['pins'] and m()['a']['pins'][0]['t']=='bigger pendant, more gold',m()['a']['pins'])
    ok('the note field is on screen',(lambda q: q and q['y']>40 and q['y']+q['height']<p.viewport_size['height'])(R.box(p,'#pin0')),R.box(p,'#pin0'))
    p.evaluate('document.activeElement.blur();scrollTo(0,0)'); p.wait_for_timeout(200)
    p.get_by_role('button',name='Eyes glow more').click(); p.wait_for_timeout(100); ok('a quick ask',m()['a']['tags']==['Eyes glow more'])
    p.get_by_role('button',name='Undo').click(); p.wait_for_timeout(100); ok('undo takes back the quick ask',m()['a']['tags']==[])
    p.get_by_role('tab',name='Back').click(); p.wait_for_timeout(800); ok('the back is its own page',p.evaluate("location.hash")=='#sx01b' and p.locator('.pin').count()==0)
    # two fingers
    if kind=='phone':
        cdp=c.new_cdp_session(p); T=lambda ty,a: cdp.send('Input.dispatchTouchEvent',{'type':ty,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in enumerate(a)]})
        T('touchStart',[(180,300)]); T('touchStart',[(180,300),(220,340)]); [T('touchMove',[(180-k*6,300-k*6),(220+k*6,340+k*6)]) for k in range(1,12)]; T('touchEnd',[]); p.wait_for_timeout(150)
        z=p.evaluate("+getComputedStyle(document.querySelector('.rv-move')).getPropertyValue('--z')"); ok('two fingers zoom',z>2,z); ok('and leave no stray note or line',not m()['b']['ink'] and not m()['b']['pins'])
    else:
        p.get_by_role('button',name='Zoom').click(); p.wait_for_timeout(100); z=p.evaluate("+getComputedStyle(document.querySelector('.rv-move')).getPropertyValue('--z')"); ok('the magnifier zooms',z>2,z)
    p.locator('[data-tool=pencil]').click(); st=R.box(p,'.rv-stage'); mv=R.box(p,'.rv-turn .card'); pts=[(st['x']+st['width']*(.3+.02*t),st['y']+st['height']*.5) for t in range(20)]; R.drag(p,kind,pts); p.wait_for_timeout(150); s('2')
    g=[int(v) for v in m()['b']['ink'][0].split()]; want=round((pts[0][0]-mv['x'])/mv['width']*1000); ok('a line drawn while zoomed lands true',abs(g[0]-want)<8,(g[0],want))
    p.get_by_role('button',name='Zoom').click(); p.wait_for_timeout(900); s('3'); ok('no sideways scroll',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    ok('it reached the database',any(k.endswith('/lists/review/sx01') for k in R.STORE),list(R.STORE)); ok('says saved',p.locator('.rv-saved').inner_text()=='Saved')
    p.get_by_role('button',name='Next card').click(); p.wait_for_timeout(700); s('4'); first=p.evaluate('location.hash'); p.locator('.rv-keep').click(); p.wait_for_timeout(900); ok('keep moves on by itself',p.evaluate('location.hash')!=first,(first,p.evaluate('location.hash')))
    p.get_by_role('button',name='All cards').click(); p.wait_for_timeout(900); s('5'); ok('every card is listed',p.locator('.rv-all .mini').count()==181,p.locator('.rv-all .mini').count()); ok('two are marked',p.locator('.rv-mark').count()==2); ok('no sideways scroll in the list',p.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    print(p.evaluate('BW.Review.asText()')); ok('no errors',not p.errs,p.errs[:4]); b.close()
    # another device, nothing of its own
    b,c,p=R.open_(pw,'desk' if kind=='phone' else 'phone'); p.wait_for_timeout(600); ok('marks follow to another device',p.locator('.pin').count()==1 and p.locator('.rv-ink g').count()==1); p.evaluate("BW.Review.go('sx01')"); ok('no errors there',not p.errs,p.errs[:4]); b.close()
    # no database at all
    b,c,p=R.open_(pw,kind,fake=False); ok('works with no database',p.locator('.rv-saved').inner_text()=='Saved on this device only',p.locator('.rv-saved').inner_text()); b.close()
print('FAILED:' if bad else 'all good',bad)
