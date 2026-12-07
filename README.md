# best-point-and-click-game-20261206-

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sakura95-dot/best-point-and-click-game-20261206-/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Sakura95-dot/best-point-and-click-game-20261206-/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Mara and the Last Lantern** — an original point-and-click adventure in one
painted scene: a lighthouse keeper's cottage at dusk. Mara, the young keeper's
apprentice in her yellow raincoat, must light the great lantern before the
storm reaches the ships out on the Grey Sea. The lantern is dark: its wick is
damp, its tank is empty, and the only flint belongs to Old Bram — who will not
hand it over until someone finds his missing cat, Pip.

Three story-driven puzzles, in order: find the last brass oil can in the
cupboard; find Pip hiding behind the heavy curtain (Bram remembers the favour
and hands over his flint); then dry the wick with the rag, fill the tank with
oil, and strike the flint — the beam sweeps the sea and the ships turn for
home. Bram's dialogue changes with Mara's progress, and wrong item
combinations get contextual answers instead of a generic failure. Everything
is drawn in code on a canvas and the sounds are synthesized with WebAudio: no
external assets, no network requests. Mouse and full keyboard play (Tab/Enter,
1–3, Esc, P, M, R), hover cursor feedback and hotspot labels.

The hand-in program is `main.ts` (Node 22, stdlib only): it copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` there. The
game itself is vanilla JS + canvas under `game/` (config, seeded RNG,
dialogue, state, input, renderer, audio, staged screenshot scenes, boot loop);
`screenshots/` holds 4 real renders of the game's own code (1280×720).

## Run it

```sh
node serve.ts        # play the game at http://localhost:8080 (desktop Chrome)
node main.ts         # write game/, screenshots/ and dossier.json to /output (or $MAKEFUN_OUTPUT_DIR)
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
