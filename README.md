# The Claim

First-person 3D horror game for the browser. Your hand is strapped to a table, and a masked man has a different tool and a different game for each finger. Keep three or more and you choose how he dies. Keep fewer and he takes your head.

**18+.** Contains graphic mutilation, blood and loud sounds.

**[Play it in your browser](https://tinytrex02.github.io/the-claim/)**

## Run locally

```bash
python3 -m http.server 8000
```

Open http://localhost:8000. Three.js loads from a CDN, so you need to be online. There is no build step.

## Controls

| Round | Game | Input |
|---|---|---|
| Hammer | Stop the marker in the zone | Click, tap or Space |
| Knife | Dodge the blade | Left and right arrows, or tap either side |
| Pliers | Wriggle free while he looks away | Tap fast, then stop |
| Bolt cutters | Repeat the order he touched your fingers | Click the fingers, or keys 1 to 4 |
| Drill | Trace the power cord to the plug | Drag, or arrow keys |

## Code

| File | Contents |
|---|---|
| `game.js` | Rounds, mini-games, difficulty, dialogue, tool animation, camera, input |
| `endings.js` | The three kills, the death scene and their props |
| `faces.js` | The player's severed head and his burlap mask |
| `world.js` | Materials, hand, room, the man, tools, blood |
| `audio.js` | Synthesised score and sound effects |
| `hand.js` | Hand mesh data |

Difficulty and dialogue are in `ROUNDS` at the top of `game.js`.

## Credits

[Three.js](https://threejs.org) (MIT). Hand mesh adapted from [@webxr-input-profiles/assets](https://www.npmjs.com/package/@webxr-input-profiles/assets) (MIT), see `THIRD_PARTY_LICENSES.md`.
