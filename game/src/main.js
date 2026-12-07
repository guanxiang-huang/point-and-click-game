// The Lantern Before Dawn — game state, point-and-click logic, render loop.
// Original code, written for this entry. Canvas 960x540; DOM for dialogue,
// inventory, the clock puzzle and the ending. Zero network requests.

import { sfx } from './audio.js';
import { W, H, PAINTERS, HOTSPOTS, hotspotAt, drawHotspotGlints, drawSable } from './scenes.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const tooltip = document.getElementById('tooltip');
const dlgSpeaker = document.getElementById('dlg-speaker');
const dlgText = document.getElementById('dlg-text');
const dlgBox = document.getElementById('dialogue');
const invBar = document.getElementById('inventory');
const objectiveText = document.getElementById('objective-text');
const clockModal = document.getElementById('clock-modal');
const clockReadout = document.getElementById('clock-readout');
const clockNote = document.getElementById('clock-note');
const endingModal = document.getElementById('ending-modal');
const endingStats = document.getElementById('ending-stats');
const btnMute = document.getElementById('btn-mute');

export const ITEMS = {
  'brass-key': { name: 'Brass Key', icon: '🗝️' },
  'empty-jar': { name: 'Empty Jar', icon: '🫙' },
  'firefly-jar': { name: 'Jar of Fireflies', icon: '✨' },
  'matches': { name: 'Matches', icon: '🔥' },
  'note': { name: "Elder's Note", icon: '📜' },
  'wick': { name: 'Festival Wick', icon: '🕯️' },
};

const ROOM_ORDER = ['teahouse', 'garden', 'workshop'];
const ROOM_NAMES = { teahouse: 'the Silver Teapot tea house', garden: 'the garden', workshop: "the tinker's workshop" };

const CAT_LINES = [
  'Miso blinks slowly. "Mrrp." (Translation: the key is in the cupboard, obviously.)',
  'Miso yawns, showing very small teeth. "Mrrp." (Translation: fireflies like the old bush. Bring a jar.)',
  'Miso kneads the rug. "Mrrp." (Translation: the workshop clock is stuck. Ask the note.)',
];

export const state = {
  room: 'teahouse',
  inventory: [],
  selected: null,
  flags: {
    keyTaken: false, jarTaken: false, fireflyCaught: false,
    drawerUnlocked: false, matchesTaken: false, noteRead: false,
    clockSolved: false, wickTaken: false, wickPlaced: false, lanternLit: false,
  },
  clock: { hour: 12, minute: 0 },
  sable: { x: 480, targetX: 480, walking: false, facing: 1 },
  dawn: 0,
  moves: 0,
  ended: false,
  startedAt: Date.now(),
  hoverId: null,
};

let dialogueQueue = [];

export function say(speaker, text) {
  dialogueQueue.push({ speaker, text });
  advanceDialogue();
}

function advanceDialogue() {
  if (dialogueQueue.length === 0) return;
  const line = dialogueQueue.shift();
  dlgSpeaker.textContent = line.speaker;
  dlgText.textContent = line.text;
}

dlgBox.addEventListener('click', () => {
  sfx.click();
  advanceDialogue();
});

// ---- inventory ---------------------------------------------------------------
function has(item) { return state.inventory.includes(item); }
function addItem(item) {
  if (!has(item)) state.inventory.push(item);
  renderInventory();
}
function removeItem(item) {
  state.inventory = state.inventory.filter((i) => i !== item);
  if (state.selected === item) state.selected = null;
  renderInventory();
}

