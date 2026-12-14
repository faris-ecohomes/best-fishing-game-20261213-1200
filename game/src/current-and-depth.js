// Tideledger data: the current you read sets the depth you can hold,
// the depth band chooses which species can find the bait.
export const DEPTH_BANDS = [
  { id: "surface", name: "Surface 0-4m", top: 0, bottom: 4, tint: "#2e8fb8" },
  { id: "shoal", name: "Shoal 4-10m", top: 4, bottom: 10, tint: "#22749e" },
  { id: "kelp", name: "Kelp 10-18m", top: 10, bottom: 18, tint: "#185a80" },
  { id: "reef", name: "Reef 18-28m", top: 18, bottom: 28, tint: "#124463" },
  { id: "trench", name: "Trench 28-42m", top: 28, bottom: 42, tint: "#0b3049" },
];

export const SPOTS = [
  { id: "harbour", name: "Harbour Steps", unlock: 0, current: 0.4, maxDepth: 14, blurb: "calm, shallow, forgiving" },
  { id: "kelpbed", name: "Kelp Bed", unlock: 60, current: 0.9, maxDepth: 20, blurb: "weed holds shy fish" },
  { id: "lighthouse", name: "Lighthouse Reef", unlock: 160, current: 1.4, maxDepth: 30, blurb: "cross-current, rich reef" },
  { id: "wreck", name: "Sunken Wreck", unlock: 320, current: 1.1, maxDepth: 34, blurb: "old iron, old fish" },
  { id: "dropoff", name: "The Drop-Off", unlock: 560, current: 1.9, maxDepth: 42, blurb: "the shelf falls away" },
  { id: "abyss", name: "Lantern Trench", unlock: 900, current: 2.4, maxDepth: 42, blurb: "things glow down here" },
];

// 24 named species. band = home depth, pull = fight strength,
// value = coins per kg, bait = the bait it cannot resist.
export const SPECIES = [
  { name: "Harbour Sprat", band: 0, pull: 0.5, kg: [0.1, 0.4], value: 6, bait: "crumb", body: "#cfd8dc", fin: "#90a4ae", shape: "slim" },
  { name: "Silver Dace", band: 0, pull: 0.7, kg: [0.2, 0.8], value: 9, bait: "crumb", body: "#e8eef2", fin: "#b0bec5", shape: "slim" },
  { name: "Sun Perch", band: 0, pull: 0.9, kg: [0.3, 1.1], value: 12, bait: "worm", body: "#f6c453", fin: "#e07a2f", shape: "round" },
  { name: "Gullwing Mackerel", band: 0, pull: 1.3, kg: [0.4, 1.6], value: 16, bait: "shrimp", body: "#4fa3a5", fin: "#1d5c63", shape: "slim" },
  { name: "Copper Bream", band: 1, pull: 1.1, kg: [0.5, 2.0], value: 18, bait: "worm", body: "#c97b4a", fin: "#8a4b24", shape: "round" },
  { name: "Kelp Wrasse", band: 1, pull: 1.2, kg: [0.4, 1.8], value: 20, bait: "shrimp", body: "#5da85f", fin: "#2f6b34", shape: "round" },
  { name: "Blue Runner", band: 1, pull: 1.6, kg: [0.6, 2.4], value: 24, bait: "lure", body: "#3d7bd9", fin: "#1c3f73", shape: "slim" },
  { name: "Amber Jacklet", band: 1, pull: 1.9, kg: [0.8, 3.2], value: 30, bait: "lure", body: "#d9a03d", fin: "#8a5f14", shape: "slim" },
  { name: "Mossback Cod", band: 2, pull: 1.5, kg: [0.9, 3.6], value: 28, bait: "worm", body: "#7a8b5a", fin: "#47543a", shape: "heavy" },
  { name: "Velvet Ling", band: 2, pull: 1.7, kg: [0.7, 3.0], value: 34, bait: "squid", body: "#6b4a7a", fin: "#3d2747", shape: "eel" },
  { name: "Coral Grouper", band: 2, pull: 2.1, kg: [1.2, 4.5], value: 42, bait: "shrimp", body: "#d96a5a", fin: "#8a3325", shape: "heavy" },
  { name: "Ghost Mullet", band: 2, pull: 1.4, kg: [0.5, 2.2], value: 38, bait: "glow", body: "#dfe9e4", fin: "#9fb8ad", shape: "slim" },
  { name: "Ironjaw Pike", band: 3, pull: 2.4, kg: [1.5, 5.5], value: 52, bait: "lure", body: "#5a6e7a", fin: "#2c3a42", shape: "slim" },
  { name: "Reef Emperor", band: 3, pull: 2.6, kg: [1.8, 6.5], value: 64, bait: "squid", body: "#b83a5e", fin: "#6e1c38", shape: "round" },
  { name: "Wreck Conger", band: 3, pull: 2.8, kg: [2.0, 7.5], value: 58, bait: "squid", body: "#4a4a3a", fin: "#26261c", shape: "eel" },
  { name: "Moon Trevally", band: 3, pull: 2.3, kg: [1.4, 5.0], value: 70, bait: "glow", body: "#aebfd9", fin: "#5a6e94", shape: "round" },
  { name: "Storm Tuna", band: 3, pull: 3.2, kg: [3.0, 9.0], value: 85, bait: "lure", body: "#2c4a7a", fin: "#14263f", shape: "heavy" },
  { name: "Lanternfish", band: 4, pull: 1.8, kg: [0.3, 1.2], value: 90, bait: "glow", body: "#3a5a8a", fin: "#ffd76a", shape: "slim" },
  { name: "Abyssal Hake", band: 4, pull: 2.9, kg: [2.5, 8.0], value: 95, bait: "squid", body: "#8a8fa8", fin: "#4a4e63", shape: "heavy" },
  { name: "Glass Eel King", band: 4, pull: 3.0, kg: [1.0, 4.0], value: 130, bait: "glow", body: "#cfe8e2", fin: "#7ab8a8", shape: "eel" },
  { name: "Trench Oarfish", band: 4, pull: 3.6, kg: [4.0, 12.0], value: 150, bait: "glow", body: "#d94a4a", fin: "#8a1f1f", shape: "eel" },
  { name: "Old Man Snapper", band: 2, pull: 2.7, kg: [2.2, 7.0], value: 76, bait: "shrimp", body: "#c45a3a", fin: "#7a2f1c", shape: "heavy" },
  { name: "Dawn Herring", band: 1, pull: 0.8, kg: [0.2, 0.9], value: 11, bait: "crumb", body: "#b8c8d4", fin: "#6e8898", shape: "slim" },
  { name: "Tidepool Goby", band: 0, pull: 0.4, kg: [0.1, 0.3], value: 8, bait: "worm", body: "#a88a5a", fin: "#6e5527", shape: "round" },
];

