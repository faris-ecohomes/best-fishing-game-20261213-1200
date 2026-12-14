// The ledger: every landed fish is counted, weighed and priced here,
// and what the day was worth funds the harbour shop's better gear,
// which is what opens the deeper spots.
import { BAITS, QUESTS, RODS, SPOTS } from "./current-and-depth.js";

export function newLedger() {
  return {
    coins: 30,
    day: 1,
    dayCoins: 0,
    catches: [], // {name, kg, coins, depth, day}
    speciesSeen: new Set(),
    bestKg: 0,
    questIndex: 0,
    questDone: false,
    baitId: "crumb",
    rodId: "cane",
    ownedBaits: new Set(["crumb"]),
    ownedRods: new Set(["cane"]),
    spotId: "harbour",
    totalCaught: 0,
    snapped: 0,
  };
}

export function priceCatch(species, weightKg, depth) {
  const depthBonus = 1 + Math.max(0, depth - 10) * 0.012;
  return Math.max(1, Math.round(species.value * weightKg * depthBonus));
}

export function recordCatch(ledger, species, weightKg, depth) {
  const coins = priceCatch(species, weightKg, depth);
  const entry = { name: species.name, kg: weightKg, coins, depth: Math.round(depth), day: ledger.day };
  ledger.catches.unshift(entry);
  ledger.coins += coins;
  ledger.dayCoins += coins;
  ledger.totalCaught += 1;
  ledger.speciesSeen.add(species.name);
  ledger.bestKg = Math.max(ledger.bestKg, weightKg);
  return entry;
}

export function currentQuest(ledger) {
  return QUESTS[ledger.questIndex % QUESTS.length];
}

export function questProgress(ledger) {
  const quest = currentQuest(ledger);
  const today = ledger.catches.filter((c) => c.day === ledger.day);
  if (quest.kind === "count") return today.length;
  if (quest.kind === "coins") return ledger.dayCoins;
  if (quest.kind === "weight") return today.reduce((m, c) => Math.max(m, c.kg), 0);
  if (quest.kind === "species") return new Set(today.map((c) => c.name)).size;
  if (quest.kind === "deep") return today.reduce((m, c) => Math.max(m, c.depth), 0);
  return 0;
}

export function checkQuest(ledger) {
  if (ledger.questDone) return null;
  const quest = currentQuest(ledger);
  if (questProgress(ledger) >= quest.target) {
    ledger.questDone = true;
    ledger.coins += quest.reward;
    return quest;
  }
  return null;
}

export function nextDay(ledger) {
  ledger.day += 1;
  ledger.dayCoins = 0;
  ledger.questIndex += 1;
  ledger.questDone = false;
}

// Shop rows the harbour panel draws: next bait, next rod, next spot.
export function shopRows(ledger) {
  const rows = [];
  for (const bait of BAITS) {
    if (!ledger.ownedBaits.has(bait.id)) {
      rows.push({ kind: "bait", id: bait.id, label: "Bait: " + bait.name, cost: bait.cost, note: bait.note });
      break;
    }
  }
  for (const rod of RODS) {
    if (!ledger.ownedRods.has(rod.id)) {
      rows.push({ kind: "rod", id: rod.id, label: "Rod: " + rod.name, cost: rod.cost, note: rod.note });
      break;
    }
  }
  for (const spot of SPOTS) {
    if (ledger.coins < spot.unlock && spot.unlock > 0) {
      rows.push({ kind: "spot", id: spot.id, label: "Spot: " + spot.name, cost: spot.unlock, note: "reach " + spot.unlock + "c to open" });
      break;
    }
  }
  return rows;
}

export function buyRow(ledger, row) {
  if (!row || row.kind === "spot") return false;
  if (ledger.coins < row.cost) return false;
  ledger.coins -= row.cost;
  if (row.kind === "bait") { ledger.ownedBaits.add(row.id); ledger.baitId = row.id; }
  if (row.kind === "rod") { ledger.ownedRods.add(row.id); ledger.rodId = row.id; }
  return true;
}

export function spotOpen(ledger, spot) {
  return ledger.coins >= spot.unlock || ledger.totalCaught > 0 && spot.unlock === 0;
}

export function dayWorthLine(ledger) {
  const today = ledger.catches.filter((c) => c.day === ledger.day);
  const kg = today.reduce((sum, c) => sum + c.kg, 0);
  return "Day " + ledger.day + ": " + today.length + " fish, " + kg.toFixed(1) + " kg, " + ledger.dayCoins + " coins";
}
