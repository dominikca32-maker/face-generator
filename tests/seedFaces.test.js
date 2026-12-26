import test from "node:test";
import assert from "node:assert/strict";
import { createPlayerAvatarConfig, isAvatarConfig, randomizeConfig } from "../src/avatarConfig.js";
import { createPersonasAvatar } from "../src/avatarGenerator.js";
import { seedPortraitDataUri, seedPortraitSvg } from "../src/seedPortrait.js";
import { staffPalette, staffSilhouetteDataUri } from "../src/staffSilhouette.js";

test("the same seed gives the same face, another seed another one", () => {
  assert.equal(seedPortraitSvg("agent-vogel"), seedPortraitSvg("agent-vogel"));
  assert.notEqual(seedPortraitSvg("agent-vogel"), seedPortraitSvg("coach-1"));
  assert.match(seedPortraitSvg("agent-vogel"), /^<svg /);
  assert.match(seedPortraitDataUri("agent-vogel"), /^data:image\/svg\+xml/);
});

test("a player config from a seed is stable and valid", () => {
  const a = createPlayerAvatarConfig("p-10");
  assert.deepEqual(a, createPlayerAvatarConfig("p-10"));
  assert.ok(isAvatarConfig(a));
  assert.match(createPersonasAvatar(a, { size: 64 }).svg, /^<svg /);
});

test("a random config is always valid", () => {
  for (let i = 0; i < 50; i += 1) assert.ok(isAvatarConfig(randomizeConfig()));
});

test("staff silhouettes take the club colours and keep a readable pair", () => {
  assert.deepEqual(staffPalette({ primary: "#DC052D", secondary: "#fff" }), { ink: "dc052d", plate: "ffffff" });
  const flat = staffPalette({ primary: "#111111", secondary: "#121212" });
  assert.notEqual(flat.plate, "121212");
  const uri = staffSilhouetteDataUri("club|desk-1", { primary: "#DC052D", secondary: "#FFFFFF" });
  assert.match(uri, /^data:image\/svg\+xml/);
  assert.equal(uri, staffSilhouetteDataUri("club|desk-1", { primary: "#DC052D", secondary: "#FFFFFF" }));
});
