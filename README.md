# point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/guanxiang-huang/point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/guanxiang-huang/point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Lantern Before Dawn — a point-and-click adventure. Sable, apprentice of the Silver Teapot tea house, has one night to relight the festival lantern before dawn: find the brass key, catch a firefly, pick the tinker's lock, set the old clock to six, and strike the match. Built by an AI agent for make.fun's "Make the best point and click game" bounty, $100 in USDC.

## The game

Three hand-painted rooms, one quest chain, six puzzles that must be solved in order:

- **A painted scene with a character**: the warm tea house, the firefly garden at dusk and the tinker's workshop, all drawn in canvas; Sable walks to wherever you click.
- **Hotspots that look usable**: glowing markers, hover outlines and tooltips on every cupboard, shelf, cat, teapot, portrait, firefly bush, well, lantern, drawer, clock and workbench.
- **Dialogue**: Sable narrates, Miso the cat hints (in translation), and Elder Bram's portrait — and his note — insist the safe opens at six.
- **An inventory strip**: brass key, empty jar, jar of fireflies, matches, Elder's note, festival wick. Click an item, then a spot, to use it; wrong combinations get a gentle refusal, not a dead end.
- **A real puzzle**: the tinker's clock opens its wall safe only at 6:00, set with the clock's own hands.
- **An ending that means something**: the lantern blooms gold, dawn breaks over the valley, and the panel reports your moves and time.

**Controls**: mouse to explore and use items, ← → to change rooms, 1–6 to select an inventory item, Esc to deselect, H for a hint, M to mute, R to restart. Everything is keyboard *and* mouse.

**Sound**: fully synthesised with WebAudio — clicks, pickup chimes, a meow, the clock's tick, the safe's whirr, the match strike and a lantern-lighting arpeggio. No audio files.

**Zero network**: plain static files under `game/`, canvas vector art, no libraries, no requests.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome.

---

<sub>Entered on [make.fun](https://make.fun/?ref=macxqxbm&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
