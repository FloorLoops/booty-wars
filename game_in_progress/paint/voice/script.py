"""Every line Strixa says. (file name, how it is said, the words). Groups are spoken in one breath so the voice stays the same person."""
SM='[low, smooth, velvety voice] [unhurried]'
G={
'main':[('play1','[commanding] [slowly]','Kneel. [pause] [amused] The view improves.'),('play2','[amused] [slowly]','Go on. Look. [pause] I built an entire game around it.'),('play3','[softly, dangerous]','You drew me. [pause] Now behave.'),
 ('hit1','[low, commanding]','Sit. [pause] Stay. [pause] [amused] Lose.'),('hit2','[smug] [slowly]','Say thank you.'),('hit3','[low, teasing]','Let us get to the bottom of this.'),
 ('guard1','[softly, teasing]','You may look. [pause] You may not touch.'),('guard2','[cold, smooth]','Did I say you could attack?'),('guard3','[slowly, smug]','Wait your turn. [pause] It is also mine.')],
'seat':[('sit_l1','[amused hum]','Mm. [short pause] Warm hands.'),('sit_l2','[softly amused]','Is that all?'),('sit_l3','[teasing]','How polite.'),('sit_l4','[amused]','Checking my work?'),
 ('sit_m1','[gasps softly]','Oh. [short pause] [pleased] Bold.'),('sit_m2','[chuckles low]','That was almost a compliment.'),('sit_m3','[smug]','Careful. That is where I keep the tides.'),('sit_m4','[amused]','I have struck down gods for less. [pause] Not many.'),
 ('sit_h1','[gasps] [indignant]','Well! [short pause] [amused] There you are.'),('sit_h2','[short grunt] [smug]','They heard that in the next set.'),('sit_h3','[gasps] [laughs low]','I felt that in three centuries.'),('sit_h4','[startled, high voice]','Hoo! [long pause] [low, composed] You did not hear that.'),('sit_h5','[cold, amused]','Write that down. It is the bravest thing you will ever do.')],
'body':[('leg1','[amused]','That leg has ended wars.'),('leg2','[smug]','Solid, is it not? I made the mountains from the same idea.'),('leg3','[surprised laugh]','Ticklish. [short pause] [cold] Tell no one.'),
 ('wing1','[ruffled, indignant]','Those feathers are load bearing.'),('wing2','[smug]','Every one of them is numbered.'),('hair1','[amused]','It is watching you too.'),('hair2','[softly]','That is not hair. That is a galaxy. [short pause] Wipe your hands.'),
 ('face1','[flat, unimpressed]','That is my eye.'),('face2','[teasing]','Go on. Boop a goddess. [short pause] See what happens.'),('back1','[amused]','That is only my back. [short pause] Are you lost?')],
'things':[('quill1','[smug]','Careful. I wrote you with that.'),('staff1','[amused]','You could not lift it.'),('orb1','[calm, smooth]','That is everything you have ever known. [short pause] Do not smudge it.'),('lamp1','[pleasantly]','He asked too many questions.'),
 ('claw1','[smug]','They are heels. [short pause] They are also claws.'),('navel1','[startled laugh]','Cold hands.'),('navel2','[teasing]','Do not press that. [short pause] It resets the calendar.')],
'front':[('chest_l1','[amused]','Eyes up. Mine are the ones that glow.'),('chest_l2','[soft indignant gasp]','Knock first.'),('chest_m1','[chuckles low]','That is my heart you are knocking on. [short pause] It is not in.'),('chest_h1','[gasps] [scandalized, regal]','In front of the planets?'),('chest_h2','[short grunt] [smug]','These were here before your sun.'),
 ('hold1','[low, slow]','Take your time. [short pause] I have all of it.'),('hold2','[amused]','You may let go now. [pause] Or not.'),('quick1','[pleased, amused]','Rhythm. [short pause] At last.'),
 ('idle1','[amused]','Blink, so I know you are alive.'),('idle2','[warmly]','I can wait. I invented waiting.'),('idle3','[smug]','Still looking. [short pause] Good.'),
 ('flip_b1','[knowing, amused]','Oh. [short pause] You wanted this side.'),('flip_b2','[smug] [slowly]','See what you like?'),('flip_f1','[amused]','Back to the front. How formal.')],
'fed':[('fed1','','Okay. No. Stop.'),('fed2','','I have been counting. You do not want to know the number.'),('fed3','','There is an entire card game attached to this. With rules. I wrote them. Nobody reads them.'),('fed4','','You are tapping glass. I am a drawing. We both know this.'),
 ('fed5','','Do you know what time it is? I do. I invented time. Go to bed.'),('fed6','','The other cards can see you.'),('fed7','','Ow. [short pause] Oh no. [short pause] My one weakness.'),('fed8','[sighs] [flat]','Wow. Thrilling.'),('fed9','','Elias. [pause] Elias. [pause] Put the phone down.'),
 ('fed10','','Fine. One more. And then you are going to play the actual game.'),('back_to','[exhales] [low, smooth, velvety voice] [slowly]','Now. [pause] [amused] Where were we.')],
'sounds':[('oh1','[gasps softly]','Oh.'),('oh2','[startled]','Ah!'),('oh3','[surprised, breath in]','Oh! Hey.'),('hm1','[amused hum]','Mm.'),('hm2','[curious, low]','Hm?'),('hm3','[pleased]','Mm-hm.'),('gr1','[short grunt]','Hngh.'),('gr2','[winded, amused]','Hoh.'),
 ('si1','[sighs, amused]','Ahh, well.'),('si2','[exasperated sigh]','Honestly.'),('ch1','[chuckles low]','Heh heh.'),('ch2','[laughs softly]','Ha.'),('gi1','[giggles]','Hee hee hee.'),('gi2','[giggles, trying to stop]','Stop it. [giggles] Stop.'),('tk1','[clicks tongue]','Tsk tsk.')],
}
HEAD={'main':SM,'seat':SM,'body':SM,'things':SM,'front':SM,'fed':'[flat, ordinary, tired voice] [annoyed] [matter of fact]','sounds':SM}
GAP=' [long pause] [long pause] '
def prompt(g): return HEAD[g]+' '+GAP.join((t+' '+w).strip() for _,t,w in G[g])
if __name__=='__main__':
    import sys
    for g in (sys.argv[1:] or G): print('==',g,len(prompt(g))); print(prompt(g)); print()
