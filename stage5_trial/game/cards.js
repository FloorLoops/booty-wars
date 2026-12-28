/* Booty Wars: the 181 cards. One card per line.

   id   card id            n  full name          s  short name for small tiles
   t    energy type        r  rarity             k  kind: mon, spell, trap, item, stad
   c    energy cost        a  attack             h  health
   st   evolution stage    from  the card it evolves from     fuse  the two cards it is made of
   alt  this Secret is another painting of that card and plays exactly like it
   cast W woman, M man, X monster or landscape
   kw   keywords           arr  on arrival       fall  when it falls     dawn  start of your turn
   mv   its move           aura what your other monsters gain
   one  the only copy there is      any  runs on any energy      eternal  1 = cannot be defeated
   flip a two-sided card: what each side does as it turns up      hands  a name for each thing it does on arrival
   fx   what a spell, trap or stadium does       on    what springs a trap
   ft   flavor line        (the paintings and where to tap them are in paintings.js)
*/
(function (root) {
  const TYPES = {
    peach:   { n: 'Peach',   fam: 'soft', beats: 'pillow',  col: '#f2a07c' },
    bubble:  { n: 'Bubble',  fam: 'soft', beats: 'peach',   col: '#ee8db4' },
    pillow:  { n: 'Pillow',  fam: 'soft', beats: 'bubble',  col: '#c5b0ea' },
    steel:   { n: 'Steel',   fam: 'firm', beats: 'granite', col: '#8fb6cf' },
    marble:  { n: 'Marble',  fam: 'firm', beats: 'steel',   col: '#e6dfd2' },
    granite: { n: 'Granite', fam: 'firm', beats: 'marble',  col: '#b59c7c' },
    leather: { n: 'Leather', fam: 'hide', beats: 'scale',   col: '#d9814f' },
    scale:   { n: 'Scale',   fam: 'hide', beats: 'fur',     col: '#6cc7a0' },
    fur:     { n: 'Fur',     fam: 'hide', beats: 'leather', col: '#ead29c' },
    moon:    { n: 'Full Moon', fam: 'any', beats: '',       col: '#e3d8ff' }, // hers alone: beats nothing, beaten by nothing, runs on anything
  };
  const RARITY = {
    C:  { n: 'Common',      i: 0, melt: 5,   full: 0 },
    U:  { n: 'Uncommon',    i: 1, melt: 10,  full: 0 },
    R:  { n: 'Rare',        i: 2, melt: 25,  full: 0 },
    SR: { n: 'Super Rare',  i: 3, melt: 50,  full: 0 },
    UR: { n: 'Ultra Rare',  i: 4, melt: 100, full: 1 },
    SE: { n: 'Secret',      i: 5, melt: 150, full: 1 },
    G:  { n: 'God',         i: 6, melt: 200, full: 1 },
    N:  { n: 'Nova',        i: 7, melt: 250, full: 1 },
    M:  { n: 'Maker',       i: 8, melt: 250, full: 1 }, // one card, and there will only ever be one
  };

  const CARDS = [
    /* ---------- PEACH ---------- */
    { id: 'pe01', n: 'Squire Nectarine', s: 'Nectarine', t: 'peach', r: 'C', k: 'mon', st: 1, c: 1, a: 2, h: 5, cast: 'W', mv: { n: 'Polite Bump', c: 0, fx: [['dmg', 1, 'foe'], ['heal', 1, 'me']] }, ft: 'She took up the sword at thirty-one. The scabbard has never hung better.' },
    { id: 'pe02', n: 'Dame Nectarine', s: 'Dame Nect.', t: 'peach', r: 'U', k: 'mon', st: 2, from: 'pe01', c: 2, a: 4, h: 9, cast: 'W', kw: { comfort: 1 }, mv: { n: 'Hip Check', c: 1, fx: [['dmg', 4, 'foe']] }, ft: 'Knighted kneeling. The court asked her to kneel again, for the record.' },
    { id: 'pe03', n: 'Nectarine, Duchess of the Harvest', s: 'Duchess N.', t: 'peach', r: 'SR', k: 'mon', st: 3, from: 'pe02', c: 3, a: 8, h: 11, cast: 'W', kw: { comfort: 1 }, arr: [['heal', 4, 'me']], mv: { n: 'The Long Goodbye', c: 2, fx: [['dmg', 3, 'foes']] }, ft: 'The duchy was known for its two hills. Then she arrived.' },
    { id: 'pe04', n: 'Stonefruit Pilferer', s: 'Pilferer', t: 'peach', r: 'C', k: 'mon', st: 1, c: 1, a: 2, h: 5, cast: 'X', fall: [['heal', 2, 'me']], ft: 'It steals fruit by sitting on it until ownership is unclear.' },
    { id: 'pe05', n: 'Stonefruit Satyr', s: 'Satyr', t: 'peach', r: 'U', k: 'mon', st: 2, from: 'pe04', c: 2, a: 5, h: 8, cast: 'X', arr: [['buff', 1, 1, 'others']], ft: 'He plays the pipes facing the forest, so the village sees his better side.' },
    { id: 'pe06', n: 'Stonefruit Behemoth', s: 'Behemoth', t: 'peach', r: 'R', k: 'mon', st: 3, from: 'pe05', c: 3, a: 10, h: 11, cast: 'X', arr: [['dmg', 4, 'foe']], ft: 'The orchard was planted on its back. Somewhat below its back.' },
    { id: 'pe07', n: 'The Peach Cobbler', s: 'Cobbler', t: 'peach', r: 'C', k: 'mon', c: 2, a: 3, h: 5, cast: 'M', arr: [['buff', 1, 1, 'ally']], ft: 'He makes boots. He has never once made dessert, and he is tired of the question.' },
    { id: 'pe08', n: 'Fuzzback Boar', s: 'Boar', t: 'peach', r: 'C', k: 'mon', c: 2, a: 4, h: 5, cast: 'X', ft: 'Hunters track it by the dents it leaves when it sits.' },
    { id: 'pe09', n: 'Roswitha, Who Leaves First', s: 'Roswitha', t: 'peach', r: 'C', k: 'mon', c: 3, a: 6, h: 3, cast: 'W', kw: { strut: 1 }, ft: 'Most of her reputation concerns her exits.' },
    { id: 'pe10', n: 'The Royal Tailor', s: 'Tailor', t: 'peach', r: 'U', k: 'mon', c: 3, a: 4, h: 5, cast: 'M', arr: [['fetch', 'item']], ft: 'Measures twice. Then once more, for himself.' },
    { id: 'pe11', n: 'Marchioness of Lower Hemming', s: 'Marchioness', t: 'peach', r: 'U', k: 'mon', c: 4, a: 6, h: 6, cast: 'W', kw: { comfort: 1 }, mv: { n: 'Low Curtsey', c: 1, fx: [['weak', 2, 'foe'], ['heal', 2, 'me']] }, ft: 'The title is geographic. Nobody checks.' },
    { id: 'pe12', n: 'Contessa Peachbottom', s: 'Contessa', t: 'peach', r: 'UR', k: 'mon', c: 6, a: 8, h: 8, cast: 'W', kw: { comfort: 1 }, arr: [['buff', 1, 1, 'others'], ['heal', 3, 'me']], mv: { n: 'A Slow Turn', c: 2, fx: [['seat', 'foe'], ['heal', 3, 'me']] }, ft: 'The family name is nine hundred years old. It has never needed explaining.' },
    { id: 'pe13', n: 'The Cobbler Cavalier', s: 'Cavalier', t: 'peach', r: 'SR', k: 'mon', st: 'F', fuse: ['pe07', 'pe08'], c: 4, a: 8, h: 7, cast: 'M', kw: { strut: 1 }, mv: { n: 'Give Them the Boot', c: 1, fx: [['dmg', 4, 'any']] }, ft: 'He rides the boar. The boar wears the boots.' },
    { id: 'pe14', n: 'The Lower Hemming Alliance', s: 'Alliance', t: 'peach', r: 'UR', k: 'mon', st: 'F', fuse: ['pe10', 'pe11'], c: 5, a: 10, h: 9, cast: 'W', kw: { comfort: 1 }, arr: [['heal', 5, 'me'], ['buff', 1, 1, 'others']], ft: 'Two houses, joined at the hip. The treaty is very specific.' },
    { id: 'pe15', n: 'The First Peach', s: 'First Peach', t: 'peach', r: 'G', k: 'mon', c: 8, a: 12, h: 13, cast: 'X', kw: { comfort: 1 }, arr: [['heal', 8, 'me'], ['dmg', 4, 'foes']], ft: 'Every peach since has been a quotation.' },
    { id: 'pe16', n: 'Callipyra, Dawn Over the Orchard', s: 'Callipyra', t: 'peach', r: 'N', k: 'mon', c: 7, a: 11, h: 11, cast: 'W', kw: { comfort: 1 }, aura: { a: 2 }, dawn: [['heal', 3, 'me']], ft: 'Roosters no longer crow at the sun.' },
    { id: 'pe17', n: 'Contessa Peachbottom, After the Ball', s: 'Contessa', t: 'peach', r: 'SE', k: 'mon', alt: 'pe12', cast: 'W', ft: 'The ball ended when she left. The clock was not consulted.' },
    { id: 'pe18', n: 'Bottoms Up', s: 'Bottoms Up', t: 'peach', r: 'C', k: 'spell', c: 1, cast: 'M', fx: [['heal', 3, 'me'], ['draw', 1]], ft: 'The toast is traditional. So is the stance.' },
    { id: 'pe19', n: 'Low-Hanging Fruit', s: 'Low Fruit', t: 'peach', r: 'U', k: 'spell', c: 2, cast: 'M', fx: [['kill', 'foe', { maxA: 3 }]], ft: 'He did not need to stretch. He stretched.' },
    { id: 'pe20', n: 'Harvest Moon', s: 'H. Moon', t: 'peach', r: 'R', k: 'spell', c: 3, cast: 'X', fx: [['buff', 2, 0, 'allies', 'turn'], ['kw', 'comfort', 1, 'allies', 'turn']], ft: 'It rises in two halves, side by side.' },
    { id: 'pe21', n: 'Pit Trap', s: 'Pit Trap', t: 'peach', r: 'C', k: 'trap', c: 1, cast: 'X', on: 'attack', fx: [['dmg', 3, 'it']], ft: 'It is a pit. It is a trap. The orchard does not waste words.' },
    { id: 'pe22', n: 'Forbidden Fruit', s: 'Forbidden', t: 'peach', r: 'R', k: 'trap', c: 2, cast: 'W', on: 'attack', fx: [['cancel'], ['seat', 'it'], ['heal', 3, 'me']], ft: 'There was a fence, a sign and a written warning.' },
    { id: 'pe23', n: 'Breeches, One Size Too Small', s: 'Breeches', t: 'peach', r: 'C', k: 'item', c: 1, cast: 'M', a: 2, h: 1, ft: 'They have split twice. Morale improved both times.' },
    { id: 'pe24', n: 'Breeches of Contract', s: 'Contract', t: 'peach', r: 'U', k: 'item', c: 2, cast: 'M', a: 2, h: 2, kw: { comfort: 1 }, ft: 'Signed at the hip. Binding at the thigh.' },
    { id: 'pe25', n: 'Cleft Hill Orchard', s: 'Cleft Hill', t: 'peach', r: 'R', k: 'stad', c: 3, cast: 'X', a: 1, h: 1, dawn: [['heal', 1, 'me']], ft: 'The best fruit grows on the two slopes. The valley is private property.' },
    { id: 'pe26', n: 'Bunmaker Rosalind', s: 'Rosalind', t: 'peach', r: 'C', k: 'mon', c: 2, a: 3, h: 6, cast: 'W', mv: { n: 'Morning Batch', c: 0, fx: [['heal', 2, 'me']] }, ft: 'The buns come out at six. The queue forms at four.' },
    { id: 'pe27', n: 'Clementine, Queen of the Fair', s: 'Clementine', t: 'peach', r: 'U', k: 'mon', c: 3, a: 5, h: 4, cast: 'W', kw: { comfort: 1 }, arr: [['draw', 1]], ft: 'First prize in the fruit tent. The fruit did not appeal.' },
    { id: 'pe28', n: 'Lorcan, Head Gardener', s: 'Lorcan', t: 'peach', r: 'U', k: 'mon', c: 4, a: 5, h: 6, cast: 'M', dawn: [['buff', 0, 1, 'allies']], ft: 'The hedges are perfect. The duchess has ordered more hedges.' },
    { id: 'pe29', n: 'Duchess Nectarine, Picking Her Own', s: 'Duchess N.', t: 'peach', r: 'SE', k: 'mon', alt: 'pe03', cast: 'W', ft: 'There are staff for this. The staff have been told to stand well back.' },
    { id: 'pe30', n: 'Dryad of the Split Trunk', s: 'Dryad', t: 'peach', r: 'R', k: 'mon', c: 5, a: 7, h: 9, cast: 'X', kw: { comfort: 1 }, arr: [['heal', 3, 'allies'], ['heal', 3, 'me']], ft: 'Tree surgeons train for years. They still ask for a moment.' },

    /* ---------- BUBBLE ---------- */
    { id: 'bu01', n: 'Lesser Sudswyrm', s: 'Sudswyrm I', t: 'bubble', r: 'C', k: 'mon', st: 1, c: 1, a: 3, h: 4, cast: 'X', kw: { slink: 1 }, ft: 'Small, round, and impossible to keep hold of.' },
    { id: 'bu02', n: 'Sudswyrm', s: 'Sudswyrm', t: 'bubble', r: 'U', k: 'mon', st: 2, from: 'bu01', c: 2, a: 6, h: 7, cast: 'X', kw: { slink: 1 }, mv: { n: 'Lather', c: 1, fx: [['weak', 2, 'foe']] }, ft: 'It circles a ship twice so the crew can see it properly.' },
    { id: 'bu03', n: 'Sudswyrm Imperial', s: 'Imperial', t: 'bubble', r: 'SR', k: 'mon', st: 3, from: 'bu02', c: 3, a: 9, h: 9, cast: 'X', kw: { slink: 1 }, arr: [['draw', 2]], mv: { n: 'High Tide', c: 2, fx: [['bounce', 'foe']] }, ft: 'The royal navy salutes it. The salute is aimed at the tail end.' },
    { id: 'bu04', n: 'Fenna, Rope-Bridge Thief', s: 'Fenna', t: 'bubble', r: 'C', k: 'mon', st: 1, c: 2, a: 5, h: 5, cast: 'W', kw: { slink: 1 }, ft: 'The guards could catch her. They prefer to follow.' },
    { id: 'bu05', n: 'Fenna, the Unfollowed', s: 'Unfollowed', t: 'bubble', r: 'U', k: 'mon', st: 2, from: 'bu04', c: 2, a: 7, h: 6, cast: 'W', kw: { slink: 1 }, arr: [['dmg', 2, 'foe']], ft: 'Men set out after her daily. They walk into things.' },
    { id: 'bu06', n: 'Fenna, Assassin Royal', s: 'Assassin', t: 'bubble', r: 'R', k: 'mon', st: 3, from: 'bu05', c: 3, a: 11, h: 7, cast: 'W', kw: { slink: 1, sting: 1 }, mv: { n: 'Exit Strategy', c: 1, fx: [['dmg', 4, 'any']] }, ft: 'It is in the title. Twice.' },
    { id: 'bu07', n: 'Gondolier Bastiano', s: 'Gondolier', t: 'bubble', r: 'C', k: 'mon', c: 2, a: 4, h: 7, cast: 'M', ft: 'He stands at the stern. Every passenger asks to sit facing backwards.' },
    { id: 'bu08', n: 'High-Set Kelpie', s: 'Kelpie', t: 'bubble', r: 'C', k: 'mon', c: 2, a: 5, h: 3, cast: 'X', kw: { strut: 1 }, ft: 'It lures travelers to the water, then walks away from them slowly.' },
    { id: 'bu09', n: 'Ottilie Twice-Round, Rope Dancer', s: 'Ottilie', t: 'bubble', r: 'C', k: 'mon', c: 3, a: 6, h: 4, cast: 'W', arr: [['draw', 1]], ft: 'The net below her is for the audience.' },
    { id: 'bu10', n: 'Maestro Corvino, Fencing Master', s: 'Corvino', t: 'bubble', r: 'U', k: 'mon', c: 3, a: 7, h: 4, cast: 'M', mv: { n: 'The Lunge', c: 1, fx: [['dmg', 4, 'foe']] }, ft: 'He teaches the lunge. Attendance is excellent.' },
    { id: 'bu11', n: 'Madame Effervesce', s: 'Effervesce', t: 'bubble', r: 'U', k: 'mon', c: 4, a: 6, h: 6, cast: 'W', arr: [['bounce', 'foe', { maxC: 3 }]], ft: 'Soapmaker to the crown. The crown visits in person.' },
    { id: 'bu12', n: 'Rear Admiral Broadside', s: 'Rear Adm.', t: 'bubble', r: 'UR', k: 'mon', c: 6, a: 9, h: 8, cast: 'W', arr: [['dmg', 3, 'foes']], mv: { n: 'Broadside', c: 2, fx: [['dmg', 5, 'any']] }, ft: 'The rank was created for her.' },
    { id: 'bu13', n: 'The Canal Centaur', s: 'Centaur', t: 'bubble', r: 'SR', k: 'mon', st: 'F', fuse: ['bu07', 'bu08'], c: 4, a: 9, h: 6, cast: 'X', kw: { strut: 1, slink: 1 }, ft: 'From the front, a gondolier. From behind, an improvement.' },
    { id: 'bu14', n: 'The Endless Waltz', s: 'Waltz', t: 'bubble', r: 'UR', k: 'mon', st: 'F', fuse: ['bu10', 'bu11'], c: 5, a: 10, h: 9, cast: 'W', kw: { slink: 1 }, arr: [['bounce', 'foe']], mv: { n: 'Once More Round', c: 2, fx: [['seat', 'foe'], ['dmg', 3, 'foe']] }, ft: 'They have been dancing since the treaty. Neither will turn round first.' },
    { id: 'bu15', n: 'Plenilune, the Moon That Turned Its Back', s: 'Plenilune', t: 'bubble', r: 'G', k: 'mon', c: 8, a: 12, h: 12, cast: 'X', kw: { slink: 1 }, arr: [['bounce', 'foes']], ft: 'It does have a face. This is not it.' },
    { id: 'bu16', n: 'Thalassine, Empress of the Swell', s: 'Thalassine', t: 'bubble', r: 'N', k: 'mon', c: 7, a: 10, h: 10, cast: 'W', kw: { slink: 1 }, arr: [['draw', 2]], aura: { a: 1, kw: { slink: 1 } }, ft: 'The tide goes out when she stands up.' },
    { id: 'bu17', n: 'Rear Admiral Broadside, on Leave', s: 'Rear Adm.', t: 'bubble', r: 'SE', k: 'mon', alt: 'bu12', cast: 'W', ft: 'The fleet followed her ashore. No order was given.' },
    { id: 'bu18', n: 'Bounce', s: 'Bounce', t: 'bubble', r: 'C', k: 'spell', c: 1, cast: 'M', fx: [['bounce', 'foe']], ft: 'It came back. They all come back.' },
    { id: 'bu19', n: 'Double Take', s: 'Double Take', t: 'bubble', r: 'U', k: 'spell', c: 2, cast: 'M', fx: [['draw', 2]], ft: 'Everyone looked. Then everyone looked again.' },
    { id: 'bu20', n: 'Bum Rush', s: 'Bum Rush', t: 'bubble', r: 'R', k: 'spell', c: 3, cast: 'M', fx: [['buff', 1, 0, 'allies', 'turn'], ['kw', 'strut', 1, 'allies', 'turn'], ['kw', 'slink', 1, 'allies', 'turn']], ft: 'Nobody gave the signal. Everybody went.' },
    { id: 'bu21', n: 'Caught Looking', s: 'Caught', t: 'bubble', r: 'C', k: 'trap', c: 1, cast: 'M', on: 'spell', fx: [['counter']], ft: 'He had four words of the spell left. She walked past.' },
    { id: 'bu22', n: 'Rear-Ended', s: 'Rear-Ended', t: 'bubble', r: 'R', k: 'trap', c: 2, cast: 'X', on: 'attack', fx: [['mirror']], ft: 'It was not keeping a safe distance.' },
    { id: 'bu23', n: 'Hot Pants of Haste', s: 'Hot Pants', t: 'bubble', r: 'C', k: 'item', c: 1, cast: 'M', a: 1, h: 1, kw: { strut: 1 }, ft: 'They are not hot. They are barely pants.' },
    { id: 'bu24', n: 'Shimmering Skirt', s: 'Skirt', t: 'bubble', r: 'U', k: 'item', c: 2, cast: 'W', a: 2, h: 2, kw: { slink: 1 }, ft: 'You can see through it, but only to your own conclusions.' },
    { id: 'bu25', n: 'The Floating Ballroom', s: 'Ballroom', t: 'bubble', r: 'R', k: 'stad', c: 3, cast: 'X', a: 1, h: 0, kw: { strut: 1 }, ft: 'The floor is sprung. So are the guests.' },
    { id: 'bu26', n: 'Bosun Rafe', s: 'Bosun Rafe', t: 'bubble', r: 'C', k: 'mon', c: 2, a: 5, h: 3, cast: 'M', kw: { slink: 1 }, ft: 'He swabs the deck twice. The second time is for the passengers.' },
    { id: 'bu27', n: 'The Bassoon Drops', s: 'The Bassoon', t: 'bubble', r: 'U', k: 'spell', c: 2, cast: 'M', fx: [['weak', 1, 'foes'], ['draw', 1]], ft: 'It is a very low note. Everyone went down with it.' },
    { id: 'bu28', n: 'Triton, Lifeguard of the Lagoon', s: 'Triton', t: 'bubble', r: 'U', k: 'mon', c: 4, a: 6, h: 6, cast: 'X', arr: [['raise']], ft: 'The water is knee deep. He has made forty rescues.' },
    { id: 'bu29', n: 'Countess Aspic', s: 'Aspic', t: 'bubble', r: 'R', k: 'mon', c: 5, a: 7, h: 8, cast: 'X', kw: { slink: 1, padded: 1 }, mv: { n: 'Ripple', c: 1, fx: [['dmg', 2, 'foes']] }, ft: 'She can hold any shape. She has settled on this one.' },
    { id: 'bu30', n: 'Madame Tremolo, Court Dancer', s: 'Mme Tremolo', t: 'bubble', r: 'UR', k: 'mon', c: 6, a: 8, h: 9, cast: 'W', arr: [['dmg', 2, 'foes']], dawn: [['dmg', 1, 'foes']], ft: 'The floor was insured. The ceiling below was not.' },

    /* ---------- PILLOW ---------- */
    { id: 'pi01', n: 'Sister Bolster', s: 'Bolster', t: 'pillow', r: 'C', k: 'mon', st: 1, c: 1, a: 2, h: 5, cast: 'W', mv: { n: 'Plump Up', c: 0, fx: [['heal', 3, 'ally']] }, ft: 'She took a vow of silence. The pews did not.' },
    { id: 'pi02', n: 'Mother Bolster', s: 'M. Bolster', t: 'pillow', r: 'U', k: 'mon', st: 2, from: 'pi01', c: 2, a: 5, h: 9, cast: 'W', kw: { wide: 1 }, ft: 'The abbey has one long bench. She sits in the middle, for balance.' },
    { id: 'pi03', n: 'Abbess Bolster, the Immovable', s: 'Abbess', t: 'pillow', r: 'SR', k: 'mon', st: 3, from: 'pi02', c: 3, a: 8, h: 14, cast: 'W', kw: { wide: 1 }, arr: [['heal', 4, 'me'], ['heal', 4, 'allies']], mv: { n: 'Vespers', c: 1, fx: [['seat', 'foe']] }, ft: 'The siege lasted nine weeks. She was asked to move once.' },
    { id: 'pi04', n: 'Dunstan the Doorman', s: 'Dunstan', t: 'pillow', r: 'C', k: 'mon', st: 1, c: 2, a: 3, h: 7, cast: 'M', kw: { wide: 1 }, ft: 'He stands in the doorway. It is mostly him.' },
    { id: 'pi05', n: 'Dunstan the Door', s: 'The Door', t: 'pillow', r: 'U', k: 'mon', st: 2, from: 'pi04', c: 2, a: 6, h: 10, cast: 'M', kw: { wide: 1 }, ft: 'They took the door away in autumn. Nobody has noticed.' },
    { id: 'pi06', n: 'Dunstan the Wall', s: 'The Wall', t: 'pillow', r: 'R', k: 'mon', st: 3, from: 'pi05', c: 3, a: 10, h: 13, cast: 'M', kw: { wide: 1, padded: 1 }, ft: 'He is on the maps now.' },
    { id: 'pi07', n: 'Goodwife Plumrest', s: 'Plumrest', t: 'pillow', r: 'C', k: 'mon', c: 2, a: 4, h: 5, cast: 'W', arr: [['heal', 2, 'me']], ft: 'The inn has six chairs and a bench. The bench is hers.' },
    { id: 'pi08', n: 'Cloud Ox', s: 'Cloud Ox', t: 'pillow', r: 'C', k: 'mon', c: 3, a: 7, h: 5, cast: 'X', ft: 'It comes down only to sit.' },
    { id: 'pi09', n: 'The Quilted Knight', s: 'Quilted', t: 'pillow', r: 'C', k: 'mon', c: 2, a: 4, h: 4, cast: 'M', kw: { padded: 1 }, ft: 'The quilting began as armor. It is a lifestyle now.' },
    { id: 'pi10', n: 'Baron Settee', s: 'Settee', t: 'pillow', r: 'U', k: 'mon', c: 3, a: 5, h: 5, cast: 'M', arr: [['seat', 'foe']], ft: 'An old family. Low, comfortable, and hard to get out of.' },
    { id: 'pi11', n: 'The Upholsteress', s: 'Upholst.', t: 'pillow', r: 'U', k: 'mon', c: 4, a: 6, h: 6, cast: 'W', arr: [['heal', 3, 'allies'], ['buff', 0, 2, 'allies']], ft: 'She has restuffed three kings.' },
    { id: 'pi12', n: 'Grand Duchess Ottoma', s: 'Ottoma', t: 'pillow', r: 'UR', k: 'mon', c: 6, a: 9, h: 10, cast: 'W', kw: { wide: 1 }, arr: [['seat', 'foe']], mv: { n: 'Make Room', c: 2, fx: [['dmg', 3, 'foes']] }, ft: 'Four ambassadors have sat beside her. Three have been recovered.' },
    { id: 'pi13', n: 'The Drowsing Cumulus', s: 'Cumulus', t: 'pillow', r: 'SR', k: 'mon', st: 'F', fuse: ['pi07', 'pi08'], c: 4, a: 8, h: 9, cast: 'X', kw: { wide: 1 }, dawn: [['heal', 2, 'me']], ft: 'The forecast is for sitting, heavy at times.' },
    { id: 'pi14', n: 'The Living Chesterfield', s: 'Chesterfield', t: 'pillow', r: 'UR', k: 'mon', st: 'F', fuse: ['pi10', 'pi11'], c: 5, a: 10, h: 11, cast: 'X', kw: { wide: 1 }, mv: { n: 'Fold Out', c: 2, fx: [['seat', 'foe'], ['dmg', 4, 'foe']] }, ft: 'Button-backed, claw-footed, and aware of you.' },
    { id: 'pi15', n: 'Mattrus, the Long Rest', s: 'Mattrus', t: 'pillow', r: 'G', k: 'mon', c: 8, a: 11, h: 17, cast: 'M', kw: { wide: 1 }, arr: [['seat', 'foes'], ['heal', 8, 'me']], ft: 'He lay down before time began. He has seen no reason to revise this.' },
    { id: 'pi16', n: 'Somnolenta, Where the Moons Recline', s: 'Somnolenta', t: 'pillow', r: 'N', k: 'mon', c: 7, a: 10, h: 13, cast: 'W', kw: { wide: 1 }, aura: { h: 2 }, dawn: [['heal', 2, 'me'], ['heal', 2, 'allies']], ft: 'Every valley is somewhere she has sat.' },
    { id: 'pi17', n: 'Abbess Bolster at Evensong', s: 'Abbess', t: 'pillow', r: 'SE', k: 'mon', alt: 'pi03', cast: 'W', ft: 'The choir asked to stand behind her. It is a very devout choir.' },
    { id: 'pi18', n: 'Have a Seat', s: 'Have a Seat', t: 'pillow', r: 'C', k: 'spell', c: 1, cast: 'W', fx: [['seat', 'foe']], ft: 'It was phrased as an offer.' },
    { id: 'pi19', n: 'Forty Winks', s: 'Forty Winks', t: 'pillow', r: 'U', k: 'spell', c: 2, cast: 'X', fx: [['heal', 5, 'me'], ['heal', 4, 'allies']], ft: 'It took thirty-nine and then, on reflection, one more.' },
    { id: 'pi20', n: 'Sit On It', s: 'Sit On It', t: 'pillow', r: 'R', k: 'spell', c: 4, cast: 'X', fx: [['kill', 'foe']], ft: 'The matter was considered closed.' },
    { id: 'pi21', n: 'Soft Landing', s: 'Soft Landing', t: 'pillow', r: 'C', k: 'trap', c: 1, cast: 'M', on: 'direct', fx: [['cancel'], ['heal', 2, 'me']], ft: 'He fell four storeys and asked to go again.' },
    { id: 'pi22', n: 'The Seat Was Taken', s: 'Seat Taken', t: 'pillow', r: 'R', k: 'trap', c: 3, cast: 'X', on: 'summon', fx: [['bounce', 'it']], ft: 'There was a coat on it. Everyone respects the coat.' },
    { id: 'pi23', n: 'Padded Drawers', s: 'Drawers', t: 'pillow', r: 'C', k: 'item', c: 1, cast: 'M', a: 0, h: 2, kw: { padded: 1 }, ft: 'Three layers of wool and one of optimism.' },
    { id: 'pi24', n: 'Bustle of Office', s: 'Bustle', t: 'pillow', r: 'U', k: 'item', c: 2, cast: 'W', a: 1, h: 5, kw: { wide: 1 }, ft: 'It enters the room last and is announced separately.' },
    { id: 'pi25', n: 'General Hindquarters', s: 'Hindquarters', t: 'pillow', r: 'R', k: 'stad', c: 3, cast: 'X', a: 0, h: 3, ft: 'The war is run from the back, where it is comfortable.' },
    { id: 'pi26', n: 'Husband Material', s: 'Husband', t: 'pillow', r: 'C', k: 'mon', c: 3, a: 4, h: 7, cast: 'M', dawn: [['heal', 1, 'me']], ft: 'He did the dishes. Nobody had asked. Word has spread.' },
    { id: 'pi27', n: 'Odalie, Pillow-Fight Champion', s: 'Odalie', t: 'pillow', r: 'U', k: 'mon', c: 3, a: 6, h: 6, cast: 'W', mv: { n: 'Feather Storm', c: 1, fx: [['weak', 1, 'foes']] }, ft: 'Undefeated. Nobody has tried to win.' },
    { id: 'pi28', n: 'The Blurred Yeti', s: 'Yeti', t: 'pillow', r: 'UR', k: 'mon', c: 6, a: 9, h: 10, cast: 'X', kw: { wide: 1, padded: 1 }, arr: [['weak', 2, 'foes']], ft: 'Every portrait of him is blurred. The painters were shaking.' },
    { id: 'pi29', n: 'The Lamplighter Moth', s: 'Moth', t: 'pillow', r: 'R', k: 'mon', c: 5, a: 6, h: 7, cast: 'X', dawn: [['draw', 1]], ft: 'She came for the lamp. Nobody else noticed the lamp.' },
    { id: 'pi30', n: 'Vivienne of the Two Fans', s: 'Vivienne', t: 'pillow', r: 'R', k: 'mon', c: 4, a: 5, h: 6, cast: 'W', mv: { n: 'Distraction', c: 0, fx: [['seat', 'foe']] }, ft: 'Ask anyone about the fans. They will say, what fans?' },

    /* ---------- STEEL ---------- */
    { id: 'st01', n: 'Sergeant Ironcheek', s: 'Ironcheek', t: 'steel', r: 'C', k: 'mon', st: 1, c: 1, a: 1, h: 5, cast: 'M', kw: { padded: 1 }, ft: 'Measured for armor in one visit. The trousers took five.' },
    { id: 'st02', n: 'Captain Ironcheek', s: 'Capt. Iron', t: 'steel', r: 'U', k: 'mon', st: 2, from: 'st01', c: 2, a: 4, h: 8, cast: 'M', kw: { padded: 1 }, mv: { n: 'Shield Barge', c: 1, fx: [['dmg', 4, 'foe']] }, ft: 'His orders are best obeyed as he leaves the room.' },
    { id: 'st03', n: 'Lord-Marshal Ironcheek', s: 'Marshal', t: 'steel', r: 'SR', k: 'mon', st: 3, from: 'st02', c: 3, a: 8, h: 10, cast: 'M', kw: { padded: 2 }, arr: [['kw', 'padded', 1, 'others']], mv: { n: 'Dismissed', c: 2, fx: [['dmg', 7, 'foe']] }, ft: 'His statue faces away from the square, by popular vote.' },
    { id: 'st04', n: 'Cogwork Mule', s: 'Cog Mule', t: 'steel', r: 'C', k: 'mon', st: 1, c: 1, a: 2, h: 5, cast: 'X', ft: 'Designed backwards from the important part.' },
    { id: 'st05', n: 'Cogwork Destrier', s: 'Destrier', t: 'steel', r: 'U', k: 'mon', st: 2, from: 'st04', c: 2, a: 5, h: 7, cast: 'X', mv: { n: 'Second Gear', c: 1, fx: [['buff', 2, 0, 'self']] }, ft: 'It runs on two gears. Both are at the back.' },
    { id: 'st06', n: 'Cogwork Juggernaut', s: 'Juggernaut', t: 'steel', r: 'R', k: 'mon', st: 3, from: 'st05', c: 3, a: 10, h: 9, cast: 'X', kw: { padded: 1 }, arr: [['dmg', 3, 'any']], ft: 'The engineers finished the rear first and were given more money.' },
    { id: 'st07', n: 'Armorer Hildegard', s: 'Hildegard', t: 'steel', r: 'C', k: 'mon', c: 2, a: 3, h: 4, cast: 'W', arr: [['kw', 'padded', 1, 'ally']], ft: 'She fits every knight personally. The queue is long and in perfect health.' },
    { id: 'st08', n: 'Bellbottom Golem', s: 'Bellbottom', t: 'steel', r: 'C', k: 'mon', c: 3, a: 4, h: 6, cast: 'X', kw: { wide: 1, padded: 1 }, ft: 'It rings when struck. It is struck often.' },
    { id: 'st09', n: 'Osric of the Rear Guard', s: 'Osric', t: 'steel', r: 'C', k: 'mon', c: 2, a: 4, h: 5, cast: 'M', ft: 'He asked for the vanguard. They looked at him and wrote "rear".' },
    { id: 'st10', n: 'Dame Gudrun Tightbolt', s: 'Gudrun', t: 'steel', r: 'U', k: 'mon', c: 3, a: 5, h: 4, cast: 'W', kw: { padded: 1 }, mv: { n: 'Tighten', c: 1, fx: [['buff', 1, 1, 'self']] }, ft: 'Everything on her is fastened twice.' },
    { id: 'st11', n: 'Cuirassier Valkendorf', s: 'Valkendorf', t: 'steel', r: 'U', k: 'mon', c: 4, a: 7, h: 4, cast: 'M', kw: { strut: 1 }, ft: 'He had the breastplate melted down and moved.' },
    { id: 'st12', n: 'General Ursula Backplate', s: 'Ursula', t: 'steel', r: 'UR', k: 'mon', c: 6, a: 8, h: 8, cast: 'W', kw: { padded: 2 }, arr: [['buff', 1, 0, 'others'], ['kw', 'padded', 1, 'others']], mv: { n: 'About Face', c: 1, fx: [['weak', 3, 'foe']] }, ft: 'She has never retreated. She has departed.' },
    { id: 'st13', n: 'The Great Bell of Hildegard', s: 'Great Bell', t: 'steel', r: 'SR', k: 'mon', st: 'F', fuse: ['st07', 'st08'], c: 4, a: 7, h: 9, cast: 'W', kw: { wide: 1, padded: 1 }, mv: { n: 'Toll Twice', c: 1, fx: [['dmg', 2, 'foes']] }, ft: 'It tolls twice. Left, then right.' },
    { id: 'st14', n: 'The Unbroken Rear', s: 'Unbroken', t: 'steel', r: 'UR', k: 'mon', st: 'F', fuse: ['st10', 'st11'], c: 5, a: 10, h: 9, cast: 'X', kw: { padded: 2 }, ft: 'No army has ever got behind it. Several have asked.' },
    { id: 'st15', n: 'Ferrus Maximus, the Anvil God', s: 'Ferrus', t: 'steel', r: 'G', k: 'mon', c: 8, a: 12, h: 13, cast: 'M', kw: { padded: 3 }, arr: [['dmg', 6, 'foe'], ['kw', 'padded', 1, 'others']], ft: 'Every sword in the world was hammered on him. He was facing away at the time.' },
    { id: 'st16', n: 'Chalybeth, Who Outranks the Sun', s: 'Chalybeth', t: 'steel', r: 'N', k: 'mon', c: 7, a: 10, h: 10, cast: 'W', kw: { padded: 2 }, aura: { a: 1, kw: { padded: 1 } }, ft: 'The astronomers came to observe. They remain at attention.' },
    { id: 'st17', n: 'Lord-Marshal Ironcheek, the Regimental Portrait', s: 'Marshal', t: 'steel', r: 'SE', k: 'mon', alt: 'st03', cast: 'M', ft: 'Commissioned by the regiment. Paid for by the other regiment.' },
    { id: 'st18', n: 'Buff and Polish', s: 'Buff & Pol.', t: 'steel', r: 'C', k: 'spell', c: 1, cast: 'W', fx: [['buff', 2, 1, 'ally']], ft: 'First one, then the other. The manual is strict.' },
    { id: 'st19', n: 'Kick in the Pants', s: 'Kick', t: 'steel', r: 'U', k: 'spell', c: 2, cast: 'W', fx: [['ready', 'ally']], ft: 'Motivational literature, abridged.' },
    { id: 'st20', n: 'Hammer, Meet Anvil', s: 'Hammer', t: 'steel', r: 'R', k: 'spell', c: 3, cast: 'W', fx: [['dmg', 6, 'foe']], ft: 'They had been introduced before. It went the same way.' },
    { id: 'st21', n: 'Clang', s: 'Clang', t: 'steel', r: 'C', k: 'trap', c: 1, cast: 'X', on: 'attack', fx: [['weak', 3, 'it']], ft: 'That was his good sword.' },
    { id: 'st22', n: 'The Rear Guard Was Awake', s: 'Rear Guard', t: 'steel', r: 'R', k: 'trap', c: 2, cast: 'M', on: 'direct', fx: [['cancel'], ['dmg', 5, 'it']], ft: 'Intelligence had described them as resting.' },
    { id: 'st23', n: 'Tempered Tassets', s: 'Tassets', t: 'steel', r: 'C', k: 'item', c: 1, cast: 'W', a: 1, h: 1, kw: { padded: 1 }, ft: 'Tassets cover the upper thigh. There was some left over.' },
    { id: 'st24', n: 'Cuirass', s: 'Cuirass', t: 'steel', r: 'U', k: 'item', c: 2, cast: 'X', a: 1, h: 2, kw: { padded: 2 }, ft: 'The second syllable does most of the work.' },
    { id: 'st25', n: 'The Arsenal', s: 'Arsenal', t: 'steel', r: 'R', k: 'stad', c: 3, cast: 'X', a: 0, h: 1, kw: { padded: 1 }, ft: 'The name is historical. Please stop asking.' },
    { id: 'st26', n: 'Captain Blaise of the Fire Watch', s: 'Capt. Blaise', t: 'steel', r: 'C', k: 'mon', c: 3, a: 5, h: 5, cast: 'M', kw: { padded: 1 }, ft: 'He rescued the cat. The cat went straight back up.' },
    { id: 'st27', n: 'Regulation Chainmail', s: 'Chainmail', t: 'steel', r: 'U', k: 'item', c: 2, cast: 'W', a: 2, h: 1, kw: { padded: 1 }, ft: 'It covers what the regulations cover.' },
    { id: 'st28', n: 'Brynja, Chooser of the Slain', s: 'Brynja', t: 'steel', r: 'R', k: 'mon', c: 5, a: 8, h: 6, cast: 'W', kw: { strut: 1 }, arr: [['raise']], ft: 'She chooses the slain. There is now an application form.' },
    { id: 'st29', n: 'Ashkara, Who Sleeps on Gold', s: 'Ashkara', t: 'steel', r: 'SR', k: 'mon', c: 5, a: 8, h: 7, cast: 'X', kw: { padded: 1 }, arr: [['dmg', 2, 'foes']], ft: 'The knights came for the hoard. They have not mentioned the hoard since.' },
    { id: 'st30', n: 'Sir Twerkalot', s: 'Twerkalot', t: 'steel', r: 'UR', k: 'mon', c: 6, a: 9, h: 9, cast: 'M', kw: { padded: 1 }, arr: [['weak', 2, 'foes'], ['seat', 'foe']], mv: { n: 'The Round Table', c: 2, fx: [['dmg', 3, 'foes']] }, ft: 'The round table asked him to stop. Then they asked him not to.' },

    /* ---------- MARBLE ---------- */
    { id: 'ma01', n: 'Rough-Cut Galatine', s: 'Galatine', t: 'marble', r: 'C', k: 'mon', st: 1, c: 1, a: 2, h: 6, cast: 'W', mv: { n: 'Hold Still', c: 1, fx: [['weak', 1, 'foe']] }, ft: 'The sculptor started with what mattered.' },
    { id: 'ma02', n: 'Half-Carved Galatine', s: 'Half-Carved', t: 'marble', r: 'U', k: 'mon', st: 2, from: 'ma01', c: 2, a: 5, h: 9, cast: 'W', mv: { n: 'Cold Shoulder', c: 1, fx: [['weak', 3, 'foe']] }, ft: 'The marble ran out at the shoulders. The critics called it finished.' },
    { id: 'ma03', n: 'Galatine, the Masterpiece', s: 'Masterpiece', t: 'marble', r: 'SR', k: 'mon', st: 3, from: 'ma02', c: 3, a: 9, h: 11, cast: 'W', arr: [['seat', 'foe']], mv: { n: 'The Unveiling', c: 2, fx: [['weak', 2, 'foes']] }, ft: 'She left the plinth in spring. The museum closed by summer.' },
    { id: 'ma04', n: 'Valet Alabast', s: 'Alabast', t: 'marble', r: 'C', k: 'mon', st: 1, c: 1, a: 3, h: 4, cast: 'M', kw: { comfort: 1 }, ft: 'He casts no reflection, so he has it described to him.' },
    { id: 'ma05', n: 'Viscount Alabast', s: 'Viscount', t: 'marble', r: 'U', k: 'mon', st: 2, from: 'ma04', c: 2, a: 6, h: 6, cast: 'M', kw: { comfort: 1 }, ft: 'Promoted for posture.' },
    { id: 'ma06', n: 'Count Alabast, the Pale Moon', s: 'Count', t: 'marble', r: 'R', k: 'mon', st: 3, from: 'ma05', c: 3, a: 10, h: 9, cast: 'M', kw: { comfort: 1, sting: 1 }, ft: 'Moonrise is at nine. He is usually punctual.' },
    { id: 'ma07', n: 'Museum Guard Philippa', s: 'Philippa', t: 'marble', r: 'C', k: 'mon', c: 2, a: 3, h: 8, cast: 'W', kw: { wide: 1 }, ft: 'Visitors may not touch the exhibits. She counts as an exhibit.' },
    { id: 'ma08', n: 'Plinth Gargoyle', s: 'Gargoyle', t: 'marble', r: 'C', k: 'mon', c: 2, a: 5, h: 5, cast: 'X', ft: 'It guards the east door. The east door is now the popular one.' },
    { id: 'ma09', n: 'Journeyman Sculptor Anselm', s: 'Anselm', t: 'marble', r: 'C', k: 'mon', c: 2, a: 3, h: 6, cast: 'M', arr: [['draw', 1]], ft: 'Eleven years of study, all from one angle.' },
    { id: 'ma10', n: 'Lady Contrapposto', s: 'Contrapposto', t: 'marble', r: 'U', k: 'mon', c: 3, a: 6, h: 6, cast: 'W', arr: [['weak', 2, 'foe']], ft: 'She shifted her weight to one hip. Three men resigned.' },
    { id: 'ma11', n: 'The Discus Veteran', s: 'Discus Vet', t: 'marble', r: 'U', k: 'mon', c: 4, a: 7, h: 7, cast: 'M', mv: { n: 'The Throw', c: 1, fx: [['dmg', 4, 'any']] }, ft: 'He let go of the discus years ago. The pose stayed.' },
    { id: 'ma12', n: 'King Osbert, Who Stood Up', s: 'K. Osbert', t: 'marble', r: 'UR', k: 'mon', c: 6, a: 10, h: 8, cast: 'M', kw: { strut: 1 }, arr: [['buff', 2, 1, 'others']], mv: { n: 'Stretch the Legs', c: 1, fx: [['dmg', 5, 'foe']] }, ft: 'He only meant to stretch his legs. It has been a year.' },
    { id: 'ma13', n: 'The Flying Buttress', s: 'Buttress', t: 'marble', r: 'SR', k: 'mon', st: 'F', fuse: ['ma08', 'ma09'], c: 4, a: 8, h: 9, cast: 'X', kw: { slink: 1 }, aura: { h: 1 }, ft: 'It holds up the cathedral. It has never been thanked.' },
    { id: 'ma14', n: 'Victory, Departing', s: 'Victory', t: 'marble', r: 'UR', k: 'mon', st: 'F', fuse: ['ma10', 'ma11'], c: 5, a: 10, h: 10, cast: 'W', kw: { slink: 1 }, arr: [['seat', 'foe'], ['draw', 1]], ft: 'Scholars agree she is best seen leaving.' },
    { id: 'ma15', n: 'The Colossus That Faces Away', s: 'Colossus', t: 'marble', r: 'G', k: 'mon', c: 8, a: 13, h: 13, cast: 'M', arr: [['kill', 'foe'], ['seat', 'foes']], ft: 'Pilgrims walk a year to see its face. None has complained.' },
    { id: 'ma16', n: 'Kallistrate, the Perfect Form', s: 'Kallistrate', t: 'marble', r: 'N', k: 'mon', c: 7, a: 11, h: 11, cast: 'W', aura: { a: 1, h: 1 }, dawn: [['weak', 1, 'foes']], ft: 'Geometry was invented to describe her. It gave up at the hips.' },
    { id: 'ma17', n: 'Galatine by Candlelight', s: 'Masterpiece', t: 'marble', r: 'SE', k: 'mon', alt: 'ma03', cast: 'W', ft: 'The night watchman has asked for longer nights.' },
    { id: 'ma18', n: 'Hindsight', s: 'Hindsight', t: 'marble', r: 'C', k: 'spell', c: 2, cast: 'M', fx: [['raise', 1]], ft: 'It is perfect. It usually is.' },
    { id: 'ma19', n: 'Petrifying Glance', s: 'Glance', t: 'marble', r: 'U', k: 'spell', c: 2, cast: 'W', fx: [['seat', 'foe'], ['weak', 2, 'foe']], ft: 'She looked back once. That was the whole spell.' },
    { id: 'ma20', n: 'Frozen Assets', s: 'Frozen', t: 'marble', r: 'R', k: 'spell', c: 4, cast: 'X', fx: [['seat', 'foes']], ft: 'The bank called it a temporary measure.' },
    { id: 'ma21', n: 'Please Do Not Touch', s: 'No Touching', t: 'marble', r: 'C', k: 'trap', c: 1, cast: 'W', on: 'attack', fx: [['cancel'], ['draw', 1]], ft: 'The sign is marble too.' },
    { id: 'ma22', n: 'The Varnish Was Wet', s: 'Wet Varnish', t: 'marble', r: 'R', k: 'trap', c: 2, cast: 'X', on: 'summon', fx: [['seat', 'it'], ['weak', 3, 'it']], ft: 'It will set by Thursday. So will he.' },
    { id: 'ma23', n: 'Strategic Drapery', s: 'Drapery', t: 'marble', r: 'C', k: 'item', c: 1, cast: 'X', a: 0, h: 4, ft: 'It has never slipped. Scholars remain hopeful.' },
    { id: 'ma24', n: 'Posture Corset', s: 'Corset', t: 'marble', r: 'U', k: 'item', c: 2, cast: 'X', a: 2, h: 3, ft: 'Nobody slouches. Nobody bends, either.' },
    { id: 'ma25', n: 'The Callipygium', s: 'Callipygium', t: 'marble', r: 'R', k: 'stad', c: 3, cast: 'X', a: 1, h: 1, ft: 'Built to a proportion the architects call "correct".' },
    { id: 'ma26', n: 'The Last Clean Towel', s: 'Last Towel', t: 'marble', r: 'C', k: 'item', c: 1, cast: 'M', a: 1, h: 0, kw: { slink: 1 }, ft: 'It was the last one. It is always the last one.' },
    { id: 'ma27', n: 'Mistress Asana, Keeper of the Pose', s: 'Asana', t: 'marble', r: 'U', k: 'mon', c: 3, a: 4, h: 7, cast: 'W', mv: { n: 'Downward Lion', c: 1, fx: [['seat', 'foe']] }, ft: 'Breathe in. Hold it. Everyone is holding it.' },
    { id: 'ma28', n: 'Lucien, Principal Dancer', s: 'Lucien', t: 'marble', r: 'R', k: 'mon', c: 4, a: 7, h: 5, cast: 'M', kw: { strut: 1 }, arr: [['weak', 2, 'foe']], ft: 'Four hours of ballet. Sold out until spring. Nobody can name the ballet.' },
    { id: 'ma29', n: 'The Devil\u2019s Advocate', s: 'Advocate', t: 'marble', r: 'R', k: 'mon', c: 5, a: 8, h: 7, cast: 'X', arr: [['weak', 3, 'foe'], ['draw', 1]], ft: 'She has never lost a case. The jury asks her to pace.' },
    { id: 'ma30', n: 'Nefertushi, the Unwrapped', s: 'Nefertushi', t: 'marble', r: 'UR', k: 'mon', c: 6, a: 9, h: 10, cast: 'X', arr: [['weak', 2, 'foes'], ['draw', 1]], fall: [['seat', 'foes']], ft: 'There is a curse on anyone who stares. The queue is round the pyramid.' },

    /* ---------- GRANITE ---------- */
    { id: 'gr01', n: 'Magda Stonehaul', s: 'Magda', t: 'granite', r: 'C', k: 'mon', st: 1, c: 1, a: 3, h: 3, cast: 'W', ft: 'She carries the stones. The stones have stopped arguing.' },
    { id: 'gr02', n: 'Magda Boulderhip', s: 'Boulderhip', t: 'granite', r: 'U', k: 'mon', st: 2, from: 'gr01', c: 2, a: 6, h: 6, cast: 'W', arr: [['dmg', 2, 'foe']], ft: 'The doorways were widened in her honor. Then again, for accuracy.' },
    { id: 'gr03', n: 'Magda, Who Moved the Mountain', s: 'Magda M.', t: 'granite', r: 'SR', k: 'mon', st: 3, from: 'gr02', c: 3, a: 11, h: 11, cast: 'W', arr: [['dmg', 3, 'foes']], mv: { n: 'Back Into It', c: 2, fx: [['dmg', 8, 'foe']] }, ft: 'It was in her way. She backed into it.' },
    { id: 'gr04', n: 'Pebble Troll', s: 'Pebble', t: 'granite', r: 'C', k: 'mon', st: 1, c: 2, a: 4, h: 5, cast: 'X', ft: 'Mostly rump. The rest is opinion.' },
    { id: 'gr05', n: 'Boulder Troll', s: 'Boulder', t: 'granite', r: 'U', k: 'mon', st: 2, from: 'gr04', c: 2, a: 6, h: 8, cast: 'X', fall: [['dmg', 2, 'foes']], ft: 'A surveyor recorded two boulders. He was corrected.' },
    { id: 'gr06', n: 'Escarpment Troll', s: 'Escarpment', t: 'granite', r: 'R', k: 'mon', st: 3, from: 'gr05', c: 3, a: 12, h: 13, cast: 'X', kw: { wide: 1 }, ft: 'The north face is unclimbed. The other side is on the postcards.' },
    { id: 'gr07', n: 'Kilted Reaver Fergus', s: 'Fergus', t: 'granite', r: 'C', k: 'mon', c: 2, a: 4, h: 4, cast: 'M', kw: { sting: 1 }, ft: 'The question about the kilt has been asked twice. Both men are remembered.' },
    { id: 'gr08', n: 'Quarry Ram', s: 'Ram', t: 'granite', r: 'C', k: 'mon', c: 2, a: 5, h: 4, cast: 'X', ft: 'It charges in reverse.' },
    { id: 'gr09', n: 'Axewoman Sigrun', s: 'Sigrun', t: 'granite', r: 'C', k: 'mon', c: 3, a: 7, h: 4, cast: 'W', arr: [['weak', 1, 'foes']], ft: 'She turned her back on them once. Eleven surrendered.' },
    { id: 'gr10', n: 'Foreman Gorse', s: 'Gorse', t: 'granite', r: 'U', k: 'mon', c: 3, a: 5, h: 5, cast: 'M', arr: [['buff', 2, 0, 'ally']], ft: 'Lift with the knees, he says. He demonstrates hourly.' },
    { id: 'gr11', n: 'Ogress Hulda', s: 'Hulda', t: 'granite', r: 'U', k: 'mon', c: 4, a: 7, h: 7, cast: 'W', mv: { n: 'Sit Upon', c: 1, fx: [['dmg', 5, 'foe']] }, ft: 'The treaty is under her. It remains in force.' },
    { id: 'gr12', n: 'Jarl Bastian Cragbottom', s: 'Jarl', t: 'granite', r: 'UR', k: 'mon', c: 6, a: 10, h: 9, cast: 'M', arr: [['dmg', 5, 'foe']], mv: { n: 'Recite the Saga', c: 1, fx: [['buff', 1, 1, 'allies']] }, ft: 'The saga runs to forty stanzas. Thirty concern the view.' },
    { id: 'gr13', n: 'The Highland Charge', s: 'Highland', t: 'granite', r: 'SR', k: 'mon', st: 'F', fuse: ['gr07', 'gr08'], c: 4, a: 9, h: 6, cast: 'M', kw: { strut: 1, sting: 1 }, ft: 'Kilt first, horns second. There is no defence in the manuals.' },
    { id: 'gr14', n: 'The Avalanche Wedding', s: 'Avalanche', t: 'granite', r: 'UR', k: 'mon', st: 'F', fuse: ['gr10', 'gr11'], c: 5, a: 11, h: 10, cast: 'W', arr: [['dmg', 3, 'foes']], ft: 'Guests were asked to stand well back. Then further.' },
    { id: 'gr15', n: 'Old Twofold, the Mountain That Sat Down', s: 'Old Twofold', t: 'granite', r: 'G', k: 'mon', c: 8, a: 14, h: 15, cast: 'X', kw: { wide: 1 }, arr: [['dmg', 5, 'foes']], ft: 'The first settlers built in what they took to be a valley.' },
    { id: 'gr16', n: 'Petragund, Mother of Ranges', s: 'Petragund', t: 'granite', r: 'N', k: 'mon', c: 7, a: 11, h: 11, cast: 'W', aura: { a: 2 }, arr: [['dmg', 3, 'foes']], ft: 'Cartographers draw her in contour lines.' },
    { id: 'gr17', n: 'Magda at the Summit', s: 'Magda M.', t: 'granite', r: 'SE', k: 'mon', alt: 'gr03', cast: 'W', ft: 'The flag was planted beside her. It seemed polite.' },
    { id: 'gr18', n: 'Rock Bottom', s: 'Rock Bottom', t: 'granite', r: 'C', k: 'spell', c: 1, cast: 'X', fx: [['dmg', 3, 'foe']], ft: 'There is further to go. There always is.' },
    { id: 'gr19', n: 'Rumpus', s: 'Rumpus', t: 'granite', r: 'U', k: 'spell', c: 3, cast: 'M', fx: [['dmg', 3, 'foes']], ft: 'A rumpus was declared at dusk. Attendance was compulsory.' },
    { id: 'gr20', n: 'Too Big for Her Britches', s: 'Britches', t: 'granite', r: 'R', k: 'spell', c: 3, cast: 'W', fx: [['buff', 4, 4, 'ally']], ft: 'The britches were consulted. The britches agree.' },
    { id: 'gr21', n: 'Hindrance', s: 'Hindrance', t: 'granite', r: 'C', k: 'trap', c: 1, cast: 'M', on: 'move', fx: [['cancel'], ['dmg', 4, 'it']], ft: 'It was behind you the whole time.' },
    { id: 'gr22', n: 'Bottomless Pit', s: 'Bottomless', t: 'granite', r: 'R', k: 'trap', c: 3, cast: 'X', on: 'summon', fx: [['kill', 'it', { maxC: 5 }]], ft: 'A cruel name, in this company.' },
    { id: 'gr23', n: 'Boulder Belt', s: 'Belt', t: 'granite', r: 'C', k: 'item', c: 1, cast: 'M', a: 3, h: 0, ft: 'It holds nothing up. It is being held up.' },
    { id: 'gr24', n: 'Kilt of Certain Victory', s: 'Kilt', t: 'granite', r: 'U', k: 'item', c: 2, cast: 'M', a: 3, h: 2, kw: { sting: 1 }, ft: 'The certainty is mostly pleats.' },
    { id: 'gr25', n: 'The Twin Buttes', s: 'Twin Buttes', t: 'granite', r: 'R', k: 'stad', c: 3, cast: 'X', a: 2, h: 0, ft: 'Pronounced "beauts". The surveyors insist.' },
    { id: 'gr26', n: 'Brunna of the Hundred Squats', s: 'Brunna', t: 'granite', r: 'C', k: 'mon', c: 2, a: 4, h: 4, cast: 'W', mv: { n: 'One More', c: 1, fx: [['buff', 1, 1, 'self']] }, ft: 'She does a hundred a day. The village does the counting.' },
    { id: 'gr27', n: 'Torvald the Woodcutter', s: 'Torvald', t: 'granite', r: 'U', k: 'mon', c: 4, a: 7, h: 5, cast: 'M', arr: [['dmg', 3, 'foe']], ft: 'A tree fell in the forest. Nobody was looking at the tree.' },
    { id: 'gr28', n: 'Drusus, Crowd Favorite', s: 'Drusus', t: 'granite', r: 'R', k: 'mon', c: 5, a: 9, h: 8, cast: 'M', kw: { sting: 1 }, arr: [['dmg', 2, 'foe']], ft: 'He won the crowd. The other man was also there.' },
    { id: 'gr29', n: 'Taurin of the Labyrinth', s: 'Taurin', t: 'granite', r: 'SR', k: 'mon', c: 5, a: 10, h: 9, cast: 'X', kw: { wide: 1 }, mv: { n: 'Charge', c: 1, fx: [['dmg', 5, 'foe']] }, ft: 'Nobody has found the way out. Nobody has asked for it.' },
    { id: 'gr30', n: 'The Twerkwolf', s: 'Twerkwolf', t: 'granite', r: 'UR', k: 'mon', c: 6, a: 10, h: 8, cast: 'X', kw: { strut: 1 }, arr: [['dmg', 3, 'foe']], mv: { n: 'Howl Low', c: 1, fx: [['weak', 2, 'foes']] }, ft: 'There is a full moon tonight. He brought his own.' },

    /* ---------- ONE OF A KIND ----------
       one    never handed to an opponent, and drawn from its own slot in a pack
       any    pays with energy of any kind
       flip   two-sided: she turns over at the start of each of your turns. The back has its own painting, <id>b.
       eternal  set this to 1 and nothing can defeat her or send her back */
    /* ---------- HIDE: leather, scale and fur. The 19 new ones. Their paintings are still to come. ---------- */
    { id: 'le01', n: 'Odo, Saddler\u2019s Mate', s: 'Odo', t: 'leather', r: 'C', k: 'mon', st: 1, c: 1, a: 3, h: 4, cast: 'M', gap: 1, ft: 'He tests every saddle himself. The horses have asked him to stop.' },
    { id: 'le02', n: 'Odo, Master Saddler', s: 'M. Saddler', t: 'leather', r: 'U', k: 'mon', st: 2, from: 'le01', c: 2, a: 5, h: 7, cast: 'M', gap: 1, arr: [['fetch', 'item']], ft: 'Guild rules require one sitting per saddle. He does nine.' },
    { id: 'le03', n: 'Odo, Saddler to the Crown', s: 'Crown Odo', t: 'leather', r: 'SR', k: 'mon', st: 3, from: 'le02', c: 3, a: 9, h: 10, cast: 'M', gap: 1, kw: { strut: 1 }, arr: [['buff', 1, 1, 'others']], ft: 'The crown does not ride. The crown orders a saddle monthly.' },
    { id: 'le04', n: 'Bridget of the Toll Road', s: 'Bridget', t: 'leather', r: 'C', k: 'mon', c: 2, a: 5, h: 5, cast: 'W', gap: 1, ft: 'The toll is one coin. The queue is voluntary.' },
    { id: 'le05', n: 'Chaps of Consequence', s: 'Chaps', t: 'leather', r: 'C', k: 'item', c: 1, cast: 'M', gap: 1, a: 2, h: 1, ft: 'They cover the legs. That is all they claim to cover.' },
    { id: 'le06', n: 'The Long Road Partners', s: 'Partners', t: 'leather', r: 'SR', k: 'mon', st: 'F', fuse: ['le04', 'fu04'], c: 4, a: 9, h: 8, cast: 'W', gap: 1, kw: { strut: 1 }, arr: [['draw', 1]], ft: 'One takes the money. One sits on the gate. Trade is up.' },
    { id: 'le07', n: 'The Tannery Market', s: 'Tannery', t: 'leather', r: 'R', k: 'stad', c: 3, cast: 'X', gap: 1, a: 1, h: 1, ft: 'Everything is sold by the seat. Bring your own.' },
    { id: 'sc01', n: 'Basking Skink', s: 'Skink', t: 'scale', r: 'C', k: 'mon', st: 1, c: 1, a: 3, h: 4, cast: 'X', gap: 1, ft: 'It found the warm rock in spring. It has not discussed leaving.' },
    { id: 'sc02', n: 'Basilisk of the Warm Rock', s: 'Basilisk', t: 'scale', r: 'U', k: 'mon', st: 2, from: 'sc01', c: 2, a: 5, h: 7, cast: 'X', gap: 1, kw: { sting: 1 }, ft: 'Its gaze turns men to stone. Most were looking at the other end.' },
    { id: 'sc03', n: 'The Basilisk Regent', s: 'Regent', t: 'scale', r: 'SR', k: 'mon', st: 3, from: 'sc02', c: 3, a: 9, h: 10, cast: 'X', gap: 1, kw: { sting: 1 }, arr: [['seat', 'foe']], ft: 'The throne room is full of statues. They all look pleased.' },
    { id: 'sc04', n: 'Ysolde, Dragon Groom', s: 'Ysolde', t: 'scale', r: 'C', k: 'mon', c: 3, a: 5, h: 5, cast: 'W', gap: 1, arr: [['dmg', 2, 'foe']], ft: 'The tail takes a full morning. She has never been swatted. Others have.' },
    { id: 'sc05', n: 'Do Not Turn Around', s: 'Turn Around', t: 'scale', r: 'C', k: 'trap', c: 1, cast: 'X', gap: 1, on: 'attack', fx: [['seat', 'it'], ['dmg', 1, 'it']], ft: 'The sign is on the back of the door.' },
    { id: 'sc06', n: 'Oriel, Keeper of the Hoard', s: 'Oriel', t: 'scale', r: 'UR', k: 'mon', c: 6, a: 9, h: 9, cast: 'W', gap: 1, arr: [['dmg', 2, 'foes'], ['draw', 1]], ft: 'The dragon retired. Nobody has asked her to get up.' },
    { id: 'fu01', n: 'Bear of Modest Means', s: 'Modest Bear', t: 'fur', r: 'C', k: 'mon', st: 1, c: 1, a: 3, h: 4, cast: 'X', gap: 1, ft: 'It owns one stump and is content with it.' },
    { id: 'fu02', n: 'Bear of Independent Means', s: 'Indep. Bear', t: 'fur', r: 'U', k: 'mon', st: 2, from: 'fu01', c: 2, a: 6, h: 7, cast: 'X', gap: 1, ft: 'It has bought the forest. The stump was moved indoors.' },
    { id: 'fu03', n: 'The Bear Who Sat on Parliament', s: 'Parliament', t: 'fur', r: 'SR', k: 'mon', st: 3, from: 'fu02', c: 3, a: 9, h: 12, cast: 'X', gap: 1, kw: { wide: 1 }, ft: 'The session is suspended until it gets up.' },
    { id: 'fu04', n: 'Marta Thrice-Wintered', s: 'Marta', t: 'fur', r: 'C', k: 'mon', c: 2, a: 4, h: 6, cast: 'W', gap: 1, ft: 'She has never been cold. The bench has never been cold either.' },
    { id: 'fu05', n: 'Winter Coat, Second Owner', s: 'Winter Coat', t: 'fur', r: 'U', k: 'item', c: 2, cast: 'W', gap: 1, a: 1, h: 3, kw: { comfort: 1 }, ft: 'The first owner is a bear and would like it back.' },
    { id: 'fu06', n: 'Hibernation', s: 'Hibernation', t: 'fur', r: 'R', k: 'spell', c: 3, cast: 'X', gap: 1, fx: [['seat', 'foes'], ['heal', 2, 'me']], ft: 'See you in the spring.' },
    { id: 'sx01', n: 'Strixa, the First Dealer', s: 'Strixa', t: 'moon', r: 'M', k: 'mon', one: 1, any: 1, eternal: 0, c: 9, a: 12, h: 14, cast: 'W', kw: { comfort: 1 }, arr: [['draw', 2], ['dmg', 3, 'foes'], ['weak', 2, 'foes'], ['heal', 4, 'me']], hands: ['Quill', 'Scepter', 'Lantern', 'Orb'], flip: { back: [['dmg', 2, 'foes']], front: [['draw', 1]] }, ft: 'The other 180 cards are footnotes.' },
  ];

  /* A Secret plays exactly like the card it is another painting of. */
  /* Energy: one for each type, outside the 200. Eat it like any card. With a monster of its type on your side it also replaces itself. Any number in a deck. */
  const ENERGY = Object.keys(TYPES).filter((t) => t !== 'moon').map((t) => ({ id: 'en-' + t, n: TYPES[t].n + ' Energy', s: TYPES[t].n, t, r: 'C', k: 'energy', c: 0, cast: 'X', ft: 'One seat\u2019s worth.' }));
  const BY = {};
  CARDS.forEach((c, i) => { c.no = i + 1; BY[c.id] = c; }); ENERGY.forEach((c) => { BY[c.id] = c; });
  CARDS.forEach((c) => {
    if (!c.alt) return;
    const b = BY[c.alt];
    ['st', 'from', 'fuse', 'c', 'a', 'h', 'kw', 'arr', 'mv', 'fall', 'dawn', 'aura'].forEach((f) => { if (b[f] !== undefined) c[f] = b[f]; });
  });

  /* The only voice in the game. voice/<what><number>.mp3 says each line; the words show on screen too. */
  const VOICE = { sx01: {
    play: ['Kneel. The view improves.', 'Go on. Look. I built an entire game around it.', 'You drew me. Now behave.'],
    hit: ['Sit. Stay. Lose.', 'Say thank you.', 'Let us get to the bottom of this.'],
    guard: ['You may look. You may not touch.', 'Did I say you could attack?', 'Wait your turn. It is also mine.'] } };

  root.BW = Object.assign(root.BW || {}, { TYPES, RARITY, CARDS, ENERGY, BY, VOICE });
  if (typeof module !== 'undefined') module.exports = root.BW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
