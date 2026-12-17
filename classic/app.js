import { evaluate, bestPartition, MAX_WEIGHINGS } from './engine.js';
import { objectArt as renderObjectArt } from './art.js';
import { dateKey, nextResetAt, previousDateKey, formatDailyDate, generateDaily } from './daily.js';
import { readProgress, writeProgress, serializeRun, restoreRun, recordCompletion, getStats, shouldAdoptRun, PROGRESS_KEY } from './progress.js';
import { attachDrag } from './drag.js';

const $ = (id) => document.getElementById(id);
const objectArt = (name) => renderObjectArt(name, 'object-art');
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let storage;
try { storage = localStorage; } catch { storage = { getItem: () => null, setItem: () => { throw new Error('Storage unavailable'); } }; }
let progress = readProgress(storage);
let state, weighingTimer, toastTimer, drag;
let feedbackAttempt = null;
let generation = 0;
let warnedAboutStorage = false;
let resetAt = nextResetAt();

// Tiltally uses a tiny original, synthesised soundtrack: no audio file or extra dependency.
// Modern browsers require a click, tap, drag or keyboard action before starting audio.
const AUDIO_SETTINGS_KEY = 'tiltally-audio-v2';
const defaultAudioSettings = {music: true, effects: true, volume: 45};
let audioSettings = {...defaultAudioSettings};
try {
  const previous = storage.getItem(AUDIO_SETTINGS_KEY);
  if (previous) {
    const saved = JSON.parse(previous);
    if (typeof saved.music === 'boolean') audioSettings.music = saved.music;
    if (typeof saved.effects === 'boolean') audioSettings.effects = saved.effects;
    if (Number.isFinite(saved.volume)) audioSettings.volume = Math.max(0, Math.min(100, saved.volume));
  } else if ((storage.getItem('balance-sound') ?? storage.getItem('balance-draft-sound')) === 'off') {
    // Respect the original sound-off preference when upgrading existing players.
    audioSettings.music = false;
    audioSettings.effects = false;
  }
} catch { /* Sound settings are optional when storage is unavailable. */ }

let audioContext = null;
let masterBus = null;
let musicBus = null;
let effectsBus = null;
let musicInterval = null;
let musicStep = 0;

function makeAudioContext() {
  if (audioContext) return audioContext;
  const AudioCtor = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtor) return null;
  try {
    audioContext = new AudioCtor();
    masterBus = audioContext.createGain();
    musicBus = audioContext.createGain();
    effectsBus = audioContext.createGain();
    masterBus.gain.value = audioSettings.volume / 100;
    musicBus.gain.value = 0;
    effectsBus.gain.value = 1;
    musicBus.connect(masterBus);
    effectsBus.connect(masterBus);
    masterBus.connect(audioContext.destination);
    return audioContext;
  } catch { return null; }
}

function playTone(frequency, duration = .12, volume = .045, delay = 0, type = 'sine', bus = 'effects') {
  if (bus === 'music' ? !audioSettings.music : !audioSettings.effects) return;
  const ctx = makeAudioContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + Math.max(0, delay);
    const end = start + Math.max(.05, duration);
    const oscillator = ctx.createOscillator();
    const envelope = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(Math.max(.0002, volume), start + Math.min(.05, duration * .18));
    envelope.gain.exponentialRampToValueAtTime(.0001, end);
    oscillator.connect(envelope);
    envelope.connect(bus === 'music' ? musicBus : effectsBus);
    oscillator.onended = () => { oscillator.disconnect(); envelope.disconnect(); };
    oscillator.start(start);
    oscillator.stop(end + .025);
  } catch { /* Audio never prevents gameplay. */ }
}

// Four gentle chords, played as a slow, original ambient pattern.
const MUSIC_CHORDS = [
  [261.63, 329.63, 392.00], // C
  [220.00, 261.63, 329.63], // Am
  [174.61, 220.00, 261.63], // F
  [196.00, 246.94, 293.66], // G
];
const MUSIC_ARPEGGIO = [0, 2, 1, 2, 0, 1, 2, 1];

function playMusicStep() {
  if (!audioContext || audioContext.state !== 'running' || document.hidden || !audioSettings.music) return;
  const step = musicStep++;
  const beat = step % 8;
  const chord = MUSIC_CHORDS[Math.floor(step / 8) % MUSIC_CHORDS.length];
  if (beat === 0) {
    playTone(chord[0] / 2, 2.4, .018, 0, 'sine', 'music');
    playTone(chord[2] / 2, 1.75, .008, .07, 'triangle', 'music');
  }
  if (beat % 2 === 0) {
    playTone(chord[MUSIC_ARPEGGIO[beat]], .60, .011, .025, 'sine', 'music');
  }
}

