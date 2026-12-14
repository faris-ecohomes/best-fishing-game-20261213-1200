// All drawing for Tideledger: sky, cross-section sea with labelled
// depth bands, the boat, the bending rod, the line, the fish on it,
// and the ledger/shop panels that show what the day was worth.
import { ALL_VARIANTS, BAITS, DEPTH_BANDS, RODS, SPOT_CONDITIONS, SPOTS, SPECIES, TIDE_STATES } from "./current-and-depth.js";
import { tensionLabel } from "./tension-reel.js";
import { currentQuest, dayWorthLine, questProgress, shopRows } from "./species-ledger.js";

export const VIEW = { w: 1280, h: 720, surfaceY: 212, pxPerMetre: 10, sceneW: 884 };

export function depthToY(depth) { return VIEW.surfaceY + depth * VIEW.pxPerMetre; }
export function distanceToX(distance) { return 252 + distance * 13.5; }

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = "rgba(8,32,48,0.92)";
  ctx.strokeStyle = "rgba(140,200,230,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill(); ctx.stroke();
  if (title) {
    ctx.fillStyle = "#ffd76a";
    ctx.font = "bold 15px system-ui, sans-serif";
    ctx.fillText(title, x + 12, y + 22);
  }
}

function text(ctx, str, x, y, size, color, bold) {
  ctx.fillStyle = color || "#eaf4fa";
  ctx.font = (bold ? "bold " : "") + (size || 14) + "px system-ui, sans-serif";
  ctx.fillText(str, x, y);
}

export function drawFish(ctx, x, y, size, species, facing, wag, alpha) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  const L = size, H = species.shape === "round" ? size * 0.62 : species.shape === "eel" ? size * 0.30 : size * 0.44;
  const tailWag = Math.sin(wag) * size * 0.16;
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.42, 0);
  ctx.lineTo(-L * 0.78, -H * 0.62 + tailWag);
  ctx.lineTo(-L * 0.78, H * 0.62 + tailWag);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = species.body;
  ctx.beginPath();
  ctx.moveTo(-L * 0.5, 0);
  ctx.quadraticCurveTo(-L * 0.1, -H * 0.72, L * 0.34, -H * 0.34);
  ctx.quadraticCurveTo(L * 0.58, 0, L * 0.34, H * 0.34);
  ctx.quadraticCurveTo(-L * 0.1, H * 0.72, -L * 0.5, 0);
  ctx.fill();
  ctx.fillStyle = species.fin;
  ctx.beginPath();
  ctx.moveTo(-L * 0.05, -H * 0.4);
  ctx.lineTo(L * 0.16, -H * 0.85);
  ctx.lineTo(L * 0.3, -H * 0.36);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(10,30,45,0.35)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-L * 0.18 + i * L * 0.17, -H * 0.42);
    ctx.quadraticCurveTo(-L * 0.1 + i * L * 0.17, 0, -L * 0.18 + i * L * 0.17, H * 0.42);
    ctx.stroke();
  }
  ctx.fillStyle = "#10222e";
  ctx.beginPath(); ctx.arc(L * 0.36, -H * 0.12, Math.max(2, size * 0.045), 0, 7); ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(L * 0.38, -H * 0.18, Math.max(1, size * 0.018), 0, 7); ctx.fill();
  if (species.name.includes("Lantern") || species.name.includes("Glow") || species.bait === "glow") {
    ctx.fillStyle = "#ffe98a";
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-L * 0.3 + i * L * 0.2, H * 0.3, 2.6, 0, 7); ctx.fill(); }
  }
  ctx.restore();
}

