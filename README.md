# The Claim

A first-person 3D horror game. Your hand is strapped to a table, and someone in a mask has a different tool for each finger. Beat five short games to keep your fingers. Win, and you choose how your captor dies.

**Play it here: [tinytrex02.github.io/the-claim](https://tinytrex02.github.io/the-claim/)**

Runs in a desktop browser. Best with headphones.

**For players 18 and over.** Contains graphic mutilation, blood and loud sounds.

![A man in a stitched burlap mask holds up a hammer across a wooden table](docs/screenshot.jpg)

| | |
| --- | --- |
| ![A long blade comes down between the fingers of your strapped hand](docs/knife.jpg) | ![A power cord hangs in the air with a spark at one end and a plug at the other](docs/cord.jpg) |
| **Knife:** move before the blade lands. | **Drill:** follow the cord and pull the plug. |
| ![The Widow, her face under an orange veil, holds up a hammer](docs/widow.jpg) | ![You point a chainsaw at the Collector](docs/chainsaw.jpg) |
| **The Widow:** the veil comes off after the second finger. | **Your turn:** three ways to end it. |

## Controls

| Part | What you do | Mouse or touch | Keyboard |
| --- | --- | --- | --- |
| Hammer | Stop the marker in the pale zone | Click or tap | Space |
| Knife | Dodge the blade | Click or tap either side | Left and right arrows, or A and D |
| Pliers | Wriggle free, and freeze when you are watched | Tap fast | Space |
| Bolt cutters | Repeat the order your fingers were touched | Click the fingers | 1 to 4 |
| Drill | Trace the cord to the plug | Drag the spark | Arrow keys |
| Your turn | Pick a kill, then follow the prompt | Click, hold or drag | 1 to 3, then Space |

## How it works

- **Opponents:** play against the Collector or the Widow. Each one says different things to you.
- **Difficulty:** Easy, Normal and Hard change the speed, your time to react and how much a mistake costs.
- **Fingers:** every mistake hurts the finger. Take too much damage and you lose it.
- **Endings:** keep three or more fingers and you get your turn. Keep fewer and you lose your head.

## Run locally

The game is static files with no build step:

```sh
git clone https://github.com/TinyTrex02/the-claim.git
cd the-claim
python3 -m http.server 8000
```

Then open http://localhost:8000. You need to be online, because Three.js and the fonts load from CDNs.

## Code

| File | Purpose |
| --- | --- |
| `index.html` | Page, menus and styles |
| `game.js` | Rounds, difficulty, dialogue, camera and input |
| `endings.js` | The three kills and the death scene |
| `world.js` | Room, hands, both opponents, tools and blood |
| `faces.js` | Masks, faces and hair |
| `audio.js` | Synthesised music and sound effects |
| `hand.js` | Hand mesh data |

## Credits

[Three.js](https://threejs.org) (MIT). Hand mesh adapted from [@webxr-input-profiles/assets](https://www.npmjs.com/package/@webxr-input-profiles/assets) (MIT), see `THIRD_PARTY_LICENSES.md`.
