'use strict';

const $ = selector => document.querySelector(selector);
const total = 8;
const volume = 250;
const storageKey = 'aquaDay:v1';
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const people = {girl: '女生', boy: '男生'};
const picker = [...document.querySelectorAll('[data-person]')];
const bottleRack = $('#bottles');
const portrait = $('.portrait');
const drinkButton = $('#drink');
const resetDialog = $('dialog');
const meter = $('.meter');
const undoButton = $('#undoLast');
const soundButton = $('#sound');

function today() {
  const d = new Date();
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-');
}

function readState() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const day = today();
  const log = saved?.day === day && Array.isArray(saved.log) ? saved.log : [];
  return {
    day,
    log: [...new Set(log.filter(i => Number.isInteger(i) && i >= 0 && i < total))],
    person: saved?.person === 'boy' ? 'boy' : 'girl',
    sound: saved?.sound !== false
  };
}
let state = readState();

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(state)); } catch {}
}

function rollover() {
  if (state.day === today()) return;
  state.day = today();
  state.log = [];
  if (resetDialog.open) resetDialog.close('cancel');
  save();
  render();
}

// Each stage is a separately illustrated frame. Decode it before replacing the visible one.
const frames = new Map();
function frame(person, index) {
  const name = person + '-' + index;
  if (!frames.has(name)) {
    const img = new Image();
    img.alt = '';
    img.src = 'art/' + name + '.webp';
    frames.set(name, img);
  }
  return frames.get(name);
}
let requested = null;
async function showPerson() {
  const {person, log} = state;
  const count = log.length;
  const next = frame(person, count);
  if (requested === next) return;
  requested = next;
  try { await next.decode(); } catch { if (!next.complete || !next.naturalWidth) return; }
  if (requested !== next) return;
  const prior = portrait.lastElementChild;
  const img = next.cloneNode();
  img.className = prior ? 'enter' : '';
  if (prior && !reducedMotion.matches) {
    prior.className = 'old';
    setTimeout(() => prior.remove(), 280);
  } else portrait.replaceChildren();
  portrait.append(img);
  portrait.setAttribute('aria-label', people[person] + '，第 ' + (count + 1) + ' 种造型，共 9 种');
  if (count < total) frame(person, count + 1);
}

const bottles = Array.from({length:total}, (_, i) => {
  const button = document.createElement('button');
  button.className = 'bottle';
  button.type = 'button';
  button.innerHTML = '<img src="art/bottle.webp" alt="" draggable="false"><span class="mark" aria-hidden="true"><svg class="icon"><use href="#check"/></svg></span>';
  button.addEventListener('click', () => record(i));
  bottleRack.append(button);
  return button;
});

function render() {
  const count = state.log.length;
  const done = count === total;
  const progress = count / total;
  const amount = (count * volume).toLocaleString('en-US');
  $('#milliliters').textContent = amount;
  $('#percent').textContent = Math.round(progress * 100) + '%';
  meter.style.setProperty('--level', (done ? 0 : 103 - progress * 98) + '%');
  meter.classList.toggle('full', count > 4);
  meter.setAttribute('aria-valuenow', count);
  meter.setAttribute('aria-valuetext', '已喝 ' + count + ' 瓶，共 ' + amount + ' 毫升');
  $('.live').textContent = '今日饮水 ' + amount + ' 毫升，' + (done ? '今日目标已完成。' : '还剩 ' + (total-count) + ' 瓶。');
  bottles.forEach((b, i) => {
    const used = state.log.includes(i);
    b.setAttribute('aria-disabled', used);
    b.setAttribute('aria-label', '第 ' + (i + 1) + ' 瓶，' + (used ? '已喝完' : '喝水 250 毫升'));
    b.tabIndex = used ? -1 : 0;
  });
  picker.forEach(b => b.setAttribute('aria-pressed', b.dataset.person === state.person));
  soundButton.setAttribute('aria-pressed', state.sound);
  soundButton.title = state.sound ? '关闭音效' : '开启音效';
  soundButton.querySelector('use').setAttribute('href', state.sound ? '#volume' : '#mute');
  undoButton.disabled = !count;
  drinkButton.disabled = done;
  drinkButton.querySelector('span').textContent = done ? '今日已完成' : '喝一瓶';
  drinkButton.querySelector('small').hidden = done;
  drinkButton.querySelector('svg').innerHTML = done ? '<use href="#check"/>' : '<path d="M12 4v16M4 12h16"/>';
  showPerson();
}

// A short rising bubble pop with a fast decay, synthesized on the first gesture.
let audio;
function pop(complete = false) {
  if (!state.sound || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    for (let i = 0; i < (complete ? 5 : 2); i++) {
      const t = audio.currentTime + i * .082;
      const wave = audio.createOscillator();
      const gain = audio.createGain();
      const f = 380 + i * 93;
      wave.frequency.setValueAtTime(f, t);
      wave.frequency.exponentialRampToValueAtTime(f * 2.3, t + .095);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.065, t + .007);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .145);
      wave.connect(gain).connect(audio.destination);
      wave.start(t);
      wave.stop(t + .15);
    }
  } catch { /* Recording works without sound. */ }
}

function celebrate(index) {
  if (reducedMotion.matches) return;
  const complete = state.log.length === total;
  const random = (n) => Math.random() * n;
  const magic = $('.magic');
  for (let n = 0; n < (complete ? 24 : 8); n++) {
    const star = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    star.classList.add('spark');
    star.innerHTML = '<use href="#shimmer"/>';
    star.style.left = (n % 2 ? random(22) + 3 : 72 + random(22)) + '%';
    star.style.top = (random(87) + 7) + '%';
    star.style.animationDelay = random(complete ? 660 : 250) + 'ms';
    if (n%3 === 0) star.style.color = '#fff6a3';
    magic.append(star);
    setTimeout(() => star.remove(), 1500);
  }
  for (let n = 0; n < 6; n++) {
    const bubble = document.createElement('i');
    bubble.className = 'bubble';
    bubble.style.setProperty('--drift', (random(360) - 180) + '%');
    bubble.style.animationDelay = random(140) + 'ms';
    bubble.style.left = (random(55) + 18) + '%';
    bottles[index].append(bubble);
    setTimeout(() => bubble.remove(), 750);
  }
}

function record(index) {
  rollover();
  if (index < 0 || index >= total || state.log.includes(index)) return;
  state.log.push(index);
  save();
  render();
  celebrate(index);
  pop(state.log.length === total);
}
drinkButton.addEventListener('click', () => {
  rollover();
  record(bottles.findIndex((_, i) => !state.log.includes(i)));
});
undoButton.addEventListener('click', () => {
  rollover();
  if (!state.log.length) return;
  state.log.pop();
  save();
  render();
});
picker.forEach(b => b.addEventListener('click', () => {
  rollover();
  state.person = b.dataset.person;
  save();
  render();
}));
soundButton.addEventListener('click', () => {
  state.sound = !state.sound;
  save();
  render();
  if (state.sound) pop();
});
$('#resetDay').addEventListener('click', () => {
  rollover();
  resetDialog.returnValue = 'cancel';
  resetDialog.showModal();
});
resetDialog.addEventListener('close', () => {
  if (resetDialog.returnValue !== 'confirm') return;
  state.log = [];
  save();
  render();
});
window.addEventListener('storage', event => {
  if (event.key === storageKey || !event.key) {
    state = readState();
    render();
  }
});
window.addEventListener('pageshow', rollover);
document.addEventListener('visibilitychange', () => { if (!document.hidden) rollover(); });
setInterval(rollover, 30000);
render();
