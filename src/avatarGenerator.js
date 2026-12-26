import { Avatar, Style } from "@dicebear/core";
import { personasDefinition } from "./personasOptions.js";
import { BUST_HEAD_VIEWBOX, createDefaultConfig, JERSEY_HEAD_VIEWBOX, toDiceBearOptions, toJerseyHeadOptions } from "./avatarConfig.js";

const personasStyle = new Style(personasDefinition);

/**
 * @param {import("./types.js").AvatarConfig | null | undefined} config
 * @param {{ size?: number, mode?: "default" | "jersey" | "bust" }} [renderOptions]
 * @returns {import("./types.js").GeneratedAvatar}
 */
export function createPersonasAvatar(config, renderOptions = {}) {
  const safeConfig = config && config.style === "personas" ? config : createDefaultConfig();
  const cacheKey = getAvatarCacheKey(safeConfig, renderOptions.size ?? 256, headMode(renderOptions.mode));
  const cached = avatarCache.get(cacheKey);
  if (cached) {
    avatarCache.delete(cacheKey);
    avatarCache.set(cacheKey, cached);
    return cached;
  }
  const rendered = renderPersonasAvatar(safeConfig, renderOptions);
  avatarCache.set(cacheKey, rendered);
  if (avatarCache.size > AVATAR_CACHE_LIMIT) avatarCache.delete(avatarCache.keys().next().value);
  return rendered;
}

// Shared across grids, tiles and editor re-opens; a small LRU keeps memory bounded.
const AVATAR_CACHE_LIMIT = 200;
const avatarCache = new Map();

/** "jersey" is the floating head (chin included), "bust" adds the neck for a shirt collar to overlap. */
function headMode(mode) {
  return mode === "jersey" || mode === "bust" ? mode : "default";
}

function renderPersonasAvatar(safeConfig, renderOptions) {
  const mode = headMode(renderOptions.mode);
  const diceBearOptions = mode !== "default"
    ? { ...toJerseyHeadOptions(safeConfig), size: renderOptions.size ?? 256 }
    : {
      ...toDiceBearOptions(safeConfig),
      size: renderOptions.size ?? 256,
    };

  try {
    const avatar = new Avatar(personasStyle, diceBearOptions);
    const svg = mode !== "default"
      ? cropPersonasHead(avatar.toString(), mode === "bust" ? BUST_HEAD_VIEWBOX : JERSEY_HEAD_VIEWBOX)
      : avatar.toString();
    return {
      svg,
      svgDataUri: svgToDataUri(svg),
    };
  } catch (error) {
    const fallback = new Avatar(personasStyle, {
      ...toDiceBearOptions(createDefaultConfig(safeConfig.seed)),
      size: renderOptions.size ?? 256,
    });
    const wrapped = error instanceof Error ? error : new Error("Avatar generation failed");
    wrapped.cause = error;
    console.error(wrapped);
    return {
      svg: fallback.toString(),
      svgDataUri: fallback.toDataUri(),
    };
  }
}

/** Crop the 64×64 Personas canvas to the head (and neck, for a bust). */
function cropPersonasHead(svg, viewBox) {
  return svg.replace(/viewBox="0 0 64 64"/, `viewBox="${viewBox}"`);
}

/** @param {string} svg */
function svgToDataUri(svg) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** @param {import("./types.js").AvatarConfig} config */
export function getAvatarCacheKey(config, size = 256, mode = "default") {
  const viewBox = mode === "bust" ? BUST_HEAD_VIEWBOX : mode === "jersey" ? JERSEY_HEAD_VIEWBOX : "0 0 64 64";
  return JSON.stringify({ seed: config.seed, options: config.options, size, mode, viewBox });
}