function stopMusic() {
  if (musicInterval !== null) { clearInterval(musicInterval); musicInterval = null; }
  if (audioContext && musicBus) musicBus.gain.setTargetAtTime(0, audioContext.currentTime, .055);
}

function startMusic() {
  if (!audioContext || audioContext.state !== 'running' || document.hidden || !audioSettings.music) return;
  musicBus.gain.setTargetAtTime(1, audioContext.currentTime, .22);
  if (musicInterval !== null) return;
  playMusicStep();
  musicInterval = setInterval(playMusicStep, 510);
}

function unlockAudioFromGesture() {
  if (!audioSettings.music && !audioSettings.effects) return;
  const ctx = makeAudioContext();
  if (!ctx) return;
  if (ctx.state === 'running') { startMusic(); return; }
  // This call happens synchronously inside a real user gesture (autoplay policy).
  ctx.resume().then(startMusic).catch(() => {});
}

function saveAudioSettings() {
  try { storage.setItem(AUDIO_SETTINGS_KEY, JSON.stringify(audioSettings)); } catch {}
}

function syncAudioSettings() {
  const anySound = audioSettings.music || audioSettings.effects;
  $('sound-button').setAttribute('aria-label', anySound ? 'Sound settings' : 'Sound settings (muted)');
  $('sound-button').setAttribute('aria-haspopup', 'dialog');
  $('sound-button').removeAttribute('aria-pressed');
  $('sound-button').innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>${anySound ? '<path d="M15 8c2 2 2 6 0 8m3-11c4 4 4 10 0 14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>' : '<path d="m16 9 5 6m0-6-5 6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/>'}</svg>`;
  for (const [id, enabled] of [['music-toggle', audioSettings.music], ['effects-toggle', audioSettings.effects]]) {
    $(id).textContent = enabled ? 'On' : 'Off';
    $(id).setAttribute('aria-pressed', String(enabled));
  }
  $('sound-volume').value = String(audioSettings.volume);
  $('sound-volume-value').textContent = `${audioSettings.volume}%`;
  if (audioContext) masterBus.gain.setTargetAtTime(audioSettings.volume / 100, audioContext.currentTime, .03);
  if (!audioSettings.music) stopMusic();
  else if (audioContext && audioContext.state === 'running') startMusic();
}

function sound(kind) {
  if (!audioSettings.effects) return;
  // Each action has a distinct, quiet tactile cue.
  switch (kind) {
    case 'place':
      playTone(440, .065, .038); playTone(660, .095, .025, .035); break;
    case 'weigh':
      [190, 225, 270].forEach((f, i) => playTone(f, .18, .038, i * .14, 'triangle')); break;
    case 'miss':
      playTone(250, .18, .038); playTone(195, .22, .028, .10); break;
    case 'win':
      [523.25, 659.25, 783.99, 1046.50].forEach((f, i) => playTone(f, .35, .050, i * .09)); break;
    case 'clear':
      playTone(340, .12, .028, 0, 'triangle'); break;
    case 'restore':
      playTone(470, .06, .026); playTone(365, .09, .018, .055); break;
    case 'tap':
      playTone(520, .05, .018); break;
    case 'copy':
      playTone(660, .07, .02); playTone(880, .09, .02, .055); break;
  }
}

const round = () => state.puzzle.rounds[state.roundIndex];
const editable = () => !!state && ['arrange', 'feedback'].includes(state.phase);
const formatWeight = (g) => g >= 1000 ? `${Number((g / 1000).toFixed(2))} kg` : `${g} g`;
const direction = (result) => result.heavier ? `${result.heavier === 'left' ? 'Left' : 'Right'} side heavier` : 'Perfectly balanced';
const difference = (result) => `${(result.imbalance * 100).toFixed(1).replace(/\.0$/, '')}% out of balance`;
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3300);
}
function refreshProgress() {
  const latest = readProgress(storage);
  // Keep an in-memory completion usable when storage is disabled or full.
  progress = {schema:1, runs:{...progress.runs, ...latest.runs}, completions:{...progress.completions, ...latest.completions}};
}
function adoptSavedRun(announce = false) {
  if (!state || state.mode !== 'daily') return false;
  const saved = restoreRun(progress.runs[state.puzzle.key], state.puzzle.key);
  if (!shouldAdoptRun(state, saved)) return false;
  cancelPending();
  state = saved;
  const completed = progress.completions[state.puzzle.key];
  if (completed || state.phase === 'finished') {
    if (completed) state.results = completed.results;
    state.phase = 'finished'; state.roundIndex = 2;
    showFinish(false);
  } else {
    const settling = state.phase === 'weighing';
    mountRound();
    if (settling) settleWeighing(false);
  }
  if (announce) toast('Your latest progress from another tab is ready.');
  return true;
}
function persist() {
  if (state.mode !== 'daily') return;
  refreshProgress();
  if (adoptSavedRun(true)) return;
  const saved = serializeRun(state);
  if (!saved) return;
  progress.runs[state.puzzle.key] = saved;
  const keep = new Set(Object.keys(progress.runs).sort().slice(-8).concat(state.puzzle.key));
  for (const key of Object.keys(progress.runs)) if (!keep.has(key)) delete progress.runs[key];
  if (!writeProgress(storage, progress) && !warnedAboutStorage) {
    warnedAboutStorage = true;
    $('save-status').textContent = 'Saving is unavailable in this browser. Keep this tab open to finish.';
    toast('Your browser cannot save progress. Keep this tab open.');
  }
}
function recordDaily() {
  if (state.mode !== 'daily' || state.results.length !== 3) return;
  refreshProgress();
  recordCompletion(progress, state.puzzle, state.results, new Date().toISOString());
}
function setFeedback(title, copy, kind = '', score = null) {
  $('feedback').className = `feedback${kind ? ` is-${kind}` : ''}`;
  $('feedback-title').textContent = title;
  $('feedback-copy').textContent = copy;
  $('feedback-mark').textContent = kind === 'good' ? '✓' : kind === 'miss' ? '!' : kind === 'weighing' ? '⋯' : '✦';
  $('feedback-score').innerHTML = score === null ? '' : `${score}<small> / 100</small>`;
}
function tilt(result = null) {
  $('scale-scene').dataset.result = !result ? 'idle' : result.balanced ? 'balanced' : result.heavier;
  const angle = result ? (result.heavier === 'right' ? 1 : -1) * Math.min(12.5, result.imbalance * 46) : 0;
  const rad = angle * Math.PI / 180;
  const dx = 228 * (1 - Math.cos(rad));
  const dy = 228 * Math.sin(rad);
  $('scale-beam').style.transform = `rotate(${angle}deg)`;
  $('left-assembly').style.transform = `translate(${dx}px,${-dy}px)`;
  $('right-assembly').style.transform = `translate(${-dx}px,${dy}px)`;
  $('left-pan').style.left = `${(172 + dx) / 8}%`;
  $('right-pan').style.left = `${(628 - dx) / 8}%`;
  $('left-pan').style.top = `${(126 - dy) / 3.7}%`;
  $('right-pan').style.top = `${(126 + dy) / 3.7}%`;
}
function burst() {
  if (reducedMotion.matches) return;
  const colors = ['#a6ce6c','#e9a18c','#b4a1d3','#f2ce78','#6c9e87'];
  $('celebration').innerHTML = Array.from({length:24}, (_, i) => `<i class="confetti" style="background:${colors[i % colors.length]};--x:${Math.sin(i * 2.4) * (100 + i * 4)}px;--y:${-40 + Math.cos(i * 1.7) * 100}px;--r:${i * 49}deg;animation-delay:${i % 5 * 20}ms"></i>`).join('');
}
function updateToolbar() {
  $('daily-number').textContent = `DAILY #${state.puzzle.number}`;
  $('daily-date').textContent = formatDailyDate(state.puzzle.key).replace(/\s\d{4}$/, '');
  $('daily-date').setAttribute('aria-label', formatDailyDate(state.puzzle.key));
  $('round-label').textContent = `Round ${state.roundIndex + 1} of 3`;
  $('round-dots').innerHTML = state.puzzle.rounds.map((r, i) => `<span class="round-dot ${i < state.roundIndex ? 'done' : i === state.roundIndex ? 'current' : ''}" aria-label="Round ${i+1}${i < state.roundIndex ? ' complete' : i === state.roundIndex ? ' current' : ''}"></span>`).join('');
  if (!warnedAboutStorage) $('save-status').textContent = 'Your daily progress saves on this device.';
  updateClock();
}
function buildShelf() {
  $('object-shelf').innerHTML = round().items.map((item) => `<article class="object-card" data-item="${item.id}" draggable="false" title="${esc(item.detail)}"><span class="drag-grip" aria-hidden="true">⠿</span>${objectArt(item.art)}<div class="object-name">${esc(item.name)}</div><div class="object-detail">${esc(item.detail)}</div><div class="object-weight" id="weight-${item.id}">weight hidden</div><div class="placement-controls" role="group" aria-label="Place ${esc(item.name)}"><button type="button" class="side-button" data-item="${item.id}" data-side="left" aria-label="Put ${esc(item.name)} on the left" aria-pressed="false">Left</button><button type="button" class="side-button" data-item="${item.id}" data-side="right" aria-label="Put ${esc(item.name)} on the right" aria-pressed="false">Right</button></div></article>`).join('');
}
function renderPlacement() {
  const revealing = state.phase === 'revealed';
  for (const item of round().items) {
    const card = document.querySelector(`.object-card[data-item="${item.id}"]`);
    card.dataset.side = state.placements[item.id] || '';
    card.querySelectorAll('.side-button').forEach((button) => {
      button.setAttribute('aria-pressed', String(state.placements[item.id] === button.dataset.side));
      button.disabled = !editable();
    });
    $(`weight-${item.id}`).textContent = revealing ? formatWeight(item.grams) : 'weight hidden';
    $(`weight-${item.id}`).className = `object-weight${revealing ? ' revealed' : ''}`;
  }
  for (const side of ['left', 'right']) {
    const items = round().items.filter((item) => state.placements[item.id] === side);
    $(`${side}-pan`).dataset.count = items.length;
    $(`${side}-items`).innerHTML = items.length ? items.map((item) => `<button type="button" class="pan-object" data-item="${item.id}" data-side="${side === 'left' ? 'right' : 'left'}" aria-label="Move ${esc(item.name)} to the ${side === 'left' ? 'right' : 'left'}" title="${esc(item.name)} · drag or tap to swap" ${!editable() ? 'disabled' : ''}>${objectArt(item.art)}</button>`).join('') : '<span class="empty-pan">Drop here</span>';
    const mass = items.reduce((sum, item) => sum + item.grams, 0);
    $(`${side}-label`).innerHTML = `${side.toUpperCase()} <span>${revealing ? formatWeight(mass) : `${items.length} object${items.length === 1 ? '' : 's'}`}</span>`;
  }
  $('clear-button').disabled = !editable() || !Object.keys(state.placements).length;
}
function renderHistory() {
  $('attempt-history').innerHTML = Array.from({length:MAX_WEIGHINGS}, (_, index) => {
    const attempt = state.attempts[index];
    if (!attempt) return `<div class="attempt-slot placeholder"><span>Weighing ${index+1}</span><span style="margin-top:7px;opacity:.6">Still to come</span></div>`;
    if (state.phase === 'weighing' && index === state.attempts.length - 1) return `<div class="attempt-slot placeholder"><span>Weighing ${index+1}</span><span style="margin-top:7px">Finding the balance…</span></div>`;
    const group = (side) => round().items.filter((item) => attempt.placements[item.id] === side).map((item) => objectArt(item.art)).join('');
    const isBest = state.best === attempt;
    return `<button type="button" class="attempt-slot filled${isBest ? ' best' : ''}" data-attempt="${index}" ${!editable() ? 'disabled' : ''} aria-label="Weighing ${index+1}, ${direction(attempt)}, ${attempt.score} out of 100. Restore arrangement."><span class="attempt-head">${isBest ? 'BEST · ' : ''}TRY ${index+1}<strong>${attempt.score}<small>/100</small></strong></span><span class="attempt-direction">${attempt.balanced ? (attempt.gapGrams === 0 ? 'Exactly level!' : 'Balanced!') : direction(attempt)}</span><span class="attempt-pair"><span class="attempt-group">${group('left')}</span><span>·</span><span class="attempt-group">${group('right')}</span></span></button>`;
  }).join('');
}
function renderActions() {
  const remaining = MAX_WEIGHINGS - state.attempts.length;
  $('weighing-count').textContent = state.phase === 'revealed' ? `${state.attempts.length} weighing${state.attempts.length === 1 ? '' : 's'} used` : `${remaining} weighing${remaining === 1 ? '' : 's'} left`;
  $('reveal-actions').hidden = state.phase !== 'revealed';
  if (state.phase === 'revealed') {
    $('weigh-button').disabled = false;
    $('weigh-button-label').textContent = state.roundIndex === 2 ? 'See my results' : 'Next round';
    $('action-hint').textContent = state.showingSolution ? 'One exact solution. Your score stays the same.' : `Your best: ${state.best.score}/100. Every round has a perfect split.`;
    $('shelf-label').textContent = 'THE WEIGHT REVEAL';
    return;
  }
  $('shelf-label').textContent = 'YOUR SIX OBJECTS';
  $('weigh-button-label').textContent = state.phase === 'weighing' ? 'Weighing…' : state.attempts.length ? 'Weigh again' : 'Weigh it';
  const result = evaluate(round().items, state.placements);
  const duplicate = result.valid && state.attempts.some((attempt) => attempt.signature === result.signature);
  $('weigh-button').disabled = state.phase === 'weighing' || !result.valid || duplicate;
  const unplaced = round().items.filter((item) => !state.placements[item.id]).length;
  $('action-hint').textContent = state.phase === 'weighing' ? 'A moment of truth…' : unplaced ? `Place ${unplaced === 6 ? 'all 6' : `the last ${unplaced}`} object${unplaced === 1 ? '' : 's'} to weigh.` : !result.valid ? 'Each side needs at least one object.' : duplicate ? 'You’ve tried this split. Move an object to test a new one.' : state.attempts.length ? `${remaining} weighing${remaining === 1 ? '' : 's'} left. Your best score is safe.` : 'Ready when you are. You have 3 weighings.';
}
function initialFeedback() {
  tilt();
  $('scale-status').textContent = state.attempts.length ? 'READY FOR YOUR NEXT GUESS' : 'THE SCALES ARE WAITING';
  // Keep the clue from the arrangement being edited, including a restored try.
  // A reloaded draft falls back to the latest committed try and labels it explicitly.
  feedbackAttempt = state.attempts.includes(feedbackAttempt) ? feedbackAttempt : state.attempts.at(-1) || null;
  setFeedback(
    feedbackAttempt ? `Try ${state.attempts.indexOf(feedbackAttempt) + 1}: ${direction(feedbackAttempt)}.` : 'Make both sides weigh the same.',
    feedbackAttempt ? 'Previous result. Weigh again to test your changes.' : 'Drag or tap Left / Right. Any split, with at least 1 on each side.'
  );
}
function showAttemptFeedback(attempt, restored = false) {
  feedbackAttempt = attempt;
  tilt(attempt);
  $('scale-status').textContent = restored ? 'YOUR EARLIER ARRANGEMENT' : `${attempt.heavier.toUpperCase()} SIDE IS HEAVIER`;
  const remaining = MAX_WEIGHINGS - state.attempts.length;
  setFeedback(`${direction(attempt)}.`, restored ? 'Your earlier arrangement is back. Adjust it to try a new split.' : `${difference(attempt)}. Try a swap. ${remaining} weighing${remaining === 1 ? '' : 's'} left.`, 'miss', attempt.score);
}
function showRevealFeedback() {
  const result = state.best;
  tilt(result);
  $('scale-status').textContent = result.balanced ? (result.gapGrams === 0 ? 'PERFECTLY LEVEL' : 'BALANCE FOUND') : 'YOUR BEST ARRANGEMENT';
  const title = result.gapGrams === 0 ? 'Not a gram between them.' : result.balanced ? 'Balance found. Round cleared.' : result.score >= 85 ? 'A good instinct. Just a little off.' : 'A little heavier than expected.';
  const copy = result.gapGrams === 0 ? `Exactly ${formatWeight(result.leftGrams)} on each side. Beautiful.` : result.balanced ? 'Within 4% of the total weight. Exact balance earns 100.' : `${formatWeight(result.gapGrams)} between the sides. The weights below explain why.`;
  setFeedback(title, copy, result.balanced ? 'good' : 'miss', result.score);
}
function newState(puzzle) {
  return {mode:'daily',puzzle,roundIndex:0,placements:{},attempts:[],best:null,phase:'arrange',results:[],showingSolution:false,startedAt:Date.now()};
}
function cancelPending() { generation += 1; clearTimeout(weighingTimer); drag?.cancel(); }
function mountRound() {
  $('game-main').hidden = false;
  $('finish-screen').hidden = true;
  $('round-title').textContent = round().title;
  $('solution-button').textContent = 'Show a perfect split';
  $('celebration').innerHTML = '';
  updateToolbar(); buildShelf();
  if (state.phase === 'revealed') { state.placements = {...state.best.placements}; state.showingSolution = false; showRevealFeedback(); }
  else if (state.phase === 'feedback') {
    const signature = evaluate(round().items, state.placements).signature;
    showAttemptFeedback(state.attempts.find((a) => a.signature === signature) || state.attempts.at(-1), true);
  } else initialFeedback();
  renderPlacement(); renderHistory(); renderActions();
}
function loadDaily() {
  cancelPending(); refreshProgress();
  const key = dateKey();
  state = restoreRun(progress.runs[key], key) || newState(generateDaily(key));
  const completed = progress.completions[key];
  if (completed) { state.results = completed.results; state.phase = 'finished'; state.roundIndex = 2; showFinish(false); return; }
  if (state.phase === 'finished') { recordDaily(); persist(); showFinish(false); return; }
  const settling = state.phase === 'weighing';
  mountRound();
  if (settling) settleWeighing(false); else persist();
}
function nextRound() {
  cancelPending();
  state.roundIndex += 1;
  Object.assign(state, {placements:{},attempts:[],best:null,phase:'arrange',showingSolution:false});
  mountRound(); persist();
  window.scrollTo({top:0,behavior:reducedMotion.matches ? 'instant' : 'smooth'});
}
function place(id, side) {
  if (!editable() || !round().items.some((item) => item.id === id) || !['left','right'].includes(side) || state.placements[id] === side) return;
  state.placements[id] = side;
  state.phase = 'arrange';
  initialFeedback(); renderPlacement(); renderHistory(); renderActions(); persist(); sound('place');
}
function revealRound(celebrate = true) {
  state.phase = 'revealed';
  state.placements = {...state.best.placements};
  state.showingSolution = false;
  if (state.results.length === state.roundIndex) state.results.push({roundId:round().id,title:round().title,score:state.best.score,attempts:state.attempts.length,balanced:state.best.balanced,exact:state.best.gapGrams === 0});
  showRevealFeedback(); renderPlacement(); renderHistory(); renderActions(); recordDaily(); persist();
  if (celebrate && state.best.balanced) { burst(); sound('win'); }
}
function settleWeighing(playSound = true) {
  const attempt = state.attempts.at(-1);
  if (!attempt) return;
  if (attempt.balanced || state.attempts.length === MAX_WEIGHINGS) {
    revealRound(playSound);
    if (playSound && !attempt.balanced) sound('miss');
  } else {
    state.phase = 'feedback';
    showAttemptFeedback(attempt); renderPlacement(); renderHistory(); renderActions(); persist();
    if (playSound) sound('miss');
  }
}
function weigh() {
  if (state.mode === 'daily') { refreshProgress(); if (adoptSavedRun(true)) return; }
  if (state.phase === 'revealed') {
    if (state.roundIndex < 2) nextRound();
    else { state.phase = 'finished'; recordDaily(); persist(); showFinish(true); }
    return;
  }
  if (!editable()) return;
  if (state.mode === 'daily') {
    refreshProgress();
    if (progress.completions[state.puzzle.key]) { loadDaily(); toast('This daily was already completed in another tab.'); return; }
  }
  const result = evaluate(round().items, state.placements);
  if (!result.valid || state.attempts.length >= MAX_WEIGHINGS || state.attempts.some((a) => a.signature === result.signature)) return;
  drag.cancel();
  const attempt = {...result,placements:{...state.placements}};
  state.attempts.push(attempt);
  if (!state.best || attempt.score > state.best.score || (attempt.score === state.best.score && attempt.gapGrams < state.best.gapGrams)) state.best = attempt;
  state.phase = 'weighing';
  const currentGeneration = generation;
  setFeedback('The moment of truth…', 'Let’s see where the weight lands.', 'weighing');
  $('scale-status').textContent = 'WEIGHING YOUR INSTINCT';
  renderPlacement(); renderHistory(); renderActions(); persist(); sound('weigh'); tilt(result);
  weighingTimer = setTimeout(() => { if (currentGeneration === generation) settleWeighing(true); }, reducedMotion.matches ? 140 : 1000);
}
function restore(index) {
  if (!editable() || !state.attempts[index]) return;
  drag.cancel();
  const attempt = state.attempts[index];
  state.placements = {...attempt.placements}; state.phase = 'feedback';
  showAttemptFeedback(attempt, true); renderPlacement(); renderActions(); persist(); sound('restore');
}
function showSolution() {
  if (state.phase !== 'revealed') return;
  state.showingSolution = !state.showingSolution;
  const result = state.showingSolution ? bestPartition(round().items) : state.best;
  state.placements = {...result.placements};
  tilt(result);
  $('solution-button').textContent = state.showingSolution ? 'Back to my best split' : 'Show a perfect split';
  $('scale-status').textContent = state.showingSolution ? 'ONE PERFECT SOLUTION' : 'YOUR BEST ARRANGEMENT';
  setFeedback(state.showingSolution ? 'Here’s the sweet spot.' : 'Your best arrangement.', state.showingSolution ? `Exactly ${formatWeight(result.leftGrams)} on each side. Your earned score stays ${state.best.score}.` : `${formatWeight(result.gapGrams)} between the sides.`, state.showingSolution || result.balanced ? 'good' : 'miss', state.best.score);
  renderPlacement(); renderActions();
}
function showFinish(playSound = false) {
  drag?.cancel();
  $('game-main').hidden = true;
  $('finish-screen').hidden = false;
  const total = state.results.reduce((sum, r) => sum + r.score, 0);
  const tries = state.results.reduce((sum, r) => sum + r.attempts, 0);
  const exact = state.results.filter((r) => r.exact).length;
  $('finish-eyebrow').textContent = `DAILY #${state.puzzle.number} · ${formatDailyDate(state.puzzle.key).toUpperCase()}`;
  $('finish-title').textContent = total === 300 ? 'Perfectly in balance.' : total >= 280 ? 'A steady hand.' : total >= 240 ? 'You’ve got a feel for it.' : 'Finding your balance.';
  $('finish-copy').textContent = total === 300 ? 'Three perfect splits. Nicely weighed up.' : 'A little intuition. A few good swaps. Three rounds complete.';
  $('final-score').textContent = total;
  $('finish-facts').textContent = `${tries} weighings · ${exact} exact balance${exact === 1 ? '' : 's'}`;
  $('finish-rounds').innerHTML = state.results.map((r, i) => `<div class="finish-round"><span>ROUND ${i+1}</span><h3>${esc(r.title)}</h3><strong>${r.score}<span style="font-size:13px;color:#637b70"> / 100</span></strong><p>${r.attempts} weighing${r.attempts === 1 ? '' : 's'} · ${r.exact ? 'Exact' : r.balanced ? 'Balanced' : 'Completed'}</p></div>`).join('');
  const stats = getStats(progress, dateKey());
  $('finish-streak').textContent = stats.currentStreak;
  $('finish-streak-label').textContent = `day${stats.currentStreak === 1 ? '' : 's'} in a row`;
  $('copy-status').textContent = '';
  $('ps-manual').hidden = true;
  $('finish-screen').querySelectorAll('.ps-slot, .ps-preview').forEach(el => el.remove());
  window.PuzzleScores?.result($('copy-button'), shareText(),
    state.puzzle.key === dateKey() ? {mode:'daily', day:state.puzzle.key,
      items:state.results.map(r=>[r.score,Number(r.balanced),r.attempts])} : null, '.finish-buttons');
  updateClock();
  $('finish-title').focus({preventScroll:true});
  if (playSound) { sound('win'); window.scrollTo({top:0,behavior:reducedMotion.matches ? 'instant' : 'smooth'}); }
}
function updateClock() {
  const now = new Date();
  if (now >= resetAt) resetAt = nextResetAt(now);
  const seconds = Math.max(0, Math.ceil((resetAt - now) / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds % 3600 / 60);
  $('next-daily-countdown').textContent = [hours, minutes, seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');
  $('return-label').textContent = 'NEW DAILY IN';
  $('footer-clock').textContent = `Next daily in ${hours}h ${String(minutes).padStart(2,'0')}m`;
  $('footer-clock').title = 'A new challenge at midnight Melbourne time, shared worldwide.';
  if (!state) return;
  const today = dateKey(now);
  const newDailyReady = state.puzzle.key !== today;
  const todayComplete = !!progress.completions[today];
  $('new-day-banner').hidden = !newDailyReady;
  if (state.phase === 'finished') {
    $('continue-button').hidden = !newDailyReady;
    $('continue-button').textContent = todayComplete ? 'View today’s result' : 'Play today’s daily';
    $('finish-note').textContent = newDailyReady ? 'A fresh daily has arrived. Your previous result is saved.' : 'That’s today’s Tiltally. Share your score and come back tomorrow.';
    if (newDailyReady) {
      $('return-label').textContent = 'TODAY’S DAILY';
      $('next-daily-countdown').textContent = todayComplete ? 'Complete' : 'Ready to play';
    }
  }
}
window.PuzzleScores?.records(() => {
  refreshProgress();
  return Object.values(progress.completions).filter(r => r.key <= dateKey()).map(r => ({
    date:r.key, score:r.score, note:r.results.filter(item => item.balanced).length+'/3 balanced'
  }));
});
function renderStats() {
  const today = dateKey();
  const stats = getStats(progress, today);
  $('stats-grid').innerHTML = [[stats.played,'Dailies played'],[stats.currentStreak,'Current streak'],[stats.bestStreak,'Best streak'],[stats.played ? `${stats.bestScore}<small>/300</small>` : '—','Best score']].map(([value,label]) => `<div class="stat-cell"><strong>${value}</strong><span>${label}</span></div>`).join('');
  const days = [today];
  while (days.length < 7) days.push(previousDateKey(days.at(-1)));
  $('week-strip').innerHTML = days.reverse().map((key) => {
    const done = progress.completions[key];
    const label = new Intl.DateTimeFormat('en', {weekday:'short',timeZone:'UTC'}).format(new Date(`${key}T12:00:00Z`));
    return `<div class="week-day${done ? ' completed' : ''}${key === today ? ' today' : ''}" title="${formatDailyDate(key)}${done ? ` · ${done.score}/300` : ' · Not completed'}"><span>${label}</span><b class="week-mark">${done ? '✓' : '·'}</b></div>`;
  }).join('');
}
function shareText() {
  const total = state.results.reduce((sum, r) => sum + r.score, 0);
  const tries = state.results.reduce((sum, r) => sum + r.attempts, 0);
  const heading = `Tiltally Classic #${state.puzzle.number} · ${formatDailyDate(state.puzzle.key)}`;
  const grid = state.results.map(r => r.exact ? '🟩' : r.balanced ? '🟨' : '🟥').join('');
  return `${heading}\n${grid}\n${total}/300 · ${tries} weighings\nhttps://tiltally.com/classic/`;
}
async function copyResult() {
  const text = shareText();
  const manual = $('ps-manual');
  manual.hidden = true;
  try { await navigator.clipboard.writeText(text); $('copy-status').textContent = 'Result copied. Your answers stay a secret.'; }
  catch {
    manual.value = text; manual.hidden = false; manual.focus(); manual.select();
    $('copy-status').textContent = 'Select and copy your result above.';
  }
}

$('object-shelf').addEventListener('click', (event) => { const b = event.target.closest('.side-button'); if (b) place(b.dataset.item, b.dataset.side); });
for (const side of ['left','right']) $(`${side}-pan`).addEventListener('click', (event) => {
  const b = event.target.closest('.pan-object');
  if (b) { place(b.dataset.item,b.dataset.side); document.querySelector(`.side-button[data-item="${b.dataset.item}"][data-side="${b.dataset.side}"]`)?.focus({preventScroll:true}); }
});
$('attempt-history').addEventListener('click', (event) => { const b = event.target.closest('[data-attempt]'); if (b) restore(Number(b.dataset.attempt)); });
$('weigh-button').addEventListener('click', weigh);
$('clear-button').addEventListener('click', () => {
  if (!editable()) return;
  drag.cancel(); state.placements = {}; state.phase = 'arrange';
  initialFeedback();
  renderPlacement(); renderHistory(); renderActions(); persist();
});
$('solution-button').addEventListener('click', showSolution);
$('copy-button').addEventListener('click', copyResult);
for (const id of ['continue-button','new-day-button']) $(id).addEventListener('click', loadDaily);
$('sound-button').addEventListener('click', () => { $('sound-dialog').showModal(); sound('tap'); });
$('close-sound').addEventListener('click', () => $('sound-dialog').close());
$('music-toggle').addEventListener('click', () => {
  audioSettings.music = !audioSettings.music;
  saveAudioSettings();
  if (audioSettings.music) unlockAudioFromGesture();
  syncAudioSettings();
  sound('tap');
});
$('effects-toggle').addEventListener('click', () => {
  audioSettings.effects = !audioSettings.effects;
  saveAudioSettings();
  if (audioSettings.effects) unlockAudioFromGesture();
  syncAudioSettings();
  sound('tap');
});
$('sound-volume').addEventListener('input', (event) => {
  audioSettings.volume = Math.max(0, Math.min(100, Number(event.target.value)));
  saveAudioSettings();
  syncAudioSettings();
});
// Actual touch, click, drag and keyboard use unlocks audio; it cannot auto-play on load.
document.addEventListener('pointerdown', (event) => {
  if (event.target.closest('button, .object-card, .pan-object')) unlockAudioFromGesture();
}, {capture:true, passive:true});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' || event.key === ' ') unlockAudioFromGesture();
}, {capture:true});
for (const id of ['help-button','weights-button']) $(id).addEventListener('click', () => { drag.cancel(); $('help-dialog').showModal(); sound('tap'); });
$('stats-button').addEventListener('click', () => { drag.cancel(); refreshProgress(); renderStats(); $('stats-dialog').showModal(); sound('tap'); });
for (const id of ['close-help','help-play']) $(id).addEventListener('click', () => $('help-dialog').close());
$('close-stats').addEventListener('click', () => $('stats-dialog').close());
for (const id of ['help-dialog','stats-dialog','sound-dialog']) $(id).addEventListener('click', (event) => {
  if (event.target !== $(id)) return;
  const r = $(id).getBoundingClientRect();
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) $(id).close();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMusic();
  else { refreshProgress(); adoptSavedRun(true); updateClock(); if (audioContext?.state === 'running') startMusic(); }
});
window.addEventListener('storage', (event) => { if (event.key === PROGRESS_KEY) { refreshProgress(); adoptSavedRun(true); updateClock(); } });
drag = attachDrag({canDrag:editable,onPlace:place});
syncAudioSettings();
loadDaily();
setInterval(updateClock,1000);