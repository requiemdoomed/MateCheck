// Run with node tests/story.test.js from the project root.
const assert = require('node:assert/strict');
assert.ok(require('fs').existsSync(__dirname+'/../assets/js/story.js'), 'No navigable chapter script');
const show = require('../assets/js/story.js');
assert.equal(show.chapterAt(-1),0);
for(const [i,t] of [0,16,40,64,96].entries()){
  assert.equal(show.chapterAt(t), i);
  if(i) assert.equal(show.chapterAt(t-.001),i-1);
  assert.equal(show.cues[show.cueAt(t)].at,t);
}
assert.equal(show.chapterAt(112),4);
assert.equal(show.cueAt(-1),0);
assert.equal(show.cueAt(112),show.cues.length-1);
show.cues.forEach(({at,text},i)=>{
  assert.equal(show.cueAt(at),i);
  if(i) assert.equal(show.cueAt(at-.001),i-1);
  const end=show.cues[i+1]?.at ?? show.duration;
  assert.ok(end-at>=2 && text.length/(end-at)<20, 'unreadable caption at '+at);
});
console.log('Chapter and subtitle boundaries verified.');
