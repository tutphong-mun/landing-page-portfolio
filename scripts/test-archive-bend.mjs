// Exercise the render/proxy handoff against Three.js without a browser.
// Shader compilation and the visible A/B check require a live renderer.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three/webgpu';
import { formats } from '../src/data/book-format.ts';
import { measureBook } from '../src/lib/passport3d/book-size.ts';
import { createPaperSheet, deformPaperSheet, attachSheetTab } from '../src/lib/passport3d/book-paper.ts';
import { bindSheet } from '../src/lib/passport3d/archive-hardware.ts';
import { createArchiveBend } from '../src/lib/passport3d/archive-bend.ts';

const size = measureBook(formats.a5, 9);
function paper() {
  return createPaperSheet(
    size,
    3,
    new T.MeshPhysicalMaterial({ specularIntensity: 0.32 }),
    new T.MeshPhysicalMaterial(),
    'archive',
  );
}

test('TSL renders flat source grids and preserves the CPU contact surface across a mid-drag switch', () => {
  const sheet = paper();
  const bind = bindSheet(sheet, size, new T.MeshStandardMaterial());
  const tab = new T.Group();
  const attach = attachSheetTab(sheet, tab, 0.16);
  const shader = createArchiveBend(size, [sheet]);
  const gpu = sheet.group.children.filter((o) => o.material?.positionNode);
  assert.equal(gpu.length, 2);
  const flat = gpu.map((m) => m.geometry.attributes.position.array.slice());
  const draw = () => {
    sheet.group.position.set(0, 0, 0);
    deformPaperSheet(size, sheet, 1);
    bind();
    attach(0);
  };
  for (const height of [-0.9, 0, 0.9]) {
    sheet.grip = { height, flick: 0 };
    sheet.curl = 0.84;
    sheet.progress = 0.45;
    draw();
    const front = sheet.frontGeo.attributes.position.array.slice();
    const back = sheet.backGeo.attributes.position.array.slice();
    const origin = sheet.group.position.clone();
    const edge = tab.position.clone();
    const backVersion = sheet.backGeo.attributes.position.version;
    shader.enable(true);
    assert.equal(sheet.frontMesh.visible, false);
    assert.equal(sheet.backMesh.visible, false);
    sheet.progress = 0.63;
    draw();
    shader.update(1);
    assert.notDeepEqual(sheet.frontGeo.attributes.position.array, front);
    assert.equal(sheet.backGeo.attributes.position.version, backVersion);
    gpu.forEach((mesh, i) => {
      assert.ok(mesh.visible && mesh.castShadow && mesh.receiveShadow);
      assert.deepEqual(mesh.geometry.attributes.position.array, flat[i]);
    });
    sheet.progress = 0.45;
    draw();
    shader.update(1);
    assert.deepEqual(tab.position, edge);
    assert.deepEqual(sheet.group.position, origin);
    shader.enable(false);
    draw();
    assert.ok(sheet.frontMesh.visible && sheet.backMesh.visible);
    assert.deepEqual(sheet.frontGeo.attributes.position.array, front);
    assert.deepEqual(sheet.backGeo.attributes.position.array, back);
    assert.ok(sheet.backGeo.attributes.position.version > backVersion);
  }
  shader.dispose();
});

test('TSL follows artwork eviction and releases its shared grids once without disposing CPU prints', () => {
  const sheets = [paper(), paper()];
  const shader = createArchiveBend(size, sheets);
  shader.enable(true);
  const grids = new Set();
  let released = 0;
  for (const sheet of sheets) {
    const cpu = sheet.frontMesh.material;
    const [front, back] = sheet.group.children.filter((o) => o.material.positionNode);
    grids.add(front.geometry);
    grids.add(back.geometry);
    for (const map of [new T.Texture(), null, new T.Texture()]) {
      map?.addEventListener('dispose', () => assert.fail('scene owns print textures'));
      cpu.map = map;
      cpu.bumpMap = cpu.roughnessMap = map && new T.Texture();
      shader.update(1);
      assert.equal(front.material.map, map);
      assert.equal(front.material.specularIntensity, cpu.specularIntensity);
      assert.equal(front.material.bumpMap, cpu.bumpMap);
      assert.equal(front.material.roughnessMap, cpu.roughnessMap);
    }
  }
  assert.equal(grids.size, 2);
  for (const g of grids) g.addEventListener('dispose', () => released++);
  shader.dispose();
  assert.equal(released, 2);
  for (const sheet of sheets) assert.equal(sheet.group.children.length, 2);
});
