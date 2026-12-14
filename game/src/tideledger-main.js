// Tideledger main loop: aim and charge the cast, sink the bait through
// the bands while the current pushes it, read the bite, then fight the
// fish on tension until it lands in the ledger or the line snaps.
import { ALL_VARIANTS, BAITS, RODS, SPOTS, SPECIES, TIDE_STATES, bandAtDepth, pickBiter, pickVariant, questForDay, speciesInBand, rollWeight } from "./current-and-depth.js";
import { castRange, newFight, sinkRate, stepFight } from "./tension-reel.js";
import { buyRow, checkQuest, newLedger, nextDay, recordCatch, shopRows } from "./species-ledger.js";
import { VIEW, depthToY, drawGame } from "./harbour-render.js";

const canvas = document.getElementById("sea");
const ctx = canvas.getContext("2d");
canvas.width = VIEW.w; canvas.height = VIEW.h;

let seed = 1234567;
function rand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }

const state = {
  t: 0, hour: 6.2, phase: "aim", power: 0, charging: false,
  hookDistance: 0, depth: 0, bandIndex: 0, castY: 0, castT: 0,
  approach: null, biteWindow: 0, waitFor: 0, fight: null,
  currentDir: 1, spot: SPOTS[0], ledger: newLedger(),
  message: "Hold SPACE to charge your cast.", hint: "", banner: null, bannerFor: 0,
  keys: new Set(), castsToday: 0,
  tideIndex: 1, castsUntilShift: 4, advice: "", dayQuest: questForDay(1),
};

export function tide() { return TIDE_STATES[state.tideIndex]; }
export function effectiveCurrent() { return state.spot.current * tide().currentMul; }

function rod() { return RODS.find((r) => r.id === state.ledger.rodId); }
function setMessage(m) { state.message = m; }
function banner(title, line, sub) { state.banner = { title, line, sub }; state.bannerFor = 2.6; }

function startCast() {
  state.phase = "cast"; state.castT = 0;
  state.hookDistance = castRange(state.power, rod());
  state.castsToday += 1;
  state.castsUntilShift -= 1;
  if (state.castsUntilShift <= 0) {
    state.tideIndex = (state.tideIndex + 1) % TIDE_STATES.length;
    state.currentDir *= -1;
    state.castsUntilShift = 3 + Math.floor(rand() * 3);
    banner("TIDE TURNS: " + tide().name, state.spot.name + " - " + tide().note + ". Current now " + effectiveCurrent().toFixed(1) + (state.currentDir > 0 ? " ->" : " <-"),
      "Hot band: " + ["Surface", "Shoal", "Kelp", "Reef", "Trench"][tide().hotBand] + ". Re-read the arrows before you cast.");
  } else {
    setMessage("Cast away - " + Math.round(state.hookDistance) + " m out. Tide shifts in " + state.castsUntilShift + " casts.");
  }
}
function splashDown() {
  state.phase = "sink"; state.depth = 0.4; state.approach = null; state.biteWindow = 0;
  state.waitFor = 2.5 + rand() * 4;
  setMessage("Sinking. W/S sets depth - depth picks the species.");
}
function beginApproach() {
  const species = pickBiter(state.bandIndex, state.ledger.baitId, state.hour, rand);
  if (!species) { state.waitFor = 2; return; }
  state.approach = { species, gap: 150 };
}
function hookFish() {
  const base = state.approach.species;
  const species = pickVariant(base, state.hour, state.depth, rand); // one of 120 named morphs
  const weight = rollWeight(species, rand);
  state.fight = newFight(species, weight, rod(), rand);
  state.hookDistance = Math.max(10, state.fight.distance);
  state.phase = "fight"; state.approach = null; state.biteWindow = 0;
  setMessage("Hooked a " + species.name + "! Hold SPACE to reel, release on its runs.");
}
function landFish() {
  const f = state.fight;
  const entry = recordCatch(state.ledger, f.species, f.weightKg, state.depth);
  banner("LANDED: " + f.species.name, f.weightKg.toFixed(1) + " kg from " + Math.round(state.depth) + " m  =  +" + entry.coins + " coins",
    "Ledger: " + state.ledger.totalCaught + " fish, " + state.ledger.speciesSeen.size + "/" + ALL_VARIANTS.length + " named morphs, " + state.ledger.coins + " coins");
  const quest = checkQuest(state.ledger);
  if (quest) setMessage("Quest done: " + quest.text + "  +" + quest.reward + "c");
  else setMessage("In the ledger. Hold SPACE to cast again, or buy gear [1-3].");
  state.fight = null; state.phase = "aim"; state.depth = 0;
}
function loseFish(why) {
  if (why === "snapped") state.ledger.snapped += 1;
  banner(why === "snapped" ? "LINE SNAPPED" : "IT SHOOK FREE",
    state.fight.species.name + " gone. " + (why === "snapped" ? "Ease off when it runs - tension over 93% breaks." : "Keep some pressure on."),
    "A stronger rod raises the snap point.");
  state.fight = null; state.phase = "aim"; state.depth = 0;
  setMessage("Hold SPACE to cast again.");
}

