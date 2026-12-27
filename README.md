# AERALIS — Blow the Islands Into a Road

**One world-changing mechanic:** your wind dragon's breath physically shifts
floating islands across the sky until they lock, bridge by bridge, into one
permanent road — **ISLANDS LINKED x/27**.

Aeralis v2 is the next foundation after the make.fun open-world entry
(2780/7575, judge 57.74%): the lesson (L-103) was that winners have ONE
world-changing verb in the title and first screenshot, not a feature list.
This repo is **not** a bounty submission; it is the rebuilt game.

![Blowing an island into the road](screenshots/1-road.jpg)
![Island mid-shift](screenshots/2-midshift.jpg)
![Atlas — the sky road](screenshots/3-maproad.jpg)
![The complete sky road, 27/27](screenshots/4-finale-road.jpg)

## The mechanic

- Mount your dragon (`F`) on the first screen, follow the gold beacon to the
  next island in the chain, and **hold `Space` (or hold click)** facing it.
- The whole island — terrain, houses, landmark, villagers, crystals — slides
  and rotates across the sky toward a pulsing gold ring, leaning into the
  wind, while the following island pre-shifts in the same gust.
- When it locks into its road slot, a permanent bridge builds itself between
  the islands. Bridges are walkable: the road you blew into place is a real
  road you can cross on foot, island by island, all 27.
- HUD counts **ISLANDS LINKED x/27** with live distance and shift-left metres;
  the atlas (`M`) draws the gold road solid where linked and dashed where the
  road is still to be blown into place.

## The world around it

27 named floating islands, 12 biomes, a landmark and inhabitants per island,
18 named NPCs, 36 wind crystals, 9 photo spots, 4 chained village quests to
the Festival of Winds, parcel deliveries, thermal updrafts, day/night cycle,
weather, procedural WebAudio, versioned autosave (road progress included).

## Controls (desktop keyboard + mouse)

- `W A S D` move · `Shift` run · `Space` jump / hold while falling to glide
- Drag mouse: camera · mouse wheel: zoom · `E` talk / pick / light
- `F` mount/dismount dragon
- Flying: `W` forward · `A`/`D` turn · **`Space` / hold click: BLOW the next
  island into the road** · `R`/`C` climb/dive · `Shift` boost · `G` roar
- `M` atlas + fast travel · `H`/`Esc` pause & settings · `T` weather ·
  `Y` time · `N` mute

## Run it

One static file plus local Three.js — fully offline:

```sh
python3 -m http.server 8931 --directory game
# http://127.0.0.1:8931/index.html
```

Design numbers: `BLUEPRINT-V2.md` (blueprint = code).
QA: `qa/playtest-v2.mjs` (blow → island moves → linked rises → bridge
walkable → atlas → festival → 27/27) and `qa/shots-v2.mjs`
(title/road/midshift/maproad/finale-road at 1280×800, headless SwiftShader).
