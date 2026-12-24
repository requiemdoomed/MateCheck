// Run with the same Playwright setup as story-browser.cjs.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const url = process.env.MATECHECK_URL || pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href;
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROME || undefined, args:['--disable-gpu']});
  try {
    const p = await browser.newPage();
    p.setDefaultTimeout(8000);
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    p.on('console', m => { if(m.type()==='error') errors.push(m.text()); });
    await p.goto(url);
    assert.equal(await p.locator('#privacyOpen').count(), 1);
    assert.equal(await p.locator('#playbill').count(), 0);
    assert.equal(await p.evaluate(()=>typeof window.MateCheckPrivacy),'object');
    await p.click('#landingSound');
    assert.deepEqual(await p.evaluate(()=>[localStorage.length,document.cookie]),[0,'']);
    await p.click('#privacyOpen');
    await p.click('#privacyToggle');
    assert.equal(await p.evaluate(()=>localStorage['matecheck.muted']),'true');
    await p.reload();
    assert.equal(await p.getAttribute('#landingSound','aria-pressed'),'false');
    await p.evaluate(()=>{
      localStorage.setItem('other-app','keep');
      localStorage.setItem('matecheck.settings','{"field":"unknown","side":"bad"}');
      localStorage.setItem('matecheck.musicVol','-20');
      localStorage.setItem('matecheck.save','{"v":2,"start":"nonsense","moves":[1]}');
      localStorage.setItem('matecheck.view','{');
    });
    await p.reload();
    assert.deepEqual(await p.evaluate(()=>[MateCheck.game.settings.field,MateCheckSound.prefs.music,MateCheck.game.view.coords,MateCheck.game.hasSave()]),['last-stand',.7,true,false]);
    await p.click('#saveChoice'); await p.click('#privacyToggle');
    await p.click('#landingSound');
    assert.equal(await p.evaluate(()=>localStorage['matecheck.muted']),'true');
    await p.reload();
    assert.equal(await p.getAttribute('#landingSound','aria-pressed'),'true');
    await p.click('#privacyFooter'); await p.click('#privacyErase'); await p.click('#privacyCancel');
    assert.equal(await p.evaluate(()=>localStorage['matecheck.muted']),'true');
    await p.click('#privacyErase');
    await Promise.all([p.waitForEvent('load'),p.click('#privacyDelete')]);
    assert.deepEqual(await p.evaluate(()=>Object.entries(localStorage)),[['other-app','keep']]);
    await p.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}}));
    await p.reload();
    await p.click('#privacyOpen'); await p.click('#privacyToggle');
    assert.match(await p.innerText('#privacyMessage'), /unavailable|blocked/i);
    await p.click('#privacyDone'); await p.click('#quickPlay');
    await p.waitForSelector('#coach');
    assert.deepEqual(errors,[]);
    console.log('Temporary mode, consent, malformed preferences, revocation, erasure and denied storage passed.');
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
