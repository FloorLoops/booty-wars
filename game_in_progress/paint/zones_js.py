# paint/flesh.json -> site/game/zones.js, the file the game reads
import json
R='/home/claude/booty/'; F=json.load(open(R+'paint/flesh.json')); order=list(F)
def one(i):
    f=F[i]; z=','.join("[%d,'%s',%g,%g,%g,%s,'%s','%s']"%(a[0],a[1],a[2],a[3],a[4],json.dumps(a[5]).replace(' ',''),a[6],a[7]) for a in f['z'])
    return "    %s: { f: [%s], %sz: [%s] },"%(i,', '.join('%g'%v for v in f['f']),''.join('%s: %g, '%(k,v) for k,v in f.items() if k not in 'fz'),z)
head='''/* Booty Wars: what every painting is made of, and exactly where. Traced on the paintings themselves.
   f    [firm, bare, sauce], each from 0 to 1: how much muscle, how much skin is showing, how shameless it is
   big, wet, dance, firm, perk   a giant; dripping; one who twerks; one card's own feel (firm: 1.2 is 20% firmer, perk: 1 bounces up first and livelier)
   z    the pieces that move, each on its own: [what, material, across, down, radius, hangs from, outline, edges]
        what: 0 cheek, 1 thigh, 2 hanging cloth, 3 armor worn on top, 4 bosom. Across and down are fractions of the painting's width and height, the radius of its width.
        hangs from: the pieces it follows a little. outline: 24 distances, clockwise from the right, in eighteenths of the radius, in base 36.
        edges: what lies beyond each: 0 the other cheek, 1 open air, 2 its own thigh or cheek, 3 a belt, a hem, more of the same body. */
(function () {
  const F = {
'''
tail='''
  };
  window.BW.FLESH = F; const P = window.BW.PAINT || {};
  for (const id in F) if (P[id]) P[id].c = F[id].z.filter((z) => z[0] === 0 || z[0] === 4).map((z) => [z[2], z[3], z[4]]); // where the cheeks are, for cropping
})();
'''
open(R+'site/game/zones.js','w').write(head+'\n'.join(one(i) for i in order)+tail); print(len(order),'cards,',sum(len(F[i]['z']) for i in order),'pieces')