function renderInventory() {
  invBar.querySelectorAll('.slot').forEach((el) => el.remove());
  for (let i = 0; i < 6; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot';
    slot.dataset.slot = String(i);
    const item = state.inventory[i];
    if (item) {
      slot.classList.add('filled');
      if (state.selected === item) slot.classList.add('selected');
      slot.innerHTML = `<span class="icon">${ITEMS[item].icon}</span><span class="name">${ITEMS[item].name}</span>`;
      slot.title = `Click to ${state.selected === item ? 'put away' : 'use'} ${ITEMS[item].name}`;
      slot.addEventListener('click', () => {
        sfx.click();
        if (item === 'note') {
          state.flags.noteRead = true;
          say('Elder\'s Note', '“The safe opens at six — the hour the moth lands. — B.”');
          return;
        }
        state.selected = state.selected === item ? null : item;
        renderInventory();
        updateObjective();
      });
    } else {
      slot.classList.add('empty');
      slot.innerHTML = '<span class="icon">·</span><span class="name">&nbsp;</span>';
    }
    invBar.appendChild(slot);
  }
}

function updateObjective() {
  const f = state.flags;
  let text = 'Light the festival lantern before dawn.';
  if (!f.keyTaken) text = 'Find the brass key — the cupboard looks promising.';
  else if (!f.jarTaken) text = 'Take an empty jar from the shelf.';
  else if (!f.fireflyCaught) text = 'Catch a firefly in the jar, out in the garden.';
  else if (!f.drawerUnlocked) text = "Unlock the tinker's drawer with the brass key.";
  else if (!f.clockSolved) text = 'Open the wall safe: set the clock to six.';
  else if (!f.wickPlaced) text = 'Fit the new wick into the festival lantern.';
  else if (!f.lanternLit) text = 'Light the lantern with the matches!';
  if (f.lanternLit) text = 'The lantern burns. Dawn is here.';
  if (state.selected) text += ` (Holding: ${ITEMS[state.selected].name} — click a spot to use it.)`;
  objectiveText.textContent = text;
}

// ---- hints ---------------------------------------------------------------------
function hint() {
  const f = state.flags;
  if (!f.keyTaken) return 'Sable: "The cupboard by the window — Master always kept the brass key in there."';
  if (!f.jarTaken) return 'Sable: "The shelf holds empty jars. One of those will do for fireflies."';
  if (!f.fireflyCaught) return 'Sable: "Fireflies crowd the old bush in the garden. I need the jar to catch one."';
  if (!f.drawerUnlocked) return 'Sable: "The drawer is locked. The brass key should fit it."';
  if (!f.clockSolved) return 'Sable: "Elder Bram\'s note says the safe opens at six. The clock hands move — try setting it."';
  if (!f.wickPlaced) return 'Sable: "The festival lantern needs its new wick fitted before it will burn."';
  if (!f.lanternLit) return 'Sable: "Wick\'s in. Now a flame — the matches from the drawer."';
  return 'Sable: "It\'s done. The lantern is lit."';
}

document.getElementById('btn-hint').addEventListener('click', () => { sfx.click(); say('Sable', hint()); });
document.getElementById('btn-restart').addEventListener('click', () => location.reload());
document.getElementById('btn-again').addEventListener('click', () => location.reload());
btnMute.addEventListener('click', () => {
  const muted = sfx.toggleMute();
  btnMute.textContent = muted ? 'Sound: off (M)' : 'Sound: on (M)';
});

// ---- room navigation -------------------------------------------------------------
function goRoom(room) {
  if (state.room === room || state.ended) return;
  state.room = room;
  state.hoverId = null;
  tooltip.style.display = 'none';
  state.sable.targetX = room === 'teahouse' ? 700 : room === 'garden' ? 480 : 300;
  sfx.click();
  say('Sable', `(${ROOM_NAMES[room]}.)`);
  updateObjective();
}