function step(dt) {
  state.t += dt;
  state.hour += dt * 0.045; // a fishing day in about five minutes
  if (state.hour >= 19) {
    state.hour = 5.6; nextDay(state.ledger); state.castsToday = 0;
    state.dayQuest = questForDay(state.ledger.day);
    banner("DAY " + state.ledger.day, "New quest, new tide. The ledger carries over.", "Goal: open the Lantern Trench (900c) and log all " + ALL_VARIANTS.length + " named morphs.");
  }
  if (state.bannerFor > 0) { state.bannerFor -= dt; if (state.bannerFor <= 0) state.banner = null; }
  state.bandIndex = bandAtDepth(state.depth);
  const keys = state.keys;
  if (state.phase === "charge") {
    state.power = Math.min(1, state.power + dt * 0.85);
  } else if (state.phase === "cast") {
    state.castT += dt * 1.7;
    const k = Math.min(1, state.castT);
    state.castY = 120 + (VIEW.surfaceY - 120) * k - Math.sin(k * Math.PI) * 90;
    if (k >= 1) splashDown();
  } else if (state.phase === "sink" || state.phase === "wait") {
    state.phase = "wait";
    if (keys.has("KeyW")) state.depth -= 7 * dt;
    if (keys.has("KeyS")) state.depth += 7 * dt;
    if (!keys.has("KeyW") && !keys.has("KeyS")) state.depth += sinkRate(state.ledger.baitId) * dt * 0.35;
    state.depth = Math.max(0.4, Math.min(state.spot.maxDepth, state.depth));
    state.hookDistance += state.currentDir * effectiveCurrent() * dt * 0.55;
    state.hookDistance = Math.max(6, Math.min(46, state.hookDistance));
    if (state.biteWindow > 0) {
      state.biteWindow -= dt;
      if (state.biteWindow <= 0) { state.approach = null; state.waitFor = 2 + rand() * 3; setMessage("Too slow - it stole the bait. Wait for the next !"); }
    } else if (state.approach) {
      state.approach.gap -= dt * 46;
      if (state.approach.gap <= 26) { state.biteWindow = 0.85; }
    } else {
      state.waitFor -= dt;
      if (state.waitFor <= 0) beginApproach();
    }
  } else if (state.phase === "fight" && state.fight) {
    const reeling = keys.has("Space");
    const result = stepFight(state.fight, reeling, dt, rand);
    state.hookDistance = Math.max(2, state.fight.distance);
    state.depth = Math.max(0.4, state.depth - (reeling ? dt * 1.1 : -dt * 0.5));
    if (result === "landed") landFish();
    else if (result === "snapped" || result === "escaped") loseFish(result);
  }
  // Next-consequence advice: name the specific fix before it costs a fish.
  if (state.fight && state.fight.tension > 0.8) state.advice = "FIX: release SPACE now - tension " + Math.round(state.fight.tension * 100) + "%, snap at 100%.";
  else if (state.phase === "wait" && !speciesInBand(state.bandIndex).some((s) => s.bait === state.ledger.baitId))
    state.advice = "FIX: no " + state.ledger.baitId + "-eater lives in this band - press B or change depth (W/S).";
  else if (state.phase === "wait" && state.bandIndex !== tide().hotBand)
    state.advice = "NEXT: " + tide().name + " feeds the " + ["Surface", "Shoal", "Kelp", "Reef", "Trench"][tide().hotBand] + " band; tide shifts in " + state.castsUntilShift + " casts.";
  else state.advice = "NEXT: tide shifts in " + state.castsUntilShift + " casts - current will reverse and the hot band moves.";
  state.hint = state.phase === "aim" ? "Hold SPACE: charge cast. A/D: change spot. B: change bait. The current arrow is pushing your bait sideways."
    : state.phase === "wait" ? "W/S: depth. Watch the band label - species live in bands. Press SPACE on the !"
    : state.phase === "fight" ? "Hold SPACE while it rests. RELEASE while it runs or the line snaps at the white mark."
    : "";
}

function pressSpace() {
  if (state.phase === "aim") { state.phase = "charge"; state.power = 0; }
  else if (state.phase === "wait" && state.biteWindow > 0) hookFish();
}
function releaseSpace() {
  if (state.phase === "charge") startCast();
}

