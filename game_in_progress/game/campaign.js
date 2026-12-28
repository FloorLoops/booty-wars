/* Booty Wars: the campaign. One battle per line. To add a battle, copy a line, change it, done.

   ch      chapter number, 1 to 5 (see CHAPTERS). Battles are played in the order they stand here.
   n       title                      foe    opponent's name          face   card id whose painting is their portrait
   deck    opponent's deck style: peach, bubble, pillow, steel, marble, granite, soft, firm, merger, lodge
   tier    how good their cards are, 1 (commons) to 5 (everything)
   ai      how well they play, 1 to 5
   life    their starting life (yours is always 30 unless you add  me: 25 )
   rules   optional house rules: buffet, sprung, thick, deal, head, dry, curtains, rivalry, closing, ceiling, open, bargain
   win     reward the first time: booty (coins), packs, card (a card id)
   boss    1 for a chapter boss
   before  story shown before the fight          after  story shown when you win

   A line with a mistake in it is left out and named under Settings, so one typo cannot break the rest. */
(function (root) {
  const CHAPTERS = [
    { n: 'The Cushion Marches', d: 'Soft country. Everything gives a little, then gives it back.', face: 'pi25' },
    { n: 'The Orchard Duchy', d: 'Nine hundred years of good breeding and better tailoring.', face: 'pe25' },
    { n: 'The Bubble Courts', d: 'A city on water, seen best from behind.', face: 'bu25' },
    { n: 'The Iron and the Stone', d: 'Two hard houses, one pass, no room to turn round.', face: 'st25' },
    { n: 'The Empty Seat', d: 'Somebody is going to have to sit down.', face: 'ma25' },
  ];

  const CAMPAIGN = [
    { ch: 1, n: 'A Bench Dispute', foe: 'Goodwife Plumrest', face: 'pi07', deck: 'pillow', tier: 1, ai: 1, life: 20, win: { booty: 60, packs: 1 }, before: 'The Great Seat has been empty since King Osbert stood up to stretch his legs and did not come back. You were hired to reupholster it. You sat down to test the springs, and the Seat accepted you. By evening five great houses had declared war. You stop at an inn to think, and you sit on the wrong bench.', after: 'Goodwife Plumrest concedes the bench for one night. She says the Grand Duchess rules these marches and will want to see whoever the Seat has chosen. She says it looking at your trousers.' },
    { ch: 1, n: 'The Doorway', foe: 'Dunstan the Doorman', face: 'pi04', deck: 'pillow', tier: 1, ai: 1, life: 24, win: { booty: 60, packs: 1 }, before: 'The road to the duchess runs through a gatehouse. The gatehouse has a doorway. The doorway has Dunstan. He is sorry about this, but he has been standing here since spring and is not certain he can still come out.', after: 'Dunstan steps aside. It takes several minutes and improves the light.' },
    { ch: 1, n: 'The Vow of Silence', foe: 'Mother Bolster', face: 'pi02', deck: 'pillow', tier: 1, ai: 2, life: 24, win: { booty: 70, packs: 1 }, before: 'The abbey offers beds to travelers and opinions to nobody. Mother Bolster considers your claim to the Seat in complete silence for an hour. Then she rolls up her sleeves.', after: 'She gives you a blessing and a cushion. The blessing is brief. The cushion has been through two sieges.' },
    { ch: 1, n: 'Old Money', foe: 'Baron Settee', face: 'pi10', deck: 'soft', tier: 1, ai: 2, life: 26, rules: ['ceiling'], win: { booty: 70, packs: 1 }, before: 'Baron Settee receives you in the low room, where every chair is deeper than it looks. He has outlasted four kings by offering them a seat. He offers you one.', after: 'You get up. The baron says nobody has done that before. He writes you a letter of introduction and asks whether you do home visits.' },
    { ch: 1, n: 'Three Hundred Cushions', boss: 1, foe: 'Grand Duchess Ottoma', face: 'pi12', deck: 'pillow', tier: 2, ai: 2, life: 32, win: { booty: 120, packs: 2, card: 'pi12' }, before: 'Three hundred cushions, and she is using all of them. The Grand Duchess has read your letter of introduction and is now sitting on it. If you want the Marches, she says, you will have to get it back.', after: 'The letter is recovered, flat. The Grand Duchess swears the Marches to you from where she is, since standing is not part of the oath. One house has sat down. Four are still on their feet.' },

    { ch: 2, n: 'The Cobbler\u2019s Condition', foe: 'The Peach Cobbler', face: 'pe07', deck: 'peach', tier: 2, ai: 2, life: 26, win: { booty: 80, packs: 1 }, before: 'Your boots give out at the orchard wall. The local cobbler will mend them on one condition, which is that you do not make the joke. You make the joke.', after: 'The boots are excellent. He has put the joke on the invoice as a separate item.' },
    { ch: 2, n: 'Something in the Harvest', foe: 'Stonefruit Satyr', face: 'pe05', deck: 'peach', tier: 2, ai: 2, life: 30, rules: ['buffet'], win: { booty: 80, packs: 1 }, before: 'Something has been sitting on the harvest. The villagers would like it moved, and would like to watch.', after: 'The satyr moves to the next orchard. Half the village goes with him.' },
    { ch: 2, n: 'A Fitting', foe: 'The Royal Tailor', face: 'pe10', deck: 'peach', tier: 2, ai: 3, life: 28, win: { booty: 90, packs: 1 }, before: 'You cannot meet the Contessa in those breeches. The Royal Tailor says so three times, once while kneeling. He will not release you until the fit is correct, and he has never seen a correct fit.', after: 'You leave in breeches that permit standing, sitting and nothing in between. He has kept the measurements. He says they are for the archive.' },
    { ch: 2, n: 'Second in Line', foe: 'Marchioness of Lower Hemming', face: 'pe11', deck: 'soft', tier: 2, ai: 3, life: 28, win: { booty: 90, packs: 1 }, before: 'The Marchioness of Lower Hemming has been second in line for the Contessa\u2019s favor for eleven years. She knows the view from second in line very well. She does not intend to be third.', after: 'She withdraws with such composure that your own side applauds. The road to the villa is open.' },
    { ch: 2, n: 'The Name Speaks for Itself', boss: 1, foe: 'Contessa Peachbottom', face: 'pe12', deck: 'peach', tier: 3, ai: 3, life: 34, win: { booty: 150, packs: 2, card: 'pe12' }, before: 'Nine hundred years of Peachbottoms look down from the gallery walls. All of them were painted leaving. The last of the line puts down her glass and turns round, slowly, so that you understand what you are fighting.', after: 'The Contessa signs. Her seal is a peach, pressed into warm wax, and the notary has to sit down. Two houses.' },

    { ch: 3, n: 'Exact Change', foe: 'Gondolier Bastiano', face: 'bu07', deck: 'bubble', tier: 2, ai: 3, life: 28, win: { booty: 100, packs: 1 }, before: 'The canal city can only be entered by boat, and the boats can only be entered backwards. Bastiano names a price. It is high. Then he turns to point at the tariff board, and you begin to see why people pay it.', after: 'He rows you in for nothing. The other passengers had already covered it.' },
    { ch: 3, n: 'Who Was That', foe: 'Fenna, the Unfollowed', face: 'bu05', deck: 'bubble', tier: 3, ai: 3, life: 28, rules: ['open'], win: { booty: 100, packs: 1 }, before: 'Your purse is gone. So is the thief, across a rope bridge, at a walk. Eleven guards are in pursuit and none of them is gaining.', after: 'You get the purse back. The guards ask which way she went. They know which way she went.' },
    { ch: 3, n: 'The Lunge', foe: 'Maestro Corvino', face: 'bu10', deck: 'bubble', tier: 3, ai: 3, life: 30, rules: ['sprung'], win: { booty: 110, packs: 1 }, before: 'The fencing school will vouch for you at court if you survive one lesson. The lesson is the lunge. Maestro Corvino demonstrates it. Then the class asks him to demonstrate it again.', after: 'You pass. The maestro says your footwork is poor but your foundation is remarkable. He writes \u2018foundation\u2019 and underlines it.' },
    { ch: 3, n: 'The Masked Ball', foe: 'Madame Effervesce', face: 'bu11', deck: 'lodge', tier: 3, ai: 4, life: 28, rules: ['curtains'], win: { booty: 110, packs: 1 }, before: 'Everyone at the ball is masked, so nobody can be recognized. Everybody recognizes everybody at once. Madame Effervesce has been asked to keep you on the dance floor until the tide turns.', after: 'The floor is yours and so is the tide table. Out past the lagoon a flagship is turning its stern to the city. It is being cheered.' },
    { ch: 3, n: 'Sixty Guns', boss: 1, foe: 'Rear Admiral Broadside', face: 'bu12', deck: 'bubble', tier: 4, ai: 4, life: 34, win: { booty: 180, packs: 2, card: 'bu12' }, before: 'The flagship has sixty guns, all of them at the back. The Rear Admiral commands from the rail, facing out to sea, and gives you the whole of her attention without turning her head.', after: 'The Admiral strikes her colors and keeps her rank. The fleet will sail behind you. They are used to it. Three houses.' },

    { ch: 4, n: 'Correct Lifting', foe: 'Foreman Gorse', face: 'gr10', deck: 'granite', tier: 3, ai: 4, life: 30, win: { booty: 120, packs: 1 }, before: 'The mountain road is closed. Foreman Gorse is moving a boulder off it, correctly, from the knees. He could have finished on Tuesday. There are now benches.', after: 'The boulder moves. The crowd goes home disappointed. Gorse tells you the garrison is over the pass, and that they do not get many visitors from the front.' },
    { ch: 4, n: 'The Question', foe: 'Kilted Reaver Fergus', face: 'gr07', deck: 'granite', tier: 3, ai: 4, life: 32, rules: ['rivalry'], win: { booty: 120, packs: 1 }, before: 'There is a question that everyone wants to ask Fergus about his kilt. You have been told not to ask it. It is a narrow path, he is ahead of you, and it is very steep.', after: 'You never asked. Fergus respects that and gives you his second-best kilt. It explains nothing.' },
    { ch: 4, n: 'Inspection', foe: 'Captain Ironcheek', face: 'st02', deck: 'steel', tier: 3, ai: 4, life: 32, win: { booty: 130, packs: 1 }, before: 'The garrison inspects all arrivals. Captain Ironcheek walks down the line once, slowly, and then the line asks him to walk back up it.', after: 'You pass inspection. The captain does too, by a wide margin, according to the minutes.' },
    { ch: 4, n: 'The Queue', foe: 'Armorer Hildegard', face: 'st07', deck: 'steel', tier: 4, ai: 4, life: 32, rules: ['thick'], win: { booty: 130, packs: 1 }, before: 'No one sees the General unarmoured. Hildegard will fit you herself, when she has finished with the four hundred knights ahead of you, all of whom are already wearing armor.', after: 'Your new plate fits perfectly and rings when you sit. She tells you the left side is an A. She will not say how she knows about the right.' },
    { ch: 4, n: 'Departures', boss: 1, foe: 'General Ursula Backplate', face: 'st12', deck: 'firm', tier: 4, ai: 4, life: 38, win: { booty: 220, packs: 2, card: 'st12' }, before: 'The General has never retreated. She has departed from eleven battlefields, and each time the enemy laid down their arms to watch. She tells you she will be departing shortly.', after: 'For the first time in her career, the General leaves second. Stone and iron swear together, to save on candles. Four houses down. The road to the capital is clear, and from it you can see a light on in the throne room.' },

    { ch: 5, n: 'Visiting Hours', foe: 'Galatine, the Masterpiece', face: 'ma03', deck: 'marble', tier: 4, ai: 4, life: 32, rules: ['closing'], win: { booty: 140, packs: 1 }, before: 'The capital keeps its statues between the gate and the palace. One plinth is empty. The guard says the exhibit stepped out in spring, and that she would like to see your ticket. The exhibit, that is.', after: 'Galatine returns to her plinth, for now, facing the other way. The queue quietly re-forms on that side.' },
    { ch: 5, n: 'Moonrise at Nine', foe: 'Count Alabast', face: 'ma06', deck: 'marble', tier: 4, ai: 4, life: 34, win: { booty: 140, packs: 1 }, before: 'The Count would like it known that he has nothing against you. He simply dines at nine, and it is five to. He asks whether you would mind describing his reflection first.', after: 'You describe it. He listens to the end, thanks you, and asks for the part about the coat-tails again.' },
    { ch: 5, n: 'The Rump Parliament', foe: 'Lady Contrapposto', face: 'ma10', deck: 'firm', tier: 4, ai: 5, life: 34, rules: ['rivalry'], win: { booty: 160, packs: 1 }, before: 'What is left of parliament meets in the east wing. It is called the Rump, after the historical precedent, and it sits for nineteen hours a day. Lady Contrapposto has the floor. She has shifted her weight once and carried two motions.', after: 'The motion to recognize you passes on a show of seats.' },
    { ch: 5, n: 'Your Employer', foe: 'The Upholsteress', face: 'pi11', deck: 'merger', tier: 5, ai: 5, life: 34, rules: ['dry', 'bargain'], win: { booty: 160, packs: 1 }, before: 'The light in the throne room is your employer. The Upholsteress has finished the job you left, and she would like to discuss why you sat on it. She has her shears with her.', after: 'She admits the springs are good. She also says that the King is back, that he is in the next room, and that he is asking who moved his cushion.' },
    { ch: 5, n: 'The King Who Stood Up', boss: 1, foe: 'King Osbert', face: 'ma12', deck: 'soft', tier: 5, ai: 5, life: 42, rules: ['deal'], win: { booty: 400, packs: 5, card: 'ma12' }, before: 'King Osbert is rested, stretched, and a year late. He says the Seat is his because it is warm. You explain why it is warm. The five houses move to the walls, which is where they put the good chairs.', after: 'King Osbert sits down on the second-best chair and says it is actually very comfortable. The Great Seat creaks, settles and takes your shape for good. The wars are over. Nobody stands for the anthem.' },
  ];

  /* ---------- nothing to edit below ---------- */
  const BW = root.BW || {}, bad = [], good = [];
  const num = (v, lo, hi) => typeof v === 'number' && v >= lo && v <= hi;
  CAMPAIGN.forEach((b, i) => {
    const why = [];
    if (!b || typeof b !== 'object') { bad.push(`Battle ${i + 1}: not a battle`); return; }
    if (!num(b.ch, 1, CHAPTERS.length)) why.push('ch must be 1 to ' + CHAPTERS.length);
    if (!b.n) why.push('needs a title n'); if (!b.foe) why.push('needs a foe');
    if (!BW.BY || !BW.BY[b.face]) why.push(`face "${b.face}" is not a card`);
    if (!BW.STYLES || !BW.STYLES[b.deck]) why.push(`deck "${b.deck}" is not a style`);
    if (!num(b.tier, 1, 5)) why.push('tier must be 1 to 5'); if (!num(b.ai, 1, 5)) why.push('ai must be 1 to 5');
    if (!num(b.life, 1, 200)) why.push('life must be a number'); if (b.me !== undefined && !num(b.me, 1, 200)) why.push('me must be a number');
    for (const r of b.rules || []) if (!BW.HOUSE || !BW.HOUSE[r]) why.push(`rule "${r}" is not known`);
    if (b.win && b.win.card && !BW.BY[b.win.card]) why.push(`win card "${b.win.card}" is not a card`);
    if (why.length) bad.push(`Battle ${i + 1}${b.n ? ' (' + b.n + ')' : ''}: ${why.join(', ')}`);
    else good.push({ ...b, id: b.id || b.n.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), rules: b.rules || [], win: b.win || {}, before: b.before || '', after: b.after || '' });
  });
  good.sort((a, b) => a.ch - b.ch);
  const seen = {}; for (const b of good) { while (seen[b.id]) b.id += '-2'; seen[b.id] = 1; }
  Object.assign(BW, { CHAPTERS, CAMPAIGN: good, CAMPAIGN_ERRORS: bad });
  root.BW = BW;
  if (typeof module !== 'undefined') module.exports = BW;
})(typeof globalThis !== 'undefined' ? globalThis : this);