function drawSkyAndSea(ctx, state) {
  const hour = state.hour;
  const dusk = hour > 16.5 || hour < 6.5;
  const sky = ctx.createLinearGradient(0, 54, 0, VIEW.surfaceY);
  sky.addColorStop(0, dusk ? "#3a4a7a" : "#7ec8e8");
  sky.addColorStop(1, dusk ? "#e88a5a" : "#dff3fb");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 54, VIEW.sceneW, VIEW.surfaceY - 54);
  const sunX = 120 + (hour - 5) / 15 * 640;
  ctx.fillStyle = dusk ? "#ffb36a" : "#fff3b0";
  ctx.beginPath(); ctx.arc(sunX, 150 - Math.sin((hour - 5) / 15 * Math.PI) * 62, 26, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  for (let i = 0; i < 5; i++) {
    const cx = ((i * 197 + state.t * 6) % 980) - 60, cy = 84 + (i % 3) * 26;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 44, 13, 0, 0, 7); ctx.ellipse(cx + 30, cy + 4, 32, 10, 0, 0, 7);
    ctx.fill();
  }
  // distant headland + lighthouse
  ctx.fillStyle = dusk ? "#2c3a5a" : "#5a8a7a";
  ctx.beginPath();
  ctx.moveTo(640, VIEW.surfaceY); ctx.quadraticCurveTo(760, 128, VIEW.sceneW, 168);
  ctx.lineTo(VIEW.sceneW, VIEW.surfaceY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f4f0e6"; ctx.fillRect(806, 96, 16, 58);
  ctx.fillStyle = "#c0392b"; ctx.fillRect(806, 108, 16, 10); ctx.fillRect(806, 128, 16, 10);
  ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(814, 92, 7, 0, 7); ctx.fill();
  // sea bands
  for (const band of DEPTH_BANDS) {
    const y1 = depthToY(band.top), y2 = Math.min(642, depthToY(band.bottom));
    ctx.fillStyle = band.tint;
    ctx.fillRect(0, y1, VIEW.sceneW, y2 - y1);
    text(ctx, band.name, 10, y1 + 18, 12, "rgba(230,245,252,0.75)", true);
  }
  ctx.fillStyle = "#08304a"; ctx.fillRect(0, 632, VIEW.sceneW, 10);
  // current arrows: the thing you read before you cast
  ctx.strokeStyle = "rgba(200,240,255,0.65)"; ctx.lineWidth = 2;
  const dir = state.currentDir;
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 6; i++) {
      const ax = ((i * 160 + state.t * 26 * dir * state.spot.current) % 940 + 940) % 940 - 30;
      const ay = depthToY(3 + row * 9);
      ctx.beginPath();
      ctx.moveTo(ax, ay); ctx.lineTo(ax + 26 * dir, ay);
      ctx.lineTo(ax + 18 * dir, ay - 5); ctx.moveTo(ax + 26 * dir, ay); ctx.lineTo(ax + 18 * dir, ay + 5);
      ctx.stroke();
    }
  }
  // kelp and reef silhouettes
  ctx.strokeStyle = "rgba(20,80,50,0.8)"; ctx.lineWidth = 5;
  for (let i = 0; i < 7; i++) {
    const kx = 560 + i * 46, sway = Math.sin(state.t * 1.3 + i) * 8;
    ctx.beginPath(); ctx.moveTo(kx, 640);
    ctx.quadraticCurveTo(kx + sway, 520, kx + sway * 1.6, 440 + (i % 3) * 30); ctx.stroke();
  }
  ctx.fillStyle = "rgba(90,60,80,0.85)";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.arc(120 + i * 130, 640, 26 + (i % 3) * 12, Math.PI, 0); ctx.fill();
  }
  // surface sparkle
  ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 0; x <= VIEW.sceneW; x += 16) {
    const y = VIEW.surfaceY + Math.sin(x * 0.05 + state.t * 2.4) * 2.4;
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
}

function drawAmbientFish(ctx, state) {
  SPECIES.forEach((species, i) => {
    const band = DEPTH_BANDS[species.band];
    const speed = 9 + (i % 5) * 3;
    const dir = i % 2 === 0 ? 1 : -1;
    const span = 900;
    let x = ((i * 173 + state.t * speed * dir) % span + span) % span - 10;
    const y = depthToY(band.top + 1.6 + ((i * 37) % Math.max(2, (band.bottom - band.top - 2))));
    drawFish(ctx, x, y, 34 + (i % 4) * 7, species, dir, state.t * 6 + i, 0.5);
  });
}

