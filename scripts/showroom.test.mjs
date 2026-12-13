import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { paintNames, readSettings, viewUrl } from "../src/components/lab/taycan/share.ts";
import { paints } from "../src/components/lab/taycan/finish.ts";
import { preset, views } from "../src/components/lab/taycan/camera.ts";

const origin = "https://local.example";

async function readModel() {
  const glb = await readFile(new URL("../public/lab/taycan/taycan.glb", import.meta.url));
  assert.equal(glb.toString("ascii", 0, 4), "glTF");
  assert.equal(glb.toString("ascii", 16, 20), "JSON");
  return JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12)));
}

test("paint links preserve presets and free cameras while silver keeps the original URLs", () => {
  for (const query of ["", "?wheels=winter&light=dusk&view=profile", "?yaw=135&pitch=12&zoom=2&x=0.1"]) {
    const settings = readSettings(query);
    const legacy = viewUrl(origin, settings);
    assert.equal(viewUrl(origin, { ...settings, paint: "silver" }), legacy);
    assert.equal(new URL(legacy).searchParams.has("paint"), false);
    for (const paint of ["blue", "chalk", "red"]) {
      const url = new URL(viewUrl(origin, { ...settings, paint }));
      assert.equal(url.searchParams.get("paint"), paint);
      const parsed = readSettings(url.search);
      assert.deepEqual(parsed, { ...settings, paint });
      assert.equal(viewUrl(origin, parsed), url.href);
    }
  }
});

test("malformed paint falls back to Dolomite Silver without discarding other settings", () => {
  for (const paint of ["", "Blue", "green", "red%20", "__proto__", "constructor", "toString"]) {
    const settings = readSettings("?paint=" + paint + "&view=rear");
    assert.equal(settings.paint, "silver");
    assert.equal(viewUrl(origin, settings), origin + "/lab/taycan?view=rear");
  }
});

test("the four paint finishes have bounded linear RGB and material parameters", async () => {
  assert.deepEqual(paintNames, { silver: "Dolomite Silver", blue: "Gentian Blue", chalk: "Chalk", red: "Carmine Red" });
  assert.deepEqual(Object.keys(paints), Object.keys(paintNames));
  for (const [id, { rgb, metal, roughness, coat, flake }] of Object.entries(paints)) {
    assert.equal(rgb.length, 3);
    for (const value of [...rgb, metal, roughness, coat, flake]) {
      assert.ok(Number.isFinite(value) && value >= 0 && value <= 1, id);
    }
    if (id !== "silver") assert.ok(coat > 0, id);
  }
  const model = await readModel();
  const original = model.materials.find(m => m.name === "silver").pbrMetallicRoughness;
  assert.deepEqual(paints.silver, {
    rgb: original.baseColorFactor.slice(0, 3), metal: original.metallicFactor,
    roughness: original.roughnessFactor, coat: 0, flake: 0.041,
  });
  assert.ok(paints.blue.rgb[2] > paints.blue.rgb[0] && paints.blue.flake > paints.red.flake);
  assert.ok(paints.red.rgb[0] > paints.red.rgb[2] && paints.red.flake > 0);
  assert.ok(paints.chalk.metal < paints.red.metal && paints.chalk.flake === 0);
});

test("both wheel sets stay aligned and caliper lettering keeps its orientation at every detail level", async () => {
  const model = await readModel();
  assert.deepEqual(model.scenes.map(s => s.name), ["Studio", "Movement", "Reflection"]);
  for (const scene of model.scenes) {
    const parts = new Map(scene.nodes.map(index => {
      const part = model.nodes[index];
      return [part.name.replace(/^(moving_|mirror_)/, ""), part];
    }));
    for (let i = 0; i < 4; i++) {
      const brake = parts.get("brakes_" + i);
      const [x, y, z] = brake.scale ?? [1, 1, 1];
      assert.ok(x * y * z > 0, brake.name + " has a mirrored face");
      for (const name of ["summerRim", "winterRim", "summerTyre", "winterTyre"]) {
        assert.deepEqual(parts.get(name + "_" + i).translation, brake.translation);
      }
    }
  }
});

