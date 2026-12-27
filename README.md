# AERALIS — Ride a Wind Dragon Across 27 Floating Islands · 4 Quests, 36 Crystals, 9 Photo Spots, Festival Finale

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/gunnnntn/open-world-entry2-bot/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/gunnnntn/open-world-entry2-bot/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

Entered on [make.fun](https://make.fun/bounty/best-open-world-game-20261224-0000) — Make the best open world game.

**Open-world dragon flight in your browser — no download.** Mount your wind
dragon on the first screen, follow the glowing wind-route ribbons and thermal
updrafts between **27 named floating islands** (Kepulauan Langit, the Sky
Archipelago), and light the Festival of Winds.

![Dragon flight over the archipelago](screenshots/1-vista.jpg)
![World map — 27 islands](screenshots/2-map.jpg)
![Village quest dialogue](screenshots/3-quest.jpg)
![Festival of Winds finale](screenshots/4-finale.jpg)

## What's in the world

- **27 named islands, 12 biomes** — Sky Village, Mushroom Forest, Crystal
  Desert, Frozen Peak, Volcanic Ember, Ancient Ruins, Sky Lake, Rainforest,
  Wind Savanna, Sky Lighthouse, Floating Market, Blue Karst, Fisher Village,
  Dusk Port Town, Flower Garden, Cloud Library, Tea Gardens, Observatory,
  Windmill Village, Violet Mine, Sun Temple, Whale Port, Aurora Forest,
  Night Market, Giant Waterfall, Cloud Fortress, Lavender Fields — each with
  its own landmark, vegetation and inhabitants.
- **Wind dragon flight** — mount with `F` right at spawn; boost, climb, dive,
  bank and roar (`G`). On foot: run, jump, and hold `Space` to glide, riding
  **thermal updrafts** to climb.
- **Wind routes** — glowing gold ribbons arc island to island; the task beacon
  shows live distance in metres (`TASK 2/4 … 1,240m`).
- **4 chained quests** to the Festival of Winds finale (sky leaves → lighthouse
  gear → three vistas → five lanterns), then endless parcel deliveries.
- **36 wind crystals, 9 photo spots, 18 named NPCs** with roles and routines,
  island-visit counter (`Islands 11/27`), score popups and particle bursts.
- **Full atlas world map** (`M`) with every island named, wind routes, task pin
  and click-to-fast-travel; minimap + compass HUD with counters.
- Golden-hour spawn, day/night cycle, weather, procedural WebAudio (wind that
  follows your speed, dragon roar, bells, birds), versioned autosave.

## Controls (desktop keyboard + mouse)

- `W A S D` move · `Shift` run · `Space` jump / hold while falling to glide
- Drag mouse: camera · mouse wheel: zoom
- `E` talk / pick / light · `F` mount/dismount dragon
- Flying: `W` forward · `A`/`D` turn · `Space`/`C` climb/dive · `Shift` boost · `G` roar
- `M` world map + fast travel · `H`/`Esc` pause & settings · `T` weather · `Y` time · `N` mute

## Run it

One static file plus local Three.js — fully offline:

```sh
python3 -m http.server 8931 --directory game
# http://127.0.0.1:8931/index.html
```

`main.ts` copies `game/` + `screenshots/` to `/output`
(`MAKEFUN_OUTPUT_DIR` outside the grader) and writes `dossier.json`.
QA: `qa/playtest.mjs` (full loop to the finale) and `qa/upgrade-shots.mjs`
(1280×800 screenshots). Design numbers: `BLUEPRINT.md`.
Submission pitch text: `PITCH.md`.