// ---- hotspot actions ---------------------------------------------------------------
function act(hotspot) {
  const f = state.flags;
  const id = hotspot.id;
  const item = state.selected;
  state.moves += 1;
  // Sable walks to the spot she clicked.
  state.sable.targetX = Math.max(60, Math.min(W - 60, hotspot.rect[0] + hotspot.rect[2] / 2));

  if (hotspot.nav) { goRoom(hotspot.nav); return; }

  const use = (wanted) => item === wanted || (item === null && has(wanted));
  const wrongItem = (line) => {
    if (item) say('Sable', line || `The ${ITEMS[item].name.toLowerCase()} doesn't help here.`);
  };

  if (state.room === 'teahouse') {
    if (id === 'cupboard') {
      if (!f.keyTaken) {
        f.keyTaken = true;
        addItem('brass-key');
        sfx.pickup();
        say('Sable', "Inside the cupboard: the brass key to the tinker's drawer. Master always did hide things in plain sight.");
      } else say('Sable', 'The cupboard is empty now — just dust and the smell of old tea.');
    } else if (id === 'shelf') {
      if (!f.jarTaken) {
        f.jarTaken = true;
        addItem('empty-jar');
        sfx.pickup();
        say('Sable', 'An empty jar, clean and dry. Just right for catching a firefly.');
      } else say('Sable', 'Labelled jars: plum wine, dried mint, pickled ginger. Nothing else I need.');
    } else if (id === 'cat') {
      sfx.meow();
      const line = CAT_LINES[Math.min(2, state.flags.catTalked || 0)];
      state.flags.catTalked = (state.flags.catTalked || 0) + 1;
      say('Miso', line);
    } else if (id === 'teapot') {
      say('Sable', 'The silver teapot is cold. Tea won\'t light a lantern — but the festival needs a flame, not a brew.');
    } else if (id === 'portrait') {
      say('Elder Bram', '“The safe opens at six, child. The hour the moth lands.” (He said it so often the portrait seems to say it too.)');
    }
    return;
  }

  if (state.room === 'garden') {
    if (id === 'fireflies') {
      if (f.fireflyCaught) say('Sable', 'The jar glows softly in my satchel. One firefly was enough — the rest can keep dancing.');
      else if (has('empty-jar')) {
        f.fireflyCaught = true;
        removeItem('empty-jar');
        addItem('firefly-jar');
        sfx.catchFirefly();
        say('Sable', 'Got one! A firefly, glowing green-gold in the jar. It pulses like a tiny lantern of its own.');
      } else if (item) wrongItem('I need something to catch them in — they slip straight through my fingers.');
      else say('Sable', 'Fireflies drift over the old bush, blinking like slow stars. They slip through my fingers — I need something to catch one in.');
    } else if (id === 'lantern') {
      if (f.lanternLit) { say('Sable', 'The festival lantern burns gold. Dawn is coming, and we are ready.'); return; }
      if (!f.wickPlaced) {
        if (use('wick')) {
          f.wickPlaced = true;
          removeItem('wick');
          sfx.click();
          say('Sable', 'The new wick fits snugly into the lantern. Now it only needs a flame.');
        } else if (item) wrongItem('The lantern needs a wick first — this won\'t fit.');
        else say('Sable', 'The festival lantern hangs dark. Its wick is burnt to nothing — without a new wick, no flame will catch.');
      } else if (use('matches')) {
        lightLantern();
      } else if (item) wrongItem('The wick is in — now it needs a flame, not this.');
      else say('Sable', "The wick is fitted and waiting. I need a flame — the matches from the tinker's drawer.");
    } else if (id === 'well') {
      say('Sable', 'The old well is deep and cold. Something glints at the bottom — but the lantern comes first, and I have no rope long enough.');
    }
    return;
  }

  if (state.room === 'workshop') {
    if (id === 'drawer') {
      if (!f.drawerUnlocked) {
        if (use('brass-key')) {
          f.drawerUnlocked = true;
          f.matchesTaken = true;
          addItem('matches');
          addItem('note');
          sfx.unlockDoor();
          say('Sable', 'The brass key turns! Inside: a box of matches, and a folded note in Elder Bram\'s hand.');
          say('Elder\'s Note', '“The safe opens at six — the hour the moth lands. — B.”');
        } else if (item) wrongItem('That doesn\'t fit the drawer\'s lock.');
        else say('Sable', 'Locked tight. The key must be around here somewhere — Master kept it in the tea house.');
      } else say('Sable', 'The drawer is empty now — just sawdust and a bent nail.');
    } else if (id === 'clock') {
      if (f.clockSolved) say('Sable', 'The safe stands open. The clock keeps its own time now.');
      else openClock();
    } else if (id === 'workbench') {
      say('Sable', 'Gears, a hammer, an oil can. The tinker\'s bench — everything here is for fixing, not for lighting.');
    }
  }
}

