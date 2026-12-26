import { DEFAULT_EDITABLE_OPTIONS, getPersonasEditorOptions } from "./personasOptions.js";

/** @type {import("./types.js").AvatarEditableOptions} */
export const FIXED_OPTIONS = {
  eyesVariant: "happy",
  mouthVariant: "smile",
  noseVariant: "mediumRound",
  hairProbability: 100,
  clothesProbability: 100,
  borderRadius: 50,
  rotate: 0,
  scale: 1,
  translateX: 0,
  translateY: 0,
  flip: "none",
};

/** @param {string} [seed] */
export function createSeed(seed) {
  if (seed) return seed;
  return globalThis.crypto?.randomUUID?.() || `avatar-${Date.now()}`;
}

/** @param {string} input */
function hashSeed(input) {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** @param {string} seed @returns {import("./types.js").AvatarConfig} */
export function createPlayerAvatarConfig(seed) {
  const editorOptions = getPersonasEditorOptions();
  const base = hashSeed(`player:${seed}`);
  const pick = (values, salt) => values[(base + salt) % values.length];
  const pickColor = (values, salt) => [pick(values, salt)];

  return {
    version: 1,
    style: "personas",
    preset: "custom",
    seed: `player-${seed}`,
    options: {
      hairVariant: pick(editorOptions.hairVariants, 1),
      hairColor: pickColor(editorOptions.hairColors, 2),
      skinColor: pickColor(editorOptions.skinColors, 3),
      facialHairVariant: "none",
      clothesVariant: DEFAULT_EDITABLE_OPTIONS.clothesVariant,
      clothingColor: DEFAULT_EDITABLE_OPTIONS.clothingColor,
      backgroundColor: DEFAULT_EDITABLE_OPTIONS.backgroundColor,
    },
  };
}

/** @param {string} [seed] @returns {import("./types.js").AvatarConfig} */
export function createDefaultConfig(seed) {
  return {
    version: 1,
    style: "personas",
    preset: "custom",
    seed: createSeed(seed),
    options: { ...DEFAULT_EDITABLE_OPTIONS },
  };
}

/** @param {import("./types.js").AvatarConfig} config @returns {import("./types.js").AvatarConfig} */
export function resetConfig(config) {
  return createDefaultConfig(config?.seed);
}

/** @param {import("./types.js").AvatarConfig} [config] @returns {import("./types.js").AvatarConfig} */
export function randomizeConfig(config) {
  const editorOptions = getPersonasEditorOptions();
  const pick = (values) => values[Math.floor(Math.random() * values.length)];
  const pickColor = (values) => [pick(values)];

  return {
    version: 1,
    style: "personas",
    preset: "custom",
    seed: createSeed(),
    options: {
      hairVariant: pick(editorOptions.hairVariants),
      hairColor: pickColor(editorOptions.hairColors),
      skinColor: pickColor(editorOptions.skinColors),
      facialHairVariant: pick(editorOptions.facialHairVariants),
      clothesVariant: pick(editorOptions.clothesVariants),
      clothingColor: pickColor(editorOptions.clothingColors),
      backgroundColor: pickColor(editorOptions.backgroundColors),
    },
  };
}

/** @param {unknown} value @returns {value is import("./types.js").AvatarConfig} */
export function isAvatarConfig(value) {
  if (!value || typeof value !== "object") return false;
  const config = /** @type {import("./types.js").AvatarConfig} */ (value);
  if (config.version !== 1 || config.style !== "personas" || config.preset !== "custom") return false;
  if (typeof config.seed !== "string" || !config.seed) return false;
  return validateEditableOptions(config.options);
}

/** @param {unknown} options @returns {options is import("./types.js").AvatarEditableOptions} */
export function validateEditableOptions(options) {
  if (!options || typeof options !== "object") return false;
  const editorOptions = getPersonasEditorOptions();
  const o = /** @type {import("./types.js").AvatarEditableOptions} */ (options);

  if (!editorOptions.hairVariants.includes(o.hairVariant)) return false;
  if (!editorOptions.clothesVariants.includes(o.clothesVariant)) return false;
  const facial = o.facialHairVariant ?? "none";
  if (!editorOptions.facialHairVariants.includes(facial)) return false;
  if (!isColorArray(o.hairColor, editorOptions.hairColors)) return false;
  if (!isColorArray(o.skinColor, editorOptions.skinColors)) return false;
  if (!isColorArray(o.clothingColor, editorOptions.clothingColors)) return false;
  if (!isColorArray(o.backgroundColor, editorOptions.backgroundColors)) return false;
  return true;
}

/** @param {unknown} colors @param {string[]} allowed @returns {colors is string[]} */
function isColorArray(colors, allowed) {
  if (!Array.isArray(colors) || colors.length !== 1) return false;
  if (typeof colors[0] !== "string") return false;
  const needle = colors[0].toLowerCase();
  return allowed.some((color) => color.toLowerCase() === needle);
}

/** @param {import("./types.js").AvatarConfig} config @returns {import("./types.js").AvatarConfig} */
export function withTransparentBackground(config) {
  return {
    ...config,
    options: {
      ...config.options,
      backgroundColor: ["#00000000"],
    },
  };
}

/** Head-only render for jersey preview and player portraits. */
export const JERSEY_HEAD_RENDER = {
  clothesProbability: 0,
  backgroundColor: ["#00000000"],
  scale: 1,
  translateY: 0,
  borderRadius: 0,
};

/** Personas canvas is 64×64; the chin ends at y 47, so the crop keeps it and a sliver of neck. */
export const JERSEY_HEAD_VIEWBOX = "8 1 48 47";

/** Bust crop for kit portraits: head plus neck and long hair, which the shirt collar then covers. */
export const BUST_HEAD_VIEWBOX = "8 1 48 55";

/** @param {import("./types.js").AvatarConfig} config @returns {Record<string, unknown>} */
export function toJerseyHeadOptions(config) {
  return {
    ...toDiceBearOptions(withTransparentBackground(config)),
    ...JERSEY_HEAD_RENDER,
  };
}

/** @param {import("./types.js").AvatarConfig} [config] @returns {import("./types.js").AvatarConfig} */
export function randomizePlayerConfig(config) {
  const editorOptions = getPersonasEditorOptions();
  const pick = (values) => values[Math.floor(Math.random() * values.length)];
  const pickColor = (values) => [pick(values)];

  return {
    version: 1,
    style: "personas",
    preset: "custom",
    seed: createSeed(),
    options: {
      hairVariant: pick(editorOptions.hairVariants),
      hairColor: pickColor(editorOptions.hairColors),
      skinColor: pickColor(editorOptions.skinColors),
      facialHairVariant: Math.random() < 0.28
        ? pick(editorOptions.facialHairVariants.filter((v) => v !== "none"))
        : "none",
      clothesVariant: config?.options?.clothesVariant || DEFAULT_EDITABLE_OPTIONS.clothesVariant,
      clothingColor: config?.options?.clothingColor || DEFAULT_EDITABLE_OPTIONS.clothingColor,
      backgroundColor: DEFAULT_EDITABLE_OPTIONS.backgroundColor,
    },
  };
}

/** @param {import("./types.js").AvatarConfig} config @returns {Record<string, unknown>} */
export function toDiceBearOptions(config) {
  const { facialHairVariant, ...restOptions } = config.options || {};
  const facial = facialHairVariant && facialHairVariant !== "none" ? facialHairVariant : null;
  return {
    seed: config.seed,
    size: 256,
    ...FIXED_OPTIONS,
    ...restOptions,
    facialHairProbability: facial ? 100 : 0,
    ...(facial ? { facialHairVariant: facial } : {}),
    // A beard grows in the hair colour; Personas would otherwise roll its own (orange stubble under black hair).
    ...(restOptions.hairColor ? { facialHairColor: restOptions.hairColor } : {}),
  };
}

/** @param {unknown} raw @returns {import("./types.js").AvatarConfig | null} */
export function normalizeAvatarConfig(raw) {
  if (!isAvatarConfig(raw)) return null;
  const config = /** @type {import("./types.js").AvatarConfig} */ (raw);
  if (config.options.facialHairVariant) return config;
  return {
    ...config,
    options: {
      ...config.options,
      facialHairVariant: "none",
    },
  };
}
