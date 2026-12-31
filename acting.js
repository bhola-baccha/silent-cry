// How words behave. Everything collapses inward or downward: this is someone breaking inside, never someone attacking.
// A word is readable the instant its beat lands; the feeling happens to it afterwards.
const ACT = {
  letters: (e, frames, ms, gap = 0, easing = 'cubic-bezier(.45,0,.75,.6)') => [...e.children].forEach((c, i, a) => c.animate(frames(i, a.length), { duration: ms, delay: gap * i, fill: 'both', easing })),
  whole: (e, frames, ms, easing = 'cubic-bezier(.4,0,.7,.7)') => e.animate(frames, { duration: ms, fill: 'both', easing }),
  settle: e => ACT.whole(e, [{ transform: 'scale(1.05)', opacity: .55 }, { transform: 'none', opacity: 1 }], 170, 'ease-out'), // a small breath out
  sink: e => ACT.whole(e, [{ transform: 'none' }, { transform: 'translateY(.13em) scaleY(.88)' }], 1100), // too heavy to stay up
  sag: e => ACT.letters(e, (i, n) => [{ transform: 'none' }, { transform: `translateY(${(.04 + Math.sin((i + .5) / n * Math.PI) * .2).toFixed(3)}em)` }], 1000), // the middle gives way
  shrink: e => ACT.whole(e, [{ transform: 'none', opacity: 1 }, { transform: 'scale(.72)', opacity: .8 }], 1000), // feeling small
  hollow: e => ACT.letters(e, () => [{ opacity: 1 }, { opacity: .18 }], 700, 70, 'ease-in'), // emptied, letter by letter
  cave: e => ACT.letters(e, (i, n) => [{ transform: 'none' }, { transform: `translateX(${((n - 1) / 2 - i) * .075}em) scaleY(${(1 - Math.abs(i - (n - 1) / 2) / n * .3).toFixed(3)})` }], 950), // folds in on itself
  tremble: e => ACT.letters(e, i => Array.from({ length: 13 }, (_, k) => ({ transform: `translate(${(Math.sin(i * 3 + k * 2.1) * .014).toFixed(4)}em,${(Math.cos(i * 2 + k * 2.7) * .016 + k * .006).toFixed(4)}em)` })), 1100, 0, 'linear'), // trying not to cry
  wait: e => ACT.letters(e, (i, n) => [{ transform: `translateX(${((n - 1) / 2 - i) * .1}em)` }, { transform: 'none' }], 1000, 0, 'linear'), // time stretching
  heart: e => ACT.whole(e, [{ transform: 'none' }, { transform: 'scale(1.05)', offset: .2 }, { transform: 'none', offset: .45 }, { transform: 'scale(1.025)', offset: .6 }, { transform: 'none' }], 700, 'ease-in-out'),
};
// Lines that melt the way the first WHY? does
const MELTS = new Set(['WHY?', 'AND STILL', 'ANYTHING', 'PLEASE']);
const ACTING = { 'ONE WORD': 'shrink', ACCHA: 'shrink', '7 HOURS AGO': 'wait', '“APNE PAAS RAKHO”': 'cave', RISHIKA: 'tremble', 'I LIKE YOU': 'heart', REPLIES: 'hollow',
  REACHING: 'wait', CLOSE: 'cave', SOMETHING: 'tremble', SENT: 'hollow', NOTHING: 'hollow', PRESSURISE: 'cave', SCREAM: 'tremble', YOU: 'heart', EARLY: 'sag', 'STAYED.': 'sink', HERE: 'sink' };
// Only these lines are seen leaving. They go under, slowly; everything else is simply gone.
const GOES_UNDER = new Set(['WHY?', 'AND STILL', 'PLEASE', 'NONE OF IT SENT', 'SO I SCREAM IN HERE', 'I’M RIGHT HERE']);