function lightLantern() {
  state.flags.lanternLit = true;
  state.selected = null;
  renderInventory();
  sfx.matchStrike();
  setTimeout(() => sfx.lanternLit(), 250);
  say('Sable', 'The match flares — the wick catches — and the festival lantern blooms gold against the dark!');
  updateObjective();
  setTimeout(showEnding, 2200);
}

function showEnding() {
  if (state.ended) return;
  state.ended = true;
  const secs = Math.round((Date.now() - state.startedAt) / 1000);
  endingStats.textContent = `Solved in ${state.moves} moves · ${Math.floor(secs / 60)}m ${String(secs % 60).padStart(2, '0')}s · all six puzzles, no hints needed (unless you asked Miso).`;
  endingModal.classList.add('open');
}

// ---- clock puzzle ------------------------------------------------------------------
function fmtClock() {
  const h = state.clock.hour;
  const m = String(state.clock.minute).padStart(2, '0');
  return `${h}:${m}`;
}
function renderClock() { clockReadout.textContent = fmtClock(); }
function openClock() {
  renderClock();
  clockNote.textContent = 'Set the clock, then try the safe.';
  clockModal.classList.add('open');
  sfx.click();
}
function closeClock() { clockModal.classList.remove('open'); }
document.getElementById('clock-hour-plus').addEventListener('click', () => {
  state.clock.hour = (state.clock.hour % 12) + 1; sfx.clockTick(); renderClock();
});
document.getElementById('clock-hour-minus').addEventListener('click', () => {
  state.clock.hour = ((state.clock.hour + 10) % 12) + 1; sfx.clockTick(); renderClock();
});
document.getElementById('clock-minute-plus').addEventListener('click', () => {
  state.clock.minute = (state.clock.minute + 5) % 60; sfx.clockTick(); renderClock();
});
document.getElementById('clock-minute-minus').addEventListener('click', () => {
  state.clock.minute = (state.clock.minute + 55) % 60; sfx.clockTick(); renderClock();
});
document.getElementById('clock-close').addEventListener('click', () => { sfx.click(); closeClock(); });
document.getElementById('clock-try').addEventListener('click', () => {
  if (state.clock.hour === 6 && state.clock.minute === 0) {
    state.flags.clockSolved = true;
    state.flags.wickTaken = true;
    addItem('wick');
    closeClock();
    sfx.safeOpen();
    say('Sable', 'Click — whirr — the wall safe swings open! Inside, wrapped in oilcloth: a fresh festival wick.');
  } else {
    sfx.error();
    clockNote.textContent = `Nothing clicks at ${fmtClock()}. The safe stays shut — the note said six.`;
  }
});

// ---- input: mouse + keyboard -----------------------------------------------------------
function canvasPos(ev) {
  const r = canvas.getBoundingClientRect();
  return { x: ((ev.clientX - r.left) / r.width) * W, y: ((ev.clientY - r.top) / r.height) * H };
}

canvas.addEventListener('mousemove', (ev) => {
  const p = canvasPos(ev);
  const h = hotspotAt(state.room, p.x, p.y);
  state.hoverId = h ? h.id : null;
  canvas.style.cursor = h ? 'pointer' : 'default';
  if (h) {
    const label = state.selected
      ? `Use ${ITEMS[state.selected].name} on ${h.label}`
      : h.label;
    tooltip.textContent = label;
    tooltip.style.display = 'block';
    tooltip.style.left = `${ev.clientX - canvas.getBoundingClientRect().left + 14}px`;
    tooltip.style.top = `${ev.clientY - canvas.getBoundingClientRect().top + 12}px`;
  } else tooltip.style.display = 'none';
});
canvas.addEventListener('mouseleave', () => { state.hoverId = null; tooltip.style.display = 'none'; });