test("showroom presets round-trip without retaining referrer parameters", () => {
  for (const view of Object.keys(views)) {
    for (const wheels of ["summer","winter"]) for (const dusk of [false,true]) {
      const expected = { view, wheels, dusk, pose: preset(view, Number(dusk)) };
      const url = new URL(viewUrl(origin, expected));
      assert.equal(url.pathname, "/lab/taycan");
      assert.equal(url.origin, origin);
      assert.deepEqual(readSettings(url.search), expected);
    }
  }
  const settings = readSettings("?ref=private&light=dusk&wheels=winter&view=wheel&url=other");
  assert.equal(viewUrl(origin, settings), origin + "/lab/taycan?wheels=winter&light=dusk&view=wheel");
});

test("shared free cameras normalize rotations and restore zoom and pan", () => {
  const pose = { ...preset("profile", 0), yaw: -Math.PI * 7.5, pitch: 0.192, zoom: 2.1, panX: 0.11, panY: -0.06 };
  const link = viewUrl(origin, { wheels:"summer", dusk:false, view:null, pose });
  const parsed = readSettings(new URL(link).search);
  assert.equal(parsed.view, null);
  assert.ok(Math.abs(parsed.pose.yaw - Math.PI / 2) < 1e-6);
  assert.ok(Math.abs(parsed.pose.pitch - pose.pitch) < 1e-6);
  assert.equal(parsed.pose.panX, pose.panX);
  assert.equal(parsed.pose.panY, pose.panY);
  assert.equal(parsed.pose.zoom, pose.zoom);
  assert.equal(viewUrl(origin, parsed), link);
  for (const yaw of [2 * Math.PI - 1e-10, -1e-10, -4 * Math.PI]) {
    const edge = { ...pose, yaw, zoom: 1.000001, panX: 0.0000001, panY: -0.0000001 };
    const url = viewUrl(origin, { wheels: "summer", dusk: false, view: null, pose: edge });
    assert.match(url, /\?yaw=0&pitch=[0-9.]+$/);
    assert.equal(viewUrl(origin, readSettings(new URL(url).search)), url);
  }
});

test("malformed or out-of-range showroom settings fall back to the default camera", () => {
  for (const query of [
    "?wheels=other&light=blue&view=constructor&x=1&y=-1",
    "?yaw=Infinity&pitch=-7&x=-3&zoom=555",
    "?yaw=12&pitch=91&zoom=0",
    "?yaw=-20&pitch=40&zoom=-2",
    "?pitch=7&zoom=3e0&light=true",
    "?x=-0.00001&y=0.00001",
    "?view=__proto__&yaw=1.2.1&pitch=3",
  ]) {
    assert.deepEqual(readSettings(query), readSettings(""));
  }
});

test("a free wheel close-up retains partial framing and rejects invalid detail", () => {
  const camera = { wheels: "winter", dusk: true, view: null };
  for (const detail of [0, 0.000001, 0.47, 0.795463, 1]) {
    const pose = { ...preset("wheel", 1), detail, yaw: 1.734, zoom: 1.2, panX: 0.04 };
    const url = new URL(viewUrl(origin, { ...camera, pose }));
    const result = readSettings(url.search);
    assert.equal(result.view, null);
    assert.ok(Math.abs(result.pose.detail - detail) <= 0.0000051);
    assert.equal(viewUrl(origin, result), url.href);
  }
  for (const value of ["-1", "1.1", "one", "1e2", "Infinity"]) {
    assert.equal(readSettings("?yaw=100&pitch=7&detail=" + value).pose.detail, 0);
  }
  assert.equal(readSettings("?detail=1").pose.detail, 0);
});
