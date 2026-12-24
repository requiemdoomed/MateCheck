/*
 * MateCheck - the board you touch
 * Copyright (c) 2026 Swayam Shakya.
 * All rights reserved.
 * See LICENSE for usage and redistribution terms. */
(function (root) {
  'use strict';
  const E = root.MateCheckEngine;
  const $ = id => document.getElementById(id);
  const prefix = 'matecheck.';
  const consent = prefix + 'saving';
  const memory = new Map();
  const keys = ['settings', 'view', 'save', 'tutorialDone', 'musicVol', 'sfxVol', 'muted', 'narrator'];
  const dialog = $('privacyDialog');
  let enabled = false, problem = '';
  const unavailable = 'Browser storage is unavailable or full. Changes stay in this tab only.';
  const object = x => !!x && typeof x === 'object' && !Array.isArray(x);
  const count = x => Number.isSafeInteger(x) && x >= 0;

  function settings(x) {
    return object(x) && ['beginner','expert'].includes(x.level) && [1,-1].includes(x.side) &&
      typeof x.field === 'string' && Object.prototype.hasOwnProperty.call(E.BATTLEFIELDS,x.field) &&
      ['none','15+10','10+0','5+3','3+2'].includes(x.clock) && ['matecheck','revival'].includes(x.ending);
  }

  function times(t) {
    return object(t) && [1,-1].every(k => Number.isFinite(t[k]) && t[k] >= 0 && t[k] <= 3600000);
  }

  // Only accept the three known starting positions. Never load a custom board from storage.
  function savedGame(x) {
    if (!object(x) || x.v !== 2 || !settings(x.settings) || !Array.isArray(x.moves) ||
        x.moves.length > 200 || !object(x.stats)) return false;
    const stats = x.stats;
    if (!count(stats.hints) || !count(stats.takebacks) || ![1,-1].every(k => object(stats[k]) &&
        ['rallies','banished','recalls','seals'].every(field => count(stats[k][field])))) return false;
    const c = x.clock;
    if (x.settings.clock === 'none' ? c !== null : !object(c) || !times(c.left) ||
        !Array.isArray(c.hist) || c.hist.length !== x.moves.length + 1 || !c.hist.every(times)) return false;
    const pos = E.newGame(x.settings.field);
    if (x.start !== pos.toString()) return false;
    for (const move of x.moves) {
      if (!Number.isInteger(move) || pos.outcome().over || !pos.legalMoves([]).includes(move)) return false;
      pos.make(move);
    }
    return !pos.outcome().over;
  }

  function valid(key, x) {
    switch (key) {
      case 'musicVol': case 'sfxVol': return Number.isFinite(x) && x >= 0 && x <= 1;
      case 'muted': case 'tutorialDone': case 'narrator': return typeof x === 'boolean';
      case 'settings': return settings(x);
      case 'view': return object(x) && ['ghosts','coords','autoRally'].every(k => typeof x[k] === 'boolean');
      case 'save': return x === null || savedGame(x);
      default: return false;
    }
  }

  function restore() {
    for (const key of keys) {
      if (memory.has(key)) continue;
      const raw = localStorage.getItem(prefix + key);
      if (raw === null || raw.length > (key === 'save' ? 32768 : 512)) continue;
      try {
        const x = JSON.parse(raw);
        if (valid(key, x)) memory.set(key, raw);
      } catch (_) { /* Ignore an unreadable entry without discarding unrelated settings. */ }
    }
  }

  function readPref(key, fallback) {
    return memory.has(key) ? JSON.parse(memory.get(key)) : fallback;
  }
  function persist(key, raw) {
    if (raw === 'null') localStorage.removeItem(prefix + key);
    else localStorage.setItem(prefix + key, raw);
  }
  function writePref(key, value) {
    if (!keys.includes(key)) return;
    const raw = JSON.stringify(value);
    memory.set(key, raw);
    if (!enabled) return;
    try {
      if (localStorage.getItem(consent) === 'yes') persist(key, raw);
      else { enabled = false; paint(); }
    } catch (_) {
      enabled = false;
      problem = unavailable;
      paint();
    }
  }
  try {
    if (localStorage.getItem(consent) === 'yes') {
      restore();
      enabled = true;
    }
  } catch (_) { problem = unavailable; }
  root.MateCheckPrivacy = Object.freeze({readPref, writePref});

  function paint() {
    let existing = false;
    if (dialog.open) {
      try { existing = keys.some(key => localStorage.getItem(prefix + key) !== null); }
      catch (_) { problem = unavailable; }
    }
    $('saveState').textContent = enabled ? 'Saving on' : 'Temporary play';
    $('saveAction').textContent = enabled ? 'Manage' : 'Save on this device';
    $('privacyMode').textContent = enabled ? 'Saving on this device' : 'Temporary play';
    $('privacyMessage').textContent = problem || (enabled
      ? 'Turning saving off leaves existing data in place. You can erase it below.'
      : existing ? (memory.has('save')
        ? 'Saving will replace the previous match with this session’s progress.'
        : 'Enable saving to use your earlier data. This page will reload.')
      : 'Your progress disappears when you reload or close this tab.');
    $('privacyToggle').textContent = enabled ? 'Stop saving' : 'Enable saving';
    $('privacyDone').textContent = enabled ? 'Done' : 'Keep temporary';
    $('privacyErase').hidden = !existing && !enabled && !problem;
  }
  function confirmErase(on) {
    $('privacyChoices').hidden = on;
    $('privacyConfirm').hidden = !on;
    if (on) $('privacyCancel').focus();
  }
  for (const id of ['privacyOpen','privacyFooter','saveChoice']) {
    $(id).addEventListener('click', () => {
      confirmErase(false);
      dialog.showModal();
      paint();
    });
  }
  $('privacyToggle').addEventListener('click', () => {
    problem = '';
    try {
      if (enabled) {
        localStorage.removeItem(consent);
        enabled = false;
      } else {
        const reload = !memory.has('save') && keys.some(key => localStorage.getItem(prefix + key) !== null);
        localStorage.setItem(consent,'yes');
        for (const [key,raw] of memory) persist(key,raw);
        enabled = true;
        if (reload) { location.reload(); return; }
      }
      const resume = $('resumeBtn');
      if (root.MateCheck) resume.hidden = !root.MateCheck.game.hasSave();
      paint();
      dialog.close();
    } catch (_) {
      if (!enabled) {
        try { localStorage.removeItem(consent); } catch (_) {}
      }
      problem = enabled ? 'The browser could not turn saving off. Check your site data settings.' : unavailable;
      paint();
    }
  });
  $('privacyErase').addEventListener('click', () => confirmErase(true));
  $('privacyCancel').addEventListener('click', () => { confirmErase(false); $('privacyErase').focus(); });
  $('privacyDelete').addEventListener('click', () => {
    try {
      localStorage.removeItem(consent);
      enabled = false;
      for (const key of keys) localStorage.removeItem(prefix + key);
      memory.clear();
      location.reload();
    } catch (_) {
      confirmErase(false);
      problem = 'Could not erase all saved data. Check your browser’s site data settings.';
      paint();
    }
  });
  root.addEventListener('storage', event => {
    if (event.key === null || (event.key === consent && event.newValue !== 'yes')) {
      enabled = false;
      paint();
    }
  });
  paint();
})(window);