canvas.addEventListener('click', (ev) => {
  sfx.unlock();
  if (state.ended) return;
  const p = canvasPos(ev);
  const h = hotspotAt(state.room, p.x, p.y);
  if (!h) {
    // Walk to where she clicked, and clear any selected item.
    state.sable.targetX = Math.max(60, Math.min(W - 60, p.x));
    if (state.selected) { state.selected = null; renderInventory(); updateObjective(); }
    return;
  }
  sfx.click();
  act(h);
  updateObjective();
});

window.addEventListener('keydown', (ev) => {
  if (clockModal.classList.contains('open')) {
    if (ev.key === 'Escape') closeClock();
    return;
  }
  if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
    const i = ROOM_ORDER.indexOf(state.room);
    const next = ev.key === 'ArrowRight'
      ? ROOM_ORDER[(i + 1) % ROOM_ORDER.length]
      : ROOM_ORDER[(i + ROOM_ORDER.length - 1) % ROOM_ORDER.length];
    goRoom(next);
  } else if (ev.key >= '1' && ev.key <= '6') {
    const item = state.inventory[Number(ev.key) - 1];
    if (item && item !== 'note') {
      state.selected = state.selected === item ? null : item;
      sfx.click();
      renderInventory();
      updateObjective();
    }
  } else if (ev.key === 'Escape') {
    if (state.selected) { state.selected = null; renderInventory(); updateObjective(); }
  } else if (ev.key === 'm' || ev.key === 'M') {
    const muted = sfx.toggleMute();
    btnMute.textContent = muted ? 'Sound: off (M)' : 'Sound: on (M)';
  } else if (ev.key === 'h' || ev.key === 'H') {
    say('Sable', hint());
  } else if (ev.key === 'r' || ev.key === 'R') {
    location.reload();
  }
});

// ---- render loop ---------------------------------------------------------------------
let lastT = 0;
function frame(t) {
  const dt = Math.min(50, t - (lastT || t));
  lastT = t;
  // Sable walks toward her target.
  const sb = state.sable;
  const dx = sb.targetX - sb.x;
  if (Math.abs(dx) > 2) {
    sb.facing = dx > 0 ? 1 : -1;
    sb.walking = true;
    sb.x += Math.sign(dx) * Math.min(Math.abs(dx), (dt / 1000) * 260);
  } else sb.walking = false;
  // Dawn breaks once the lantern is lit.
  if (state.flags.lanternLit && state.dawn < 1) state.dawn = Math.min(1, state.dawn + dt / 2200);

  ctx.clearRect(0, 0, W, H);
  PAINTERS[state.room](ctx, state, t);
  drawHotspotGlints(ctx, state.room, state.hoverId, t);
  drawSable(ctx, sb.x, 486, sb.walking, t, sb.facing);
  requestAnimationFrame(frame);
}

// ---- boot ------------------------------------------------------------------------------
renderInventory();
const shotApplied = applyShot(state, { say, addItem, renderInventory, updateObjective, showEnding, openClock });
updateObjective();
if (state.flags.lanternLit) showEnding();
if (!shotApplied) say('Sable', 'The festival lantern is dark, and dawn is coming. I have to light it — somehow — before the drums begin.');
requestAnimationFrame(frame);

// Test / automation hook: read-only state plus the live hotspot list.
window.__lantern = {
  state,
  hotspots: () => HOTSPOTS[state.room].map((h) => ({ id: h.id, label: h.label, rect: [...h.rect], nav: h.nav || null })),
  canvasRect: () => { const r = canvas.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; },
  items: () => [...state.inventory],
  clockOpen: () => clockModal.classList.contains('open'),
  endingOpen: () => endingModal.classList.contains('open'),
  dialogue: () => dlgText.textContent,
};
