// The fight: a hooked fish runs in surges you must read. Reel while it
// rests and the line gains; reel through a surge and tension spikes
// toward the snap point. Give line (release) to bleed tension off.
export function newFight(species, weightKg, rod, rand) {
  return {
    species,
    weightKg,
    distance: 26 + weightKg * 4, // metres of line out
    startDistance: 26 + weightKg * 4,
    tension: 0.25, // 0 slack .. 1 snap
    stamina: 1,
    surge: 0, // seconds left in the current surge, 0 = resting
    restFor: 0.8 + rand() * 1.2,
    shake: 0,
    rodStrength: rod.strength,
    t: 0,
  };
}

// Returns "fighting" | "landed" | "snapped" | "escaped".
export function stepFight(fight, reeling, dt, rand) {
  fight.t += dt;
  const power = fight.species.pull * (0.55 + fight.weightKg * 0.16);
  if (fight.surge > 0) {
    fight.surge -= dt;
    fight.distance += power * 3.4 * dt * fight.stamina;
    fight.tension += (reeling ? 0.5 : 0.035) * power * dt / fight.rodStrength;
    fight.shake = Math.min(1, fight.shake + dt * 6);
    if (fight.surge <= 0) fight.restFor = 0.7 + rand() * 1.6 * (1.4 - fight.stamina);
  } else {
    fight.restFor -= dt;
    fight.shake = Math.max(0, fight.shake - dt * 3);
    if (reeling) {
      fight.distance -= (7.5 * fight.rodStrength) * dt;
      fight.tension += 0.11 * power * dt / fight.rodStrength;
      fight.stamina -= dt * 0.055 * (0.6 + power * 0.3);
    } else {
      fight.tension -= 0.34 * dt;
      fight.distance += 0.7 * dt; // it drifts away if you wait
    }
    if (fight.restFor <= 0 && fight.stamina > 0.08) {
      fight.surge = (0.55 + rand() * 0.9) * (0.5 + fight.stamina);
    }
  }
  if (!reeling && fight.surge <= 0) fight.tension -= 0.10 * dt;
  fight.tension = Math.max(0, Math.min(1.15, fight.tension));
  fight.stamina = Math.max(0, fight.stamina);
  if (fight.tension >= 1) return "snapped";
  if (fight.distance <= 1.2) return "landed";
  if (fight.distance > fight.startDistance + 34) return "escaped";
  return "fighting";
}

export function tensionLabel(tension) {
  if (tension < 0.3) return "slack";
  if (tension < 0.55) return "working";
  if (tension < 0.78) return "tight";
  if (tension < 0.93) return "singing!";
  return "SNAP POINT";
}

// The cast: hold to charge, release to throw. Power and rod decide how
// far out the bait lands, which decides how deep it can sink.
export function castRange(power, rod) {
  return 8 + power * 30 * rod.cast;
}

export function sinkRate(baitId) {
  return baitId === "lure" ? 2.6 : baitId === "glow" ? 1.4 : 1.9;
}
