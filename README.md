# TIDELEDGER — read the current to set your depth, depth chooses the species, tension lands the fish, the ledger funds deeper water

[![make.fun competition](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/faris-ecohomes/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/faris-ecohomes/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Entered in the make.fun best fishing game bounty:
[https://make.fun/bounty/best-fishing-game-20261213-1200](https://make.fun/bounty/best-fishing-game-20261213-1200)

## The mechanic chain

1. **Read the current** — arrows in the water show which way the spot's
   current pushes your bait, and how hard. Stronger spots drift faster.
2. **Set the depth** — hold/release SPACE to charge the cast, then W/S
   to sink or lift the bait through five labelled depth bands
   (Surface, Shoal, Kelp, Reef, Trench).
3. **Depth chooses the species** — 24 named species live in home bands;
   the right bait triples a species' interest, dawn/dusk stir the
   shallows, midday wakes the deep. A fish visibly approaches, then
   the bite window opens: press SPACE on the `!`.
4. **Tension lands it** — the hooked fish runs in surges. Reel while it
   rests; release while it runs, or line tension crosses the white
   snap mark and the line breaks.
5. **The ledger funds deeper water** — every catch is counted, weighed
   and priced in the catch ledger; coins buy 6 baits and 5 rods in the
   harbour shop, and reaching coin thresholds opens 6 spots from
   Harbour Steps to the Lantern Trench. A daily quest pays a bonus.

## Named scale

- 24 named species (Harbour Sprat to Trench Oarfish), each with its own
  depth band, fight pull, weight range, price and favourite bait, and
  5 named morphs each (Dawn / Storm / Golden / Elder / plain) with their
  own pull and price: **120 named fish** the ledger can log
- 5 depth bands, 6 fishing spots x 4 tide states = **24 named
  spot-tide conditions** (the tide turns every few casts, reversing
  the current and moving the feeding band), 6 baits, 5 rods,
  7 standing quests plus a generated quest per day
- A NEXT/FIX consequence strip: warns before the tide shifts, names
  the fix when tension nears the snap point or the bait has no eater
  in the current band
- Day clock (dawn/dusk/midday change what bites), species log x/24,
  best-fish record, snapped-line counter, day-worth ledger line

## Controls

- Hold SPACE / mouse: charge cast, release to throw
- W / S: raise / sink the bait
- SPACE on the `!`: hook; hold SPACE to reel, release on runs
- A / D: change spot · B: change bait · 1–3: buy shop rows

## Layout

- `game/src/current-and-depth.js` — bands, spots, species, baits, rods, quests, biter choice
- `game/src/tension-reel.js` — cast, sink and the surge/tension fight
- `game/src/species-ledger.js` — catch pricing, ledger, quests, shop
- `game/src/harbour-render.js` — sea cross-section, boat, line, fish, panels
- `game/src/tideledger-main.js` — game loop, input, day cycle

Static files, no build step, no network: open `game/index.html` via any
static server (`node serve.ts`).
