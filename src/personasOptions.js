import personasDefinition from "@dicebear/styles/personas.json" with { type: "json" };

const BACKGROUND_PRESETS = ["#0d0d10", "#101216", "#080C14", "#1d4ed8", "#0f766e", "#6d28d9", "#b91c1c"];

/** Football-first Personas hair order (pitch-ready cuts before hats / pigtails). */
export const PLAYER_HAIR_VARIANTS = [
  "fade",
  "buzzcut",
  "bald",
  "balding",
  "sideShave",
  "shortCombover",
  "shortComboverChops",
  "curlyHighTop",
  "curly",
  "bunUndercut",
  "mohawk",
  "long",
  "extraLong",
  "bobCut",
  "bobBangs",
  "curlyBun",
  "straightBun",
  "beanie",
  "cap",
  "pigtails",
];

/** Natural + style hair colours beyond the stock Personas palette. */
export const PLAYER_HAIR_COLORS = [
  "#0a0a0a",
  "#1c1917",
  "#292524",
  "#44403c",
  "#362c47",
  "#6c4545",
  "#78350f",
  "#92400e",
  "#a16207",
  "#ca8a04",
  "#f29c65",
  "#f27d65",
  "#a8a29e",
  "#e7e5e4",
  "#dee1f5",
  "#e16381",
  "#e15c66",
];

/** Broader skin tones for a global football roster. */
export const PLAYER_SKIN_COLORS = [
  "#ffe7d1",
  "#eeb4a4",
  "#e7a391",
  "#e5a07e",
  "#d78774",
  "#c68642",
  "#b16a5b",
  "#8d5524",
  "#92594b",
  "#623d36",
  "#4a3728",
];

export const PLAYER_FACIAL_HAIR_VARIANTS = [
  "none",
  ...Object.keys(personasDefinition.components.facialHair.variants),
];

/** @type {import("./types.js").AvatarEditableOptions} */
export const DEFAULT_EDITABLE_OPTIONS = {
  hairVariant: "fade",
  hairColor: [PLAYER_HAIR_COLORS[0]],
  skinColor: [PLAYER_SKIN_COLORS[2]],
  facialHairVariant: "none",
  clothesVariant: "rounded",
  clothingColor: [personasDefinition.colors.clothing.values[0]],
  backgroundColor: [BACKGROUND_PRESETS[0]],
};

export const PERSONAS_ATTRIBUTION = personasDefinition.meta?.license?.text
  || "Personas by Draftbit (CC BY 4.0)";

function uniqueColors(...lists) {
  const seen = new Set();
  const out = [];
  for (const list of lists) {
    for (const color of list) {
      const key = color.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(color);
    }
  }
  return out;
}

export function getPersonasEditorOptions() {
  const stockHair = Object.keys(personasDefinition.components.hair.variants);
  const hairVariants = [
    ...PLAYER_HAIR_VARIANTS.filter((name) => stockHair.includes(name)),
    ...stockHair.filter((name) => !PLAYER_HAIR_VARIANTS.includes(name)),
  ];

  return {
    hairVariants,
    facialHairVariants: PLAYER_FACIAL_HAIR_VARIANTS,
    clothesVariants: Object.keys(personasDefinition.components.clothes.variants),
    hairColors: uniqueColors(PLAYER_HAIR_COLORS, personasDefinition.colors.hair.values),
    skinColors: uniqueColors(PLAYER_SKIN_COLORS, personasDefinition.colors.skin.values),
    clothingColors: [...personasDefinition.colors.clothing.values],
    backgroundColors: BACKGROUND_PRESETS,
  };
}

export { personasDefinition };