function drawBoatAndAngler(ctx, state) {
  const bob = Math.sin(state.t * 1.6) * 3;
  const bx = 128, by = VIEW.surfaceY - 6 + bob;
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath();
  ctx.moveTo(bx - 78, by - 16); ctx.lineTo(bx + 86, by - 16);
  ctx.lineTo(bx + 58, by + 14); ctx.lineTo(bx - 48, by + 14);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#a87444"; ctx.fillRect(bx - 78, by - 24, 164, 9);
  ctx.fillStyle = "#5a3d22"; ctx.fillRect(bx - 30, by - 40, 44, 18);
  text(ctx, "TIDELEDGER", bx - 44, by + 4, 12, "#ffe9c4", true);
  // angler
  const ax = bx + 34, ay = by - 24;
  ctx.strokeStyle = "#274b63"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax - 4, ay - 30); ctx.stroke(); // legs
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 30); ctx.lineTo(ax + 2, ay - 56); ctx.stroke(); // torso
  ctx.fillStyle = "#e8b88a"; ctx.beginPath(); ctx.arc(ax + 4, ay - 66, 10, 0, 7); ctx.fill();
  ctx.fillStyle = "#e07a2f"; ctx.beginPath(); ctx.arc(ax + 4, ay - 70, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(ax + 4, ay - 72, 18, 4); // cap brim
  // rod, bending with tension
  const tension = state.fight ? state.fight.tension : state.phase === "wait" ? 0.12 : 0.05;
  const handX = ax + 16, handY = ay - 48;
  const tipX = handX + 138 - tension * 46, tipY = handY - 86 + tension * 58;
  ctx.strokeStyle = "#3a2c1c"; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(handX - 14, handY + 8);
  ctx.quadraticCurveTo(handX + 70, handY - 66 + tension * 30, tipX, tipY); ctx.stroke();
  ctx.strokeStyle = "#e8b88a"; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(ax + 2, ay - 52); ctx.lineTo(handX, handY); ctx.stroke();
  return { tipX, tipY };
}

function drawLineAndHook(ctx, state, tip) {
  if (state.phase === "aim" || state.phase === "charge") {
    if (state.phase === "charge") {
      const p = state.power;
      ctx.fillStyle = "rgba(8,32,48,0.85)"; ctx.fillRect(90, 96, 220, 20);
      ctx.fillStyle = p > 0.85 ? "#e74c3c" : "#ffd76a"; ctx.fillRect(93, 99, 214 * p, 14);
      text(ctx, "CAST POWER " + Math.round(p * 100) + "%", 96, 90, 14, "#ffffff", true);
    }
    return;
  }
  const hookX = distanceToX(state.hookDistance);
  const hookY = state.phase === "cast" ? state.castY : depthToY(state.depth);
  const sag = state.fight ? 6 : 34;
  ctx.strokeStyle = state.fight && state.fight.tension > 0.8 ? "#ff8a7a" : "rgba(245,250,255,0.95)";
  ctx.lineWidth = state.fight ? 2.4 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.tipX, tip.tipY);
  ctx.quadraticCurveTo((tip.tipX + hookX) / 2, Math.max(tip.tipY, hookY) + sag, hookX, hookY);
  ctx.stroke();
  if (state.fight) {
    const f = state.fight;
    const shakeX = (Math.sin(state.t * 40) * 4) * f.shake;
    drawFish(ctx, hookX + 16 + shakeX, hookY + Math.sin(state.t * 7) * 3, 62 + f.weightKg * 9, f.species, -1, state.t * 14, 1);
    // splash + spray when near surface
    if (state.depth < 3) {
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.ellipse(hookX + 10, VIEW.surfaceY, 18 + i * 14 + Math.sin(state.t * 9) * 3, 5 + i * 2, 0, 0, 7); ctx.stroke();
      }
    }
    text(ctx, f.species.name + "  " + f.weightKg.toFixed(1) + " kg", hookX - 40, hookY - 44, 16, "#ffffff", true);
    text(ctx, f.surge > 0 ? "IT RUNS - ease off!" : "it rests - REEL (hold SPACE)", hookX - 40, hookY - 24, 14, f.surge > 0 ? "#ff9a8a" : "#aef0c0", true);
  } else {
    // bobber + bait
    ctx.fillStyle = "#e74c3c"; ctx.beginPath(); ctx.arc(hookX, VIEW.surfaceY - 2, 6, Math.PI, 0); ctx.fill();
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(hookX, VIEW.surfaceY - 2, 6, 0, Math.PI); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(hookX, hookY, 5, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(255,215,106,0.7)";
    ctx.beginPath(); ctx.arc(hookX, hookY, 11 + Math.sin(state.t * 5) * 3, 0, 7); ctx.stroke();
    if (state.biteWindow > 0) {
      ctx.fillStyle = "#ffd76a";
      ctx.beginPath(); ctx.arc(hookX, VIEW.surfaceY - 44, 17, 0, 7); ctx.fill();
      text(ctx, "!", hookX - 4, VIEW.surfaceY - 36, 26, "#7a2f1c", true);
      text(ctx, "BITE! press SPACE", hookX - 58, VIEW.surfaceY - 70, 17, "#ffffff", true);
    }
    if (state.approach) {
      drawFish(ctx, hookX + state.approach.gap, hookY + 8, 52, state.approach.species, -1, state.t * 9, 0.95);
    }
  }
}

