# Cheek positions for every painting that is new or was repainted, read off the measuring sheets, plus fresh alt text.
import json,re
C={}
def a(i,j,*c): C[i]=(j,[list(x) for x in c])
a('bu09',None,(.446,.378,.047),(.522,.376,.052)); a('bu11',None,(.403,.53,.06),(.511,.53,.068)); a('bu20',None,(.245,.409,.036),(.318,.409,.036),(.451,.403,.052),(.549,.403,.052),(.65,.422,.042),(.73,.422,.04))
a('bu21',None,(.418,.597,.078),(.569,.597,.078)); a('bu24',None,(.515,.425,.038),(.584,.425,.038)); a('bu26','m',(.397,.406,.07),(.511,.425,.058)); a('bu27','t',(.105,.588,.05),(.2,.588,.05),(.41,.552,.062),(.535,.552,.062),(.71,.59,.05),(.81,.59,.05))
a('bu28','m',(.391,.538,.056),(.5,.538,.056)); a('bu29','h',(.4,.55,.105),(.59,.55,.105)); a('gr01',None,(.541,.419,.046),(.629,.419,.046)); a('gr02',None,(.444,.454,.056),(.551,.454,.056)); a('gr03',None,(.401,.495,.05),(.509,.468,.067))
a('gr07',None,(.455,.435,.055),(.562,.435,.055)); a('gr10',None,(.382,.565,.082),(.549,.565,.082)); a('gr11',None,(.376,.672,.08),(.536,.645,.088)); a('gr13',None,(.476,.457,.053),(.579,.444,.053))
a('gr19',None,(.155,.503,.044),(.24,.503,.044),(.708,.503,.052),(.811,.503,.052)); a('gr20',None,(.343,.583,.12),(.59,.583,.12)); a('gr21',None,(.44,.382,.11),(.64,.368,.072)); a('gr24',None,(.401,.476,.052),(.494,.476,.052))
a('gr26','m',(.446,.581,.098),(.631,.581,.084)); a('gr27','m',(.401,.519,.062),(.515,.508,.052)); a('gr28','m',(.466,.559,.052),(.571,.559,.052)); a('gr29','m',(.401,.613,.08),(.545,.613,.056))
a('ma01',None,(.487,.441,.05),(.579,.441,.05)); a('ma02',None,(.476,.374,.046),(.562,.374,.046)); a('ma04',None,(.466,.629,.056),(.575,.629,.056)); a('ma07',None,(.386,.414,.046),(.476,.414,.046)); a('ma09',None,(.285,.65,.05),(.418,.65,.068),(.64,.538,.056),(.755,.538,.06))
a('ma13',None,(.418,.578,.062),(.569,.551,.092)); a('ma18',None,(.386,.659,.066),(.547,.645,.092)); a('ma26','m',(.487,.672,.072),(.624,.655,.064)); a('ma27','s',(.429,.583,.065),(.601,.605,.095)); a('ma28','m',(.5,.449,.042),(.573,.449,.042)); a('ma29','s',(.461,.395,.05),(.547,.395,.05))
a('pe01',None,(.35,.597,.053),(.476,.597,.072)); a('pe02',None,(.333,.6,.06),(.449,.6,.06)); a('pe03',None,(.601,.497,.045),(.708,.478,.066)); a('pe05',None,(.425,.505,.057),(.569,.519,.086)); a('pe07',None,(.371,.519,.053),(.504,.519,.078)); a('pe11',None,(.554,.481,.078),(.691,.481,.056))
a('pe18',None,(.414,.589,.078),(.584,.589,.078)); a('pe22',None,(.515,.427,.046),(.618,.427,.056)); a('pe23',None,(.386,.481,.062),(.569,.454,.096)); a('pe24',None,(.382,.591,.042),(.498,.578,.076)); a('pe26','s',(.386,.565,.046),(.504,.565,.082)); a('pe27','s',(.494,.645,.084),(.672,.645,.084)); a('pe28','m',(.401,.516,.066),(.51,.516,.044)); a('pe30','h',(.322,.556,.11),(.558,.556,.13))
a('pi01',None,(.476,.516,.052),(.579,.516,.052)); a('pi02',None,(.461,.556,.056),(.597,.556,.078)); a('pi03',None,(.315,.503,.046),(.418,.503,.062)); a('pi04',None,(.521,.565,.084),(.691,.565,.084)); a('pi05',None,(.376,.626,.073),(.526,.626,.073)); a('pi06',None,(.44,.559,.13),(.644,.559,.082)); a('pi07',None,(.494,.586,.066),(.633,.586,.096))
a('pi09',None,(.397,.669,.069),(.547,.669,.085)); a('pi10',None,(.425,.629,.106),(.644,.629,.106)); a('pi11',None,(.408,.602,.074),(.558,.589,.086)); a('pi21',None,(.386,.575,.07),(.536,.575,.07)); a('pi24',None,(.354,.511,.11),(.601,.511,.11)); a('pi26','m',(.425,.699,.078),(.59,.699,.078)); a('pi27','s',(.371,.43,.042),(.476,.417,.064)); a('pi29','h',(.476,.524,.058),(.579,.524,.052)); a('pi30','s',(.455,.449,.046),(.547,.449,.046))
a('st01',None,(.391,.61,.072),(.573,.597,.086)); a('st07',None,(.391,.591,.05),(.526,.591,.086)); a('st09',None,(.483,.597,.058),(.597,.597,.052)); a('st13',None,(.412,.599,.066),(.569,.599,.092)); a('st18',None,(.418,.581,.072),(.569,.559,.074)); a('st23',None,(.311,.527,.05),(.451,.538,.078)); a('st26','m',(.433,.519,.062),(.547,.505,.057)); a('st27','a',(.365,.602,.062),(.515,.602,.09)); a('st28','s',(.433,.449,.041),(.511,.449,.041)); a('st29','s',(.365,.575,.085),(.494,.495,.1))
a('bu14',None,(.425,.49,.046),(.52,.49,.056)); a('bu16',None,(.387,.468,.06),(.535,.468,.09)); a('bu30','t',(.317,.538,.1),(.519,.528,.112)); a('gr14',None,(.282,.4,.076),(.422,.4,.076),(.575,.45,.05),(.672,.45,.05)); a('gr16',None,(.317,.43,.052),(.42,.43,.07)); a('gr17',None,(.376,.6,.112),(.613,.6,.122)); a('gr30','t',(.427,.54,.11),(.669,.53,.1))
a('ma12',None,(.237,.433,.055),(.355,.433,.055),(.573,.54,.08),(.761,.54,.08)); a('ma16',None,(.363,.399,.056),(.516,.399,.09)); a('ma30','s',(.602,.3125,.043),(.702,.31,.056)); a('pe12',None,(.497,.464,.09),(.645,.464,.056)); a('pe14',None,(.36,.468,.086),(.503,.468,.046),(.597,.468,.05),(.71,.468,.05)); a('pe16',None,(.36,.427,.056),(.505,.411,.086)); a('pe17',None,(.427,.4375,.08),(.55,.4375,.046)); a('pe29','s',(.398,.347,.046),(.516,.337,.066))
a('pi12',None,(.444,.46,.115),(.62,.49,.07)); a('pi15',None,(.306,.389,.17),(.75,.4,.17)); a('pi16',None,(.465,.47,.11),(.573,.4,.125)); a('pi17',None,(.349,.47,.06),(.51,.47,.11)); a('pi28','h',(.46,.298,.055),(.567,.298,.055)); a('st12',None,(.406,.363,.053),(.535,.355,.07)); a('st30','t',(.406,.448,.1),(.621,.448,.1))
a('sx01','s',(.434,.324,.056),(.566,.324,.056)); a('sx01b','h',(.342,.354,.072),(.483,.338,.076))
ALT={'sx01':'Strixa, the four-armed owl goddess who made the game, seen from the front on a broken clock rim in space: a tall crown of watching eyes, blank glowing eyes and a knowing smile, golden silk top, a star ring in her navel, great owl wings, and in her hands a quill, a sceptre, a glass orb with a clockwork brain and a horned skull lantern.',
 'sx01b':'Strixa from behind, leaning forward over the broken clock rim and looking back over her shoulder with a knowing smile: golden costume, high-gloss star-dust tights, owl claws shaped like high heels, and both wings spread from her shoulder blades.'}