export const BAITS = [
  { id: "crumb", name: "Bread Crumb", cost: 0, note: "sprats love it" },
  { id: "worm", name: "Harbour Worm", cost: 25, note: "perch, bream, cod" },
  { id: "shrimp", name: "Pink Shrimp", cost: 70, note: "mackerel to grouper" },
  { id: "lure", name: "Brass Lure", cost: 140, note: "fast hunters strike" },
  { id: "squid", name: "Squid Strip", cost: 260, note: "deep mouths open" },
  { id: "glow", name: "Glow Midge", cost: 450, note: "trench light-bait" },
];

export const RODS = [
  { id: "cane", name: "Cane Pole", cost: 0, strength: 1.0, cast: 1.0, note: "grandfather's" },
  { id: "willow", name: "Willow Rod", cost: 90, strength: 1.35, cast: 1.15, note: "bends, forgives" },
  { id: "carbon", name: "Carbon Rod", cost: 240, strength: 1.8, cast: 1.35, note: "light and sure" },
  { id: "deepsea", name: "Deep-Sea Rod", cost: 520, strength: 2.5, cast: 1.6, note: "built for the trench" },
  { id: "tideglass", name: "Tideglass Rod", cost: 980, strength: 3.4, cast: 1.9, note: "sings at full bend" },
];

export const QUESTS = [
  { id: "q1", text: "Land 5 fish today", kind: "count", target: 5, reward: 40 },
  { id: "q2", text: "Earn 120 coins from catches", kind: "coins", target: 120, reward: 60 },
  { id: "q3", text: "Catch a fish over 3 kg", kind: "weight", target: 3, reward: 80 },
  { id: "q4", text: "Log 3 different species", kind: "species", target: 3, reward: 70 },
  { id: "q5", text: "Fish below 18 m and land one", kind: "deep", target: 18, reward: 100 },
  { id: "q6", text: "Land 8 fish today", kind: "count", target: 8, reward: 110 },
  { id: "q7", text: "Earn 400 coins from catches", kind: "coins", target: 400, reward: 160 },
];

export function bandAtDepth(depth) {
  for (let i = DEPTH_BANDS.length - 1; i >= 0; i--) {
    if (depth >= DEPTH_BANDS[i].top) return i;
  }
  return 0;
}

