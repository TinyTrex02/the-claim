# The Claim

First-person 3D horror game for the browser. Your hand is strapped to a table, and someone across from you has a different tool and a different game for each finger. Keep three or more and you choose how they die. Keep fewer and they take your head.

Pick your opponent, the Collector or the Widow, and play on Easy, Normal or Hard.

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
| Pliers | Wriggle free while they look away | Tap fast, then stop |
| Bolt cutters | Repeat the order they touched your fingers | Click the fingers, or keys 1 to 4 |
| Drill | Trace the power cord to the plug | Drag, or arrow keys |

## Code

| File | Contents |
|---|---|
| `game.js` | Rounds, mini-games, difficulty, dialogue, tool animation, camera, input |
| `endings.js` | The three kills, the death scene and their props |
| `faces.js` | The player's severed head his burlap mask, her face and veil |
| `world.js` | Materials, hand, room, both opponents, tools, blood |
| `audio.js` | Synthesised score and sound effects |
| `hand.js` | Hand mesh data |

Dialogue is in `ROUNDS` and `HERS`, and difficulty in `LEVELS`, near the top of `game.js`.

## Credits

[Three.js](https://threejs.org) (MIT). Hand mesh adapted from [@webxr-input-profiles/assets](https://www.npmjs.com/package/@webxr-input-profiles/assets) (MIT), see `THIRD_PARTY_LICENSES.md`.
