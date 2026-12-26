/**
 * Staff silhouettes in club colours: DiceBear "Shadows" (CC0 1.0) rendered
 * locally. The seed is club + desk, the ink comes from the club palette, so the same office
 * always shows the same three people in that club's colours. No avatar API is called.
 */
import { Avatar, Style } from "@dicebear/core";
import shadowsDefinition from "@dicebear/styles/shadows.json" with { type: "json" };

const shadows = new Style(shadowsDefinition);
const cache = new Map();

function hex(color, fallback) {
  const value = String(color || "").trim().replace(/^#/, "");
  if (/^[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
  if (/^[0-9a-f]{3}$/i.test(value)) return value.replace(/./g, "$&$&").toLowerCase();
  return fallback;
}

function luminance(value) {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(value.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ink and plate from the club palette; a flat pair falls back to a readable contrast. */
export function staffPalette(colors = {}) {
  const ink = hex(colors.primary, "3b3b42");
  let plate = hex(colors.secondary, "e3e6ed");
  const [hi, lo] = [luminance(ink), luminance(plate)].sort((a, b) => b - a);
  if ((hi + 0.05) / (lo + 0.05) < 2.2) plate = luminance(ink) > 0.35 ? "1a1d24" : "eef1f5";
  return { ink, plate };
}

/**
 * @param {string} seed stable per club and desk
 * @param {{ primary?: string, secondary?: string }} colors
 * @param {{ size?: number }} [options]
 */
export function staffSilhouetteDataUri(seed, colors, { size = 64 } = {}) {
  const { ink, plate } = staffPalette(colors);
  const key = `${seed}|${ink}|${plate}|${size}`;
  if (!cache.has(key)) {
    let uri = "";
    try {
      const svg = new Avatar(shadows, { seed: String(seed), size, inkColor: [ink], backgroundColor: [plate] }).toString();
      uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    } catch {
      uri = "";
    }
    cache.set(key, uri);
  }
  return cache.get(key);
}
