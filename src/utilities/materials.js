// Pure functions for the materials math shown under each weapon section.
// "Owned" counts are main-hand weapons only (see ownedWeapons.js): a Paladin
// shield never needs its own materials.

// Amount of a material still needed. A material in materialsData.js has
// exactly one of:
// - `perWeapon: n`: n for every main-hand weapon of the step not owned yet
// - `once: n`: n until the first weapon of the step is owned, then nothing
export function remainingMaterial(material, ownedMainHandCount, mainHandTotal) {
  if (material.perWeapon !== undefined) {
    return material.perWeapon * (mainHandTotal - ownedMainHandCount);
  }
  if (material.once !== undefined) {
    return ownedMainHandCount === 0 ? material.once : 0;
  }
  throw new Error(`Material "${material.id}" has neither perWeapon nor once`);
}

// Tomestones still needed: `perWeapon` for each main-hand weapon not yet owned
export function remainingTomestones(
  mainHandTotal,
  ownedMainHandCount,
  perWeapon,
) {
  return mainHandTotal * perWeapon - ownedMainHandCount * perWeapon;
}

// A material is done once nothing more is needed
export function isMaterialDone(amount) {
  return amount <= 0;
}

// The number shown on a material card: never below 0
export function displayAmount(amount) {
  return isMaterialDone(amount) ? 0 : amount;
}

// How a card writes its number: with thousands separators, and from 100,000
// up in the short form players use for gil (800K, 4M, 3.6M), so the number
// doesn't squeeze the item name on the card
export function formatAmount(amount) {
  if (amount >= 100000) {
    return new Intl.NumberFormat("en-US", {
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(amount);
  }
  return amount.toLocaleString("en-US");
}