S=json.load(open('/home/claude/booty/paint/scenes.json'))
def alt(i):
    if i in ALT: return ALT[i]
    t=S[i]['text']; first,_,rest=t.partition('. '); place=first.split(' palette',1)[1].lstrip(', ') if ' palette' in first else first
    t=(place[:1].upper()+place[1:]+'. ' if place else '')+rest
    for w in ['glamorous face, ','slim toned back, ','tiny waist, ','long toned legs, ','big round bubble-shaped seat, ','handsome face, ','strong jaw, ','broad shoulders, ','narrow waist, ','muscular back, ','thick thighs, ','big round muscular seat, ','No statues. ','No furniture anywhere. ','There is no other furniture in the picture.']: t=t.replace(w,'')
    t=t.replace(' stunning ',' ').replace(' breathtaking ',' ').replace('in his thirties ','').replace('in her thirties ','').replace('in her early thirties ','').replace(' in his thirties','').replace(' in her thirties','').replace(' in her early thirties','')
    return re.sub(r'\s+',' ',t).strip()
p='/home/claude/booty/game/paintings.js'; src=open(p).read(); lines=src.split('\n'); K={}
for n,l in enumerate(lines):
    m=re.match(r"    (\w\w\d\db?): \{ j: '(\w)'",l)
    if m: K[m.group(1)]=(n,m.group(2))
fmt=lambda i,j,c: f"    {i}: {{ j: '{j}', c: {json.dumps(c)}, alt: {json.dumps(alt(i),ensure_ascii=False)} }},"
new=[]
for i,(j,c) in C.items():
    if i in K: lines[K[i][0]]=fmt(i,j or K[i][1],c)
    else: new.append(fmt(i,j or 's',c))
order=['pe','bu','pi','st','ma','gr','sx']
last=max(n for n,_ in K.values()); new.sort(key=lambda l:(order.index(l.strip()[:2]),l)); lines[last+1:last+1]=new
s='\n'.join(lines); s=s.replace("j    how they move when tapped: s soft, h huge, m muscle, a armour","j    how they move when tapped: s soft, h huge and slow, m muscle, a armour, t the ones who dance")
s=re.sub(r"j    how they move when tapped: s soft, h huge and slow, m muscle, a armour\b(?!,)","j    how they move when tapped: s soft, h huge and slow, m muscle, a armour, t the ones who dance",s)
open(p,'w').write(s)
ck=json.load(open('/home/claude/booty/paint/cheeks.json')); ck.update({i:c for i,(j,c) in C.items()}); json.dump(ck,open('/home/claude/booty/paint/cheeks.json','w'))
print(len(C),'measured,',len(new),'new entries')
