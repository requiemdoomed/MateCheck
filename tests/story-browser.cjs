// Optional integration test. Install Playwright and its Chromium, or set CHROME.
const {chromium} = require('playwright');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');
const url = process.env.MATECHECK_URL || pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME || undefined,args:['--disable-gpu']});
 try {
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[]; p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(16000);
  await p.goto(url);
  await p.click('#privacyOpen'); await p.click('#privacyToggle');
  await p.click('#playBtn');
  assert.ok(await p.isVisible('#storyPause'),'Pause missing');
  await p.waitForFunction(()=>MateCheck.theatre.music.currentTime>.15);
  assert.equal(await p.evaluate(()=>MateCheck.theatre.music.error),null);
  await p.click('#storyPause');
  const time=()=>p.evaluate(()=>MateCheck.theatre.time);
  let t=await time();await p.waitForTimeout(250);assert.equal(await time(),t);
  await p.click('#storyPause'); await p.waitForFunction(t=>MateCheck.theatre.time>t+.1,t);
  await p.click('#storyMode');
  await p.evaluate(()=>MateCheck.theatre.seek(15.2));
  await p.waitForFunction(()=>MateCheck.theatre.waiting);
  assert.ok(await time()<15.5);
  assert.ok(await p.evaluate(()=>MateCheck.theatre.music.paused));
  await p.click('#storyNextBtn');
  await p.waitForFunction(()=>MateCheck.theatre.time>16);
  await p.click('#storyMode');
  await p.click('#storyChapters');await p.click('[data-chapter="3"]');
  assert.equal(await p.innerText('#storyLine'),'And if the other king misses his friends, too?');
  await p.waitForFunction(()=>{
    const t=MateCheck.theatre;
    return !t.music.paused && !t.music.seeking && t.music.currentTime>=64 && Math.abs(t.music.currentTime-t.time)<.42;
  });
  await p.click('#storyMode'); await p.click('#storyNextBtn');
  await p.waitForFunction(()=>MateCheck.theatre.time>69.05);
  await p.keyboard.press('ArrowLeft');assert.match(await p.innerText('#storyLine'),/other king/);
  await p.click('#storySound'); assert.ok(await p.evaluate(()=>MateCheckSound.prefs.muted));
  assert.equal(await p.getAttribute('#landingSound','aria-pressed'),'false');
  await p.click('#storySound');
  await p.setViewportSize({width:375,height:667});
  await p.click('#storyChapters'); await p.click('[data-chapter="1"]');
  await p.click('#skipStoryBtn');await p.waitForSelector('#coach',{state:'visible'});
  assert.equal(await p.isVisible('#theatre'),false);
  await p.setViewportSize({width:1280,height:720});
  await p.evaluate(()=>MateCheckSound.writePref('tutorialDone',true));await p.reload();
  await p.click('#quickPlay');await p.waitForSelector('#newGameDialog[open]');await p.click('#newGameStart');
  await p.waitForFunction(()=>MateCheck.game.mode==='match');
  const pos=()=>p.evaluate(()=>MateCheck.game.pos.toString());
  // Simulate a browser that denies storage after starting a match.
  await p.evaluate(()=>{
    Storage.prototype.getItem=Storage.prototype.setItem=()=>{throw new Error('Storage disabled')};
    const g=MateCheck.game;
    g.play(g.pos.legalMoves([])[0],true);
  });
  await p.waitForFunction(()=>MateCheck.game.pos.history().length===2);
  const before=await pos();
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.click('#storyBtn');
  assert.ok(await p.evaluate(()=>MateCheck.theatre.reduce.matches));
  await p.keyboard.press('Escape');
  await p.waitForFunction(()=>MateCheck.game.mode==='match');assert.equal(await pos(),before);
  assert.equal(await p.evaluate(()=>MateCheck.game.pos.history().length),2);
  assert.deepEqual(errors,[]);console.log('Pause, chapters, manual reading, mute, phone skip, tutorial, quick play and match replay passed.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
