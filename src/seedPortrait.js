/**
 * A face from a seed, for the people around a story: agents, coaches, rivals. Portraits are DiceBear
 * "Toon Head" avatars (Johan Melin, CC BY 4.0) rendered locally. The same seed always gives the same
 * face, so a person looks the same in every view and after a reload. No avatar API is called.
 */
import { Avatar, Style } from "@dicebear/core";
import toonHeadDefinition from "@dicebear/styles/toon-head.json" with { type: "json" };

const toonHead = new Style(toonHeadDefinition);
const CACHE_LIMIT = 400;
const cache = new Map();

/**
 * Toon Head SVG for a seed. Deterministic: the same seed always gives the same markup.
 * @param {string} seed
 * @param {{ size?: number }} [options]
 * @returns {string} SVG markup, or "" when rendering fails
 */
export function seedPortraitSvg(seed, { size = 96 } = {}) {
  const key = `${size}|${String(seed || "face")}`;
  if (!cache.has(key)) {
    let svg = "";
    try {
      svg = new Avatar(toonHead, { seed: String(seed || "face"), size }).toString();
    } catch {
      svg = "";
    }
    cache.set(key, svg);
    if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
  }
  return cache.get(key);
}

/**
 * @param {string} seed
 * @param {{ size?: number }} [options]
 * @returns {string} data URI for an <img>, or ""
 */
export function seedPortraitDataUri(seed, options) {
  const svg = seedPortraitSvg(seed, options);
  return svg ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}` : "";
}