function drawRightPanels(ctx, state) {
  const x = 896, w = 372;
  const ledger = state.ledger;
  // tension + depth panel
  panel(ctx, x, 62, w, 128, "LINE TENSION - read it, don't mash");
  const tension = state.fight ? state.fight.tension : 0.08;
  ctx.fillStyle = "#0d2c40"; ctx.fillRect(x + 14, 98, w - 28, 22);
  const grad = ctx.createLinearGradient(x + 14, 0, x + w - 14, 0);
  grad.addColorStop(0, "#2ecc71"); grad.addColorStop(0.6, "#f6c453"); grad.addColorStop(0.85, "#e67e22"); grad.addColorStop(1, "#e74c3c");
  ctx.fillStyle = grad; ctx.fillRect(x + 14, 98, (w - 28) * Math.min(1, tension), 22);
  ctx.fillStyle = "#ffffff"; ctx.fillRect(x + 14 + (w - 28) * 0.93, 94, 3, 30);
  text(ctx, tensionLabel(tension).toUpperCase() + "  " + Math.round(tension * 100) + "%", x + 14, 142, 16, tension > 0.8 ? "#ff9a8a" : "#eaf4fa", true);
  const band = DEPTH_BANDS[state.bandIndex];
  text(ctx, "Depth " + state.depth.toFixed(1) + " m  -  " + band.name, x + 150, 142, 15, "#aee2f5", true);
  const bait = BAITS.find((b) => b.id === ledger.baitId);
  const rod = RODS.find((r) => r.id === ledger.rodId);
  text(ctx, "Bait: " + bait.name + "   Rod: " + rod.name, x + 14, 166, 14, "#cfe8f5");
  const tide = TIDE_STATES[state.tideIndex];
  text(ctx, state.spot.name + " - " + tide.name + "  current " + (state.spot.current * tide.currentMul).toFixed(1) + (state.currentDir > 0 ? " ->" : " <-") + "  shift in " + state.castsUntilShift, x + 14, 186, 13, "#cfe8f5", true);
  // ledger panel
  panel(ctx, x, 198, w, 196, "CATCH LEDGER");
  text(ctx, dayWorthLine(ledger), x + 150, 220, 14, "#aee2f5", true);
  if (!ledger.catches.length) text(ctx, "No fish yet. Cast, sink, wait for the !", x + 14, 248, 14, "#9fc4d8");
  ledger.catches.slice(0, 6).forEach((c, i) => {
    const y = 248 + i * 22;
    text(ctx, (i + 1) + ". " + c.name, x + 14, y, 15, "#eaf4fa", i === 0);
    text(ctx, c.kg.toFixed(1) + "kg  " + c.depth + "m  +" + c.coins + "c", x + 226, y, 14, "#ffd76a", true);
  });
  text(ctx, "Morphs logged: " + ledger.speciesSeen.size + "/" + ALL_VARIANTS.length + " (" + SPECIES.length + "x5)  Best " + ledger.bestKg.toFixed(1) + "kg  Snapped " + ledger.snapped, x + 14, 386, 12.5, "#9fc4d8");
  // shop + quest panel
  panel(ctx, x, 402, w, 240, "HARBOUR SHOP - coins " + ledger.coins);
  const rows = shopRows(ledger);
  rows.forEach((row, i) => {
    const y = 440 + i * 34;
    ctx.fillStyle = ledger.coins >= row.cost && row.kind !== "spot" ? "rgba(46,204,113,0.25)" : "rgba(255,255,255,0.07)";
    ctx.beginPath(); ctx.roundRect(x + 12, y - 18, w - 24, 28, 6); ctx.fill();
    text(ctx, "[" + (i + 1) + "] " + row.label, x + 20, y + 2, 15, "#ffffff", true);
    text(ctx, row.cost + "c  " + row.note, x + 196, y + 2, 13, "#ffd76a");
  });
  if (!rows.length) text(ctx, "Everything owned. The trench is yours.", x + 14, 440, 14, "#aef0c0");
  const quest = currentQuest(ledger);
  const prog = questProgress(ledger);
  text(ctx, "QUEST: " + quest.text, x + 14, 556, 15, "#ffd76a", true);
  text(ctx, "progress " + (typeof prog === "number" ? Math.round(prog * 10) / 10 : prog) + " / " + quest.target + "   reward " + quest.reward + "c" + (ledger.questDone ? "  DONE" : ""), x + 14, 578, 14, "#cfe8f5");
  ctx.fillStyle = "#0d2c40"; ctx.fillRect(x + 14, 588, w - 28, 12);
  ctx.fillStyle = "#ffd76a"; ctx.fillRect(x + 14, 588, (w - 28) * Math.min(1, prog / quest.target), 12);
  text(ctx, "DAY QUEST: " + state.dayQuest.text + "  (" + state.dayQuest.reward + "c)", x + 14, 618, 13.5, "#aee2f5", true);
  text(ctx, state.message, x + 14, 636, 12.5, "#aef0c0");
}

