// The Lantern Before Dawn — deterministic screenshot scenes (?shot=...).
// Each shot sets the game to a fixed, fully-solved state before the first
// frame, so screenshots are reproducible: no randomness anywhere in them.
//   ?shot=title     tea house, two items in the satchel, opening line
//   ?shot=garden    garden at dusk, firefly jar + matches, Sable mid-quest
//   ?shot=workshop  the clock puzzle, hands set to six, safe about to open
//   ?shot=ending    the lantern lit, dawn breaking, ending panel up

export function applyShot(state, helpers) {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return false;
  const { say, addItem, openClock } = helpers;

  if (shot === 'title') {
    // Two objects in the inventory strip, opening dialogue, painted room.
    state.flags.keyTaken = true;
    state.flags.jarTaken = true;
    addItem('brass-key');
    addItem('empty-jar');
    // Stand clear of the rug so Miso the cat is visible too.
    state.sable.x = 300;
    state.sable.targetX = 300;
    return false; // let the normal opening line play
  }

  if (shot === 'garden') {
    state.room = 'garden';
    state.flags.keyTaken = true;
    state.flags.jarTaken = true;
    state.flags.fireflyCaught = true;
    addItem('firefly-jar');
    addItem('matches');
    state.sable.x = 300;
    state.sable.targetX = 300;
    say('Sable', 'One firefly glows in the jar, green-gold. The workshop should have matches — and the lantern still needs its wick.');
    return true;
  }

  if (shot === 'workshop') {
    state.room = 'workshop';
    state.flags.keyTaken = true;
    state.flags.jarTaken = true;
    state.flags.fireflyCaught = true;
    state.flags.drawerUnlocked = true;
    state.flags.matchesTaken = true;
    state.clock.hour = 6;
    state.clock.minute = 0;
    addItem('brass-key');
    addItem('note');
    state.sable.x = 480;
    state.sable.targetX = 480;
    openClock();
    say('Sable', 'The note says six, and the clock reads six. Time to try the safe.');
    return true;
  }

  if (shot === 'ending') {
    state.room = 'garden';
    state.flags.keyTaken = true;
    state.flags.jarTaken = true;
    state.flags.fireflyCaught = true;
    state.flags.drawerUnlocked = true;
    state.flags.matchesTaken = true;
    state.flags.clockSolved = true;
    state.flags.wickTaken = true;
    state.flags.wickPlaced = true;
    state.flags.lanternLit = true;
    state.dawn = 1;
    // Plausible play-through stats for the staged ending panel.
    state.moves = 14;
    state.startedAt = Date.now() - 7 * 60 * 1000;
    addItem('firefly-jar');
    state.sable.x = 620;
    state.sable.targetX = 620;
    say('Sable', 'The festival lantern burns gold above the tea house. Dawn is here — and we are ready.');
    return true;
  }

  return false;
}
