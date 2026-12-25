# The Claim

First-person 3D horror timing game for the browser. Your hand is strapped to a table, and a masked man has one tool for each finger. Hit the zone to keep them.

**18+.** Contains graphic mutilation, blood and loud sounds.

**[Play it in your browser](https://tinytrex02.github.io/the-claim/)**

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Three.js loads from a CDN, so you need to be online. There is no build step.

## Controls

Click, tap or Space. Some rounds are timed taps, others are hold and release.

## Code

| File | Contents |
|---|---|
| `game.js` | Rounds, difficulty, dialogue, tool animation, camera, input |
| `world.js` | Materials, hand, room, the man, tools, blood |
| `audio.js` | Synthesised score and sound effects |
| `hand.js` | Hand mesh data |

Difficulty and dialogue are in `ROUNDS` at the top of `game.js`.

## Credits

[Three.js](https://threejs.org) (MIT). Hand mesh adapted from [@webxr-input-profiles/assets](https://www.npmjs.com/package/@webxr-input-profiles/assets) (MIT), see `THIRD_PARTY_LICENSES.md`.