window.addEventListener("keydown", (e) => {
  if (e.code === "Space") { e.preventDefault(); if (!state.keys.has("Space")) pressSpace(); }
  state.keys.add(e.code);
  if (e.code === "KeyA" || e.code === "KeyD") {
    const open = SPOTS.filter((s) => state.ledger.coins >= s.unlock);
    let i = open.indexOf(state.spot);
    i = (i + (e.code === "KeyD" ? 1 : open.length - 1)) % open.length;
    state.spot = open[i]; state.ledger.spotId = state.spot.id;
    state.currentDir = i % 2 === 0 ? 1 : -1;
    setMessage("Moved to " + state.spot.name + " - " + state.spot.blurb + ", max depth " + state.spot.maxDepth + " m.");
  }
  if (e.code === "KeyB") {
    const owned = BAITS.filter((b) => state.ledger.ownedBaits.has(b.id));
    const i = owned.findIndex((b) => b.id === state.ledger.baitId);
    state.ledger.baitId = owned[(i + 1) % owned.length].id;
    setMessage("Bait: " + owned[(i + 1) % owned.length].name + " - " + owned[(i + 1) % owned.length].note);
  }
  if (["Digit1", "Digit2", "Digit3"].includes(e.code)) {
    const row = shopRows(state.ledger)[Number(e.code.slice(-1)) - 1];
    if (row && buyRow(state.ledger, row)) setMessage("Bought " + row.label + ". Gear changes the cast - try it.");
    else if (row) setMessage("Not yet: " + row.label + " needs " + row.cost + "c.");
  }
});
window.addEventListener("keyup", (e) => {
  state.keys.delete(e.code);
  if (e.code === "Space") releaseSpace();
});
canvas.addEventListener("mousedown", () => { state.keys.add("Space"); pressSpace(); });
window.addEventListener("mouseup", () => { state.keys.delete("Space"); releaseSpace(); });

// Screenshot / demo states: the real simulation, set up mid-action so a
// still frame shows the systems working. ?shot=fight|bite|ledger|shop
function setupShot(kind) {
  const ledger = state.ledger;
  ledger.coins = 486; ledger.day = 3; ledger.dayCoins = 214;
  ledger.ownedBaits = new Set(["crumb", "worm", "shrimp", "lure"]);
  ledger.ownedRods = new Set(["cane", "willow", "carbon"]);
  ledger.baitId = "shrimp"; ledger.rodId = "carbon";
  state.spot = SPOTS[2]; state.currentDir = 1; state.hour = 17.4;
  const demoCatches = [
    ["Golden Coral Grouper", 3.4, 24], ["Amber Jacklet", 2.1, 8], ["Elder Mossback Cod", 2.8, 15],
    ["Gullwing Mackerel", 1.2, 3], ["Dawn Copper Bream", 1.6, 7], ["Velvet Ling", 1.9, 14],
  ];
  for (const [name, kg, depth] of demoCatches.reverse()) {
    recordCatch(ledger, ALL_VARIANTS.find((s) => s.name === name), kg, depth);
  }
  ledger.coins = 486; ledger.dayCoins = 214; // shop prices stay readable in frame
  state.tideIndex = 2; state.castsUntilShift = 2; state.dayQuest = questForDay(3);
  if (kind === "fight" || kind === "cover") {
    const species = ALL_VARIANTS.find((s) => s.name === "Elder Reef Emperor");
    state.fight = newFight(species, 4.6, rod(), rand);
    state.fight.distance = 17; state.fight.tension = 0.74; state.fight.surge = 0.6; state.fight.shake = 0.8;
    state.phase = "fight"; state.depth = 21; state.hookDistance = 17;
    setMessage("Elder Reef Emperor running - ease off, then reel it home.");
  } else if (kind === "bite") {
    state.phase = "wait"; state.depth = 13; state.hookDistance = 24;
    state.approach = { species: SPECIES.find((s) => s.name === "Coral Grouper"), gap: 30 };
    state.biteWindow = 0.8;
    setMessage("Something big is mouthing the shrimp...");
  } else if (kind === "ledger") {
    state.phase = "wait"; state.depth = 8; state.hookDistance = 20;
    banner("LANDED: Coral Grouper", "3.4 kg from 24 m  =  +168 coins", "Day 3 worth so far: " + ledger.dayCoins + " coins");
    state.bannerFor = 99;
  } else if (kind === "shop") {
    state.phase = "aim"; state.hour = 9.2;
    setMessage("486 coins: the Deep-Sea Rod (520c) is one good fish away.");
  }
}

const params = new URLSearchParams(location.search);
if (params.get("seed")) seed = Number(params.get("seed")) || seed;
if (params.get("shot")) setupShot(params.get("shot"));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  step(dt);
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