export function speciesInBand(bandIndex) {
  return SPECIES.filter((s) => s.band === bandIndex);
}

// Which fish notices the bait: band match is required, the right bait
// triples its interest, dawn and dusk double the shallow bands.
export function pickBiter(bandIndex, baitId, hour, rand) {
  const pool = speciesInBand(bandIndex);
  if (!pool.length) return null;
  const weights = pool.map((s) => {
    let w = 1;
    if (s.bait === baitId) w *= 3.2;
    if ((hour < 7 || hour > 17) && bandIndex <= 1) w *= 1.8;
    if (hour >= 11 && hour <= 14 && bandIndex >= 3) w *= 1.5;
    return w;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = rand() * total;
  for (let i = 0; i < pool.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

// --- Generated named scale -------------------------------------------
// Every species has five named morphs (season/depth variants), so the
// ledger can log 24 x 5 = 120 distinct named fish, each really
// catchable: a morph shifts fight pull and price, and the rare ones
// only bite at their hour. Names are generated, the fish are real.
export const MORPHS = [
  { id: "plain", prefix: "", pullMul: 1.0, valueMul: 1.0, hour: null, weight: 46 },
  { id: "dawn", prefix: "Dawn ", pullMul: 1.1, valueMul: 1.5, hour: "dawn", weight: 18 },
  { id: "storm", prefix: "Storm ", pullMul: 1.35, valueMul: 1.9, hour: "storm", weight: 12 },
  { id: "golden", prefix: "Golden ", pullMul: 1.2, valueMul: 3.2, hour: null, weight: 5 },
  { id: "elder", prefix: "Elder ", pullMul: 1.55, valueMul: 2.6, hour: "deep", weight: 9 },
];

export const ALL_VARIANTS = [];
for (const species of SPECIES) {
  for (const morph of MORPHS) {
    ALL_VARIANTS.push({
      name: morph.prefix + species.name,
      base: species.name, morph: morph.id, band: species.band,
      bait: species.bait, body: species.body, fin: species.fin, shape: species.shape,
      kg: species.kg, pull: species.pull * morph.pullMul,
      value: Math.round(species.value * morph.valueMul),
    });
  }
}

export function pickVariant(species, hour, depth, rand) {
  const pool = MORPHS.filter((m) =>
    m.hour === null ||
    (m.hour === "dawn" && (hour < 7.5 || hour > 16.5)) ||
    (m.hour === "storm" && depth > 12) ||
    (m.hour === "deep" && depth > 16));
  let total = pool.reduce((sum, m) => sum + m.weight, 0);
  let roll = rand() * total;
  let morph = pool[0];
  for (const m of pool) { roll -= m.weight; if (roll <= 0) { morph = m; break; } }
  return ALL_VARIANTS.find((v) => v.base === species.name && v.morph === morph.id);
}

// 6 spots x 4 tide states = 24 named spot conditions; the tide turns
// every few casts and rewrites current strength and which band feeds.
export const TIDE_STATES = [
  { id: "slack", name: "Slack Tide", currentMul: 0.5, hotBand: 0, note: "surface fish rise" },
  { id: "flood", name: "Flood Tide", currentMul: 1.3, hotBand: 1, note: "shoal feeds hard" },
  { id: "ebb", name: "Ebb Tide", currentMul: 1.6, hotBand: 2, note: "kelp ambush hour" },
  { id: "deeppull", name: "Deep Pull", currentMul: 2.0, hotBand: 4, note: "trench mouths open" },
];

export const SPOT_CONDITIONS = [];
for (const spot of SPOTS) {
  for (const tide of TIDE_STATES) {
    SPOT_CONDITIONS.push({ spot: spot.id, tide: tide.id, name: spot.name + " - " + tide.name });
  }
}

// Generated daily quests: template x target species/band, seeded by day,
// so no two days ask for exactly the same thing.
export function questForDay(day) {
  const templates = [
    (s) => ({ text: "Land a " + s.name + " today", kind: "named", target: s.name, reward: 90 }),
    (s) => ({ text: "Log any " + s.name + " morph (x5 exist)", kind: "named", target: s.name, reward: 120 }),
    (s) => ({ text: "Beat 2.5 kg with a " + s.name, kind: "namedWeight", target: s.name, reward: 140 }),
  ];
  const species = SPECIES[(day * 7 + 3) % SPECIES.length];
  return templates[day % templates.length](species);
}

export function rollWeight(species, rand) {
  const [lo, hi] = species.kg;
  const skew = Math.pow(rand(), 1.6); // big ones are rare
  return Math.round((lo + (hi - lo) * skew) * 10) / 10;
}