function drawTopAndBottom(ctx, state) {
  ctx.fillStyle = "#07273c"; ctx.fillRect(0, 0, VIEW.w, 54);
  text(ctx, "TIDELEDGER", 16, 36, 26, "#ffd76a", true);
  text(ctx, "read the current -> set the depth -> depth picks the species -> tension lands it -> the ledger buys deeper water", 196, 34, 15, "#cfe8f5");
  const hh = Math.floor(state.hour), mm = Math.floor((state.hour - hh) * 60);
  text(ctx, "Day " + state.ledger.day + "  " + String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0") + "  " + state.ledger.coins + " coins  " + state.ledger.totalCaught + " caught", 1010, 34, 16, "#ffffff", true);
  // bottom: spots + scale strip + controls
  ctx.fillStyle = "#07273c"; ctx.fillRect(0, 642, VIEW.w, 78);
  SPOTS.forEach((spot, i) => {
    const x = 12 + i * 146, open = state.ledger.coins >= spot.unlock;
    const active = state.spot.id === spot.id;
    ctx.fillStyle = active ? "#ffd76a" : open ? "rgba(140,200,230,0.35)" : "rgba(255,255,255,0.10)";
    ctx.beginPath(); ctx.roundRect(x, 650, 138, 34, 7); ctx.fill();
    text(ctx, spot.name, x + 8, 666, 12.5, active ? "#07273c" : "#eaf4fa", true);
    text(ctx, open ? spot.blurb : "opens at " + spot.unlock + "c", x + 8, 680, 10.5, active ? "#3a4a5a" : "#9fc4d8");
  });
  text(ctx, ALL_VARIANTS.length + " named morphs - " + SPOT_CONDITIONS.length + " spot-tides - 6 baits - 5 rods", 896, 666, 14, "#ffd76a", true);
  text(ctx, "SPACE cast/hook/reel - W/S depth - A/D spot - B bait - 1-3 buy", 896, 686, 12.5, "#cfe8f5");
  text(ctx, state.hint, 12, 708, 15, "#aef0c0", true);
}

export function drawGame(ctx, state) {
  ctx.fillStyle = "#07273c"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawSkyAndSea(ctx, state);
  drawAmbientFish(ctx, state);
  const tip = drawBoatAndAngler(ctx, state);
  drawLineAndHook(ctx, state, tip);
  drawRightPanels(ctx, state);
  drawTopAndBottom(ctx, state);
  if (state.advice) {
    const fix = state.advice.startsWith("FIX");
    ctx.fillStyle = fix ? "rgba(120,30,20,0.92)" : "rgba(7,39,60,0.92)";
    ctx.beginPath(); ctx.roundRect(10, 606, 864, 30, 8); ctx.fill();
    ctx.strokeStyle = fix ? "#ff9a8a" : "#ffd76a"; ctx.lineWidth = 1.5; ctx.stroke();
    text(ctx, state.advice, 22, 627, 15, fix ? "#ffd9d2" : "#ffe9c4", true);
  }
  if (state.banner) {
    ctx.fillStyle = "rgba(7,39,60,0.88)";
    ctx.beginPath(); ctx.roundRect(190, 250, 520, 130, 14); ctx.fill();
    ctx.strokeStyle = "#ffd76a"; ctx.lineWidth = 2; ctx.stroke();
    text(ctx, state.banner.title, 220, 300, 30, "#ffd76a", true);
    text(ctx, state.banner.line, 220, 334, 17, "#eaf4fa");
    text(ctx, state.banner.sub || "", 220, 360, 15, "#9fc4d8");
  }
}
