/* MateCheck • The last square. Times are seconds into the orchestral master.
   Every chapter is also a valid entry point for a storybook reader. */
(function (root) {
  'use strict';
  const chapters = [
    [0, 'Prologue', 'Sixty-four lands', 'shore'],
    [16, 'Act I', 'The last defence', 'sunset'],
    [40, 'Act II', 'The king who never won', 'night'],
    [64, 'Act III', 'The wish', 'dawn'],
    [96, 'Epilogue', 'The sixty-fifth square', 'shadow']
  ].map(([at, label, title, art]) => ({at, label, title, art}));

  const cues = [
    [0, 'narrator', 'Every morning, the bells of Castle Ivory rang sixteen times.'],
    [5.4, 'narrator', 'Once for each of the friends who marched out together.'],
    [10.5, 'narrator', 'At dusk, they rang once for each who came home.'],

    [16, 'narrator', 'The Ivory King had never won a game.'],
    [20, 'queen', 'When we get back, you’re ringing the bells with me.'],
    [24.5, 'king', 'All sixteen, Seren?'],
    [27, 'queen', 'All sixteen. Now get behind me.'],
    [30.4, 'king', 'Seren, wait!'],
    [33, 'queen', 'Live, my king. Live, and play again.'],

    [40, 'narrator', 'That evening, one bell rang.'],
    [45, 'king', 'I used to think I wanted to hear them cheer my name.'],
    [51, 'king', 'I’d give up every victory just to hear that second bell.'],
    [57, 'king', 'Let me play it backwards. Let me bring them home.'],

    [64, 'heaven', 'And if the other king misses his friends, too?'],
    [69, 'king', 'Then give him the same wish.'],
    [74, 'heaven', 'So be it.'],
    [77, '', ''],
    [81.8, 'queen', 'My king? You called us back?'],
    [85.8, 'king', 'I was hoping you’d help me ring those bells.'],
    [90.6, 'narrator', 'The king took one step. A pawn rose in his place.'],

    [96, 'narrator', 'Beyond the board, a sixty-fifth square stirred.'],
    [100, 'shadow', 'Did you think only your friends would return?'],
    [104.3, 'shadow', 'Checkmate does not forget.'],
    [108, 'title', 'Rally the fallen. Bring them home.']
  ].map(([at, role, text]) => ({at, role, text}));

  const speakers = {narrator:'The storyteller', king:'Ivory King', queen:'Seren', heaven:'The Voice', shadow:'???', title:'Your reign begins'};
  function indexAt(list, time) {
    let i = list.length - 1;
    while (i > 0 && list[i].at > time) i--;
    return i;
  }
  const book = {duration:112, chapters, cues, speakers,
    chapterAt: t => indexAt(chapters,t), cueAt: t => indexAt(cues,t)};
  if (typeof module === 'object' && module.exports) module.exports = book;
  else root.MateCheckStory = book;
})(typeof window === 'object' ? window : globalThis);
