import sys; sys.path.insert(0,'/home/claude/booty/paint'); import splice as P, cv2, numpy as np
P.W=3200
def load(n): return P.load(n,2560)
def bu04():
    g=load('n1_bu04_gpt26'); s=load('n2_bu04_sd55'); n=load('n2_bu04_nb3'); sh=g.shape
    body=P.poly(sh,[(.386,.300),(.398,.245),(.425,.212),(.48,.198),(.545,.198),(.60,.212),(.66,.236),(.72,.268),(.758,.286),(.748,.36),(.72,.405),(.62,.415),(.56,.41),(.548,.45),(.545,.60),(.50,.625),(.445,.625),(.438,.668),(.368,.668),(.362,.45),(.383,.435),(.384,.36)])
    head=P.poly(sh,[(.547,.088),(.545,.030),(.585,-.01),(.665,-.01),(.72,.015),(.752,.07),(.750,.165),(.70,.168),(.672,.162),(.657,.150),(.645,.122),(.622,.104),(.595,.104),(.568,.100)])
    o=P.splice(g,[(s,body,{'move':12}),(n,head,{'move':10,'tone':.6})])
    mouth=P.ell(sh,(.6965,.1175,.0085,.0088)); return P.splice(o,[(g,mouth,{'move':8,'reach':24,'n':3})])
def gr28():
    g=load('n1_gr28_gpt26'); s=load('n2_gr28_sd55'); sh=g.shape
    legs=P.poly(sh,[(.28,.30),(.34,.262),(.40,.252),(.50,.248),(.58,.262),(.612,.285),(.640,.318),(.652,.35),(.652,.46),(.64,.55),(.625,.62),(.605,.68),(.60,.853),(.385,.853),(.383,.64),(.345,.52),(.30,.47),(.28,.40)])
    return P.splice(g,[(s,legs,{'move':14})])
def st29(): return load('n2_st29_nb3')
if __name__=='__main__':
    for c in sys.argv[1:]:
        o=globals()[c](); cv2.imwrite(f'raw/combo/{c}.png',o,[cv2.IMWRITE_PNG_COMPRESSION,3]); cv2.imwrite(f'/tmp/cmp/f_{c}.jpg',cv2.resize(o,(1600,1280),interpolation=cv2.INTER_AREA),[1,90])
        if c=='bu04': cv2.imwrite('/tmp/cmp/f_bu04_face.jpg',cv2.resize(o[0:640,1720:2520],(1000,800),interpolation=cv2.INTER_CUBIC),[1,90])
