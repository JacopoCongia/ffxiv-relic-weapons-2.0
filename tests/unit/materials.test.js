// Unit tests for the materials math in src/utilities/materials.js (used by
// Materials.jsx, MaterialCard.jsx and MaterialsContainer.jsx).
// Run with `npm test`.
import { describe, expect, test } from "vitest";
import data from "../../src/data/data.js";
import sectionsData from "../../src/data/sectionData.js";
import {
  displayAmount,
  formatAmount,
  isMaterialDone,
  remainingMaterial,
  remainingTomestones,
} from "../../src/utilities/materials.js";
import {
  addItems,
  countMainHand,
  ownedMainHand,
} from "../../src/utilities/ownedWeapons.js";

describe("remainingMaterial", () => {
  describe("perWeapon", () => {
    const material = { id: "gil", perWeapon: 1000 };

    test("is perWeapon for every main-hand weapon not owned yet", () => {
      expect(remainingMaterial(material, 0, 15)).toBe(15000);
      expect(remainingMaterial(material, 1, 15)).toBe(14000);
      expect(remainingMaterial(material, 14, 15)).toBe(1000);
      expect(remainingMaterial(material, 15, 15)).toBe(0);
    });

    test("owning a PLD sword and shield counts once", () => {
      const pld = data.penumbrae.filter((i) => i.wpnJobShort === "PLD");
      const owned = addItems([], pld);
      const count = ownedMainHand(owned, "penumbrae").length;
      const total = countMainHand(data.penumbrae);
      expect(count).toBe(1);
      expect(remainingMaterial(material, count, total)).toBe(
        1000 * (total - 1),
      );
    });
  });

  describe("once", () => {
    const material = { id: "demiatma", once: 3 };

    test("is the full amount until the first weapon is owned", () => {
      expect(remainingMaterial(material, 0, 21)).toBe(3);
    });

    test("is 0 from the first weapon on", () => {
      expect(remainingMaterial(material, 1, 21)).toBe(0);
      expect(remainingMaterial(material, 20, 21)).toBe(0);
      expect(remainingMaterial(material, 21, 21)).toBe(0);
    });
  });

  test("a material with neither shape is an error", () => {
    expect(() => remainingMaterial({ id: "typo", perWepon: 3 }, 0, 21)).toThrow(
      /typo/,
    );
  });
});

describe("remainingTomestones", () => {
  test("is per-weapon cost times weapons not owned yet", () => {
    expect(remainingTomestones(21, 0, 1500)).toBe(31500);
    expect(remainingTomestones(21, 20, 1500)).toBe(1500);
    expect(remainingTomestones(21, 21, 1500)).toBe(0);
  });
});

describe("isMaterialDone / displayAmount", () => {
  test("a positive amount is shown as is", () => {
    expect(isMaterialDone(5)).toBe(false);
    expect(displayAmount(5)).toBe(5);
  });

  test("0 is done", () => {
    expect(isMaterialDone(0)).toBe(true);
    expect(displayAmount(0)).toBe(0);
  });

  test("a negative amount is done and shown as 0, never below", () => {
    expect(isMaterialDone(-1000)).toBe(true);
    expect(displayAmount(-1000)).toBe(0);
  });
});

describe("formatAmount", () => {
  test("small amounts are written in full, with separators", () => {
    expect(formatAmount(0)).toBe("0");
    expect(formatAmount(40)).toBe("40");
    expect(formatAmount(19500)).toBe("19,500");
    expect(formatAmount(99999)).toBe("99,999");
  });

  test("from 100,000 up, the short form", () => {
    expect(formatAmount(100000)).toBe("100K");
    expect(formatAmount(800000)).toBe("800K");
    expect(formatAmount(4000000)).toBe("4M");
    expect(formatAmount(3600000)).toBe("3.6M");
    expect(formatAmount(1250000)).toBe("1.25M");
  });
});

// Checks on the real data, so the math above gives the right numbers
describe("weapon sections in sectionData.js", () => {
  const weaponSections = Object.values(sectionsData).flat();

  test.each(weaponSections.map((s) => [s.category, s]))(
    "%s: owning every weapon leaves no materials or tomestones",
    (category, section) => {
      const items = data[category];
      const owned = ownedMainHand(addItems([], items), category).length;
      const total = countMainHand(items);

      for (const material of section.materials) {
        expect(displayAmount(remainingMaterial(material, owned, total))).toBe(
          0,
        );
      }
      if (section.tomestones !== null) {
        expect(
          remainingTomestones(
            countMainHand(items),
            owned,
            section.tomestoneAmount,
          ),
        ).toBe(0);
      }
    },
  );

  test.each(weaponSections.map((s) => [s.category, s]))(
    "%s: every material has exactly one of perWeapon or once",
    (category, section) => {
      for (const material of section.materials) {
        const shapes = ["perWeapon", "once"].filter(
          (key) => material[key] !== undefined,
        );
        expect(shapes, material.id).toHaveLength(1);
        expect(Number.isInteger(material[shapes[0]]), material.id).toBe(true);
        expect(material[shapes[0]], material.id).toBeGreaterThan(0);
        // The old shape, replaced by the two above
        expect(material, material.id).not.toHaveProperty("reqTotal");
        expect(material, material.id).not.toHaveProperty("reqPerWeapon");
        // Optional: only set on currencies (gil, seals), and then true
        if ("currency" in material) {
          expect(material.currency, material.id).toBe(true);
        }
      }
    },
  );

  test.each(weaponSections.map((s) => [s.category, s]))(
    "%s: notes are missing, a string, or a list of unique strings",
    (category, section) => {
      // MaterialsContainer shows a string as one paragraph and a list as
      // bullet points, keyed by their text (so no two can be the same)
      const { notes } = section;
      if (notes === undefined || typeof notes === "string") return;
      expect(Array.isArray(notes)).toBe(true);
      expect(notes.length).toBeGreaterThan(0);
      expect(notes.every((note) => typeof note === "string")).toBe(true);
      expect(new Set(notes).size).toBe(notes.length);
    },
  );

  test.each(weaponSections.map((s) => [s.category]))(
    "%s: has exactly one shield, the PLD one",
    (category) => {
      const shields = data[category].filter((i) => i.shield);
      expect(shields).toHaveLength(1);
      expect(shields[0].wpnJobShort).toBe("PLD");
    },
  );
});
