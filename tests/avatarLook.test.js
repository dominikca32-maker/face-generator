import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultConfig, toDiceBearOptions } from "../src/avatarConfig.js";
import { createPersonasAvatar } from "../src/avatarGenerator.js";

const bearded = () => {
  const config = createDefaultConfig("look-test");
  return { ...config, options: { ...config.options, hairColor: ["#0a0a0a"], facialHairVariant: "beardMustache" } };
};

test("a beard grows in the hair colour", () => {
  assert.deepEqual(toDiceBearOptions(bearded()).facialHairColor, ["#0a0a0a"]);
});

test("head crops keep the chin; the bust also keeps the neck for the collar", () => {
  const head = createPersonasAvatar(bearded(), { size: 64, mode: "jersey" }).svg;
  const bust = createPersonasAvatar(bearded(), { size: 64, mode: "bust" }).svg;
  // The Personas chin sits at y 47 of the 64×64 canvas, the neck runs on to y 57.
  const bottom = (svg) => {
    const [, y, , h] = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
    return y + h;
  };
  assert.ok(bottom(head) >= 47);
  assert.ok(bottom(bust) > bottom(head));
  assert.notEqual(head, bust);
});
