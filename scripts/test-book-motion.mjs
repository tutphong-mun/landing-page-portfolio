// Runs against the real Three.js grid, raycaster and motion controller. No GPU needed.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three/webgpu';
import { formats } from '../src/data/book-format.ts';
import { binding, bindSheet } from '../src/lib/passport3d/archive-hardware.ts';
import { measureBook } from '../src/lib/passport3d/book-size.ts';
import { createBookMotion } from '../src/lib/passport3d/book-motion.ts';
import {
  archiveThickness,
  attachSheetTab,
  createPaperSheet,
  SEG_X,
  SEG_Z,
} from '../src/lib/passport3d/book-paper.ts';

function fixture(t, format, reduced = false) {
  const win = Object.assign(new EventTarget(), {
    matchMedia: (query) => ({ matches: query.includes('reduce') ? reduced : true }),
    clearTimeout,
    setTimeout,
  });
  globalThis.window = win;
  globalThis.document = { querySelector: () => null, activeElement: null };
  t.after(() => {
    motion.destroy();
    delete globalThis.window;
    delete globalThis.document;
  });
  const canvas = Object.assign(new EventTarget(), {
    style: {},
    setPointerCapture() {},
    hasPointerCapture: () => false,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1440, height: 900 }),
  });
  const count = format === 'a5' ? 9 : 5;
  const size = measureBook(formats[format], count);
  const scaleGroup = new THREE.Group(),
    bookGroup = new THREE.Group();
  const material = new THREE.MeshBasicMaterial();
  const paperSheets = Array.from({ length: count }, (_, i) => {
    const sheet = createPaperSheet(size, i + 1, material, material, format === 'a5' ? 'archive' : 'classic');
    bookGroup.add(sheet.group);
    return sheet;
  });
  const frontBoardMesh = new THREE.Mesh(new THREE.PlaneGeometry(size.coverW, size.coverH), material);
  frontBoardMesh.rotation.x = -Math.PI / 2;
  frontBoardMesh.position.set(size.coverW / 2, size.spineThickness, 0);
  bookGroup.add(frontBoardMesh);
  const changes = [];
  const sounds = [];
  const motion = createBookMotion({
    size,
    canvas,
    bookGroup,
    scaleGroup,
    paperSheets,
    frontBoardMesh,
    backBoardMesh: frontBoardMesh,
    gutter: format === 'a5' ? binding.gutter : 0,
    sfx: { play: (event) => sounds.push(event) },
    invalidate() {},
    clearHover() {},
    onHover: () => false,
    onClick: () => false,
    onSpread: (index) => changes.push(index),
  });

  motion.updateCameraFit(1440, 900);
  const edges = format === 'a5' ? paperSheets.map((sheet) => bindSheet(sheet, size, material)) : [];
  const frame = (time = performance.now()) => {
    const state = motion.step(time, 1 / 60);
    for (const update of edges) update();
    scaleGroup.updateMatrixWorld(true);
    return state;
  };
  const pointer = (type, x, y = 450, ms) => {
    const event = Object.assign(new Event('pointer' + type), {
      clientX: x,
      clientY: y,
      pointerId: 1,
      button: 0,
      isPrimary: true,
    });
    if (ms !== undefined) Object.defineProperty(event, 'timeStamp', { value: ms });
    canvas.dispatchEvent(event);
  };
  frame();
  return { motion, frame, pointer, paperSheets, changes, sounds };
}

for (const id of ['passport', 'a5']) {
  test(id + ' follows the drag, cancels without navigation and finishes from the held angle', (t) => {
    const { motion, frame, pointer, paperSheets, changes } = fixture(t, id);
    const sheet = paperSheets[0];
    motion.goToSpread(1, true);
    frame();
    pointer('down', 990);
    pointer('move', 802);
    frame();
    assert.ok(sheet.progress > 0.3 && sheet.progress < 0.6);
    assert.equal(motion.spread, 1);
    const held = sheet.progress;
    frame(performance.now() + 1000);
    assert.equal(sheet.progress, held);
    pointer('cancel', 802);
    frame(performance.now() + 400);
    assert.equal(sheet.progress, 0);
    assert.deepEqual(changes, [1]);
    pointer('down', 990);
    pointer('move', 802);
    pointer('up', 802);
    assert.equal(sheet.startProgress, held);
    assert.equal(motion.spread, 2);
    frame(sheet.animStartTime + 680);
    assert.equal(sheet.progress, 1);
    assert.equal(motion.isAnimatingBook(), false);
  });
  test(id + ' rotates from the desk, returns after release and goes idle', (t) => {
    const { motion, pointer, frame } = fixture(t, id);
    pointer('down', 30);
    pointer('move', 156);
    assert.ok(frame().lift > 0);
    assert.ok(motion.inspecting);
    pointer('up', 156);
    for (let i = 0; i < 90; i++) frame();
    assert.equal(motion.inspecting, false);
    assert.equal(frame().needsMoreFrames, false);
    assert.equal(motion.spread, 0);
  });
}
test('a tab follows the deformed edge on both sides of a staggered jump', (t) => {
  const { motion, paperSheets, frame } = fixture(t, 'a5');
  const sheet = paperSheets[1],
    tab = new THREE.Group();
  const place = attachSheetTab(sheet, tab, 0.5);
  motion.goToSpread(2, true);
  frame();
  motion.goToSpread(5);
  assert.ok(sheet.animStartTime < paperSheets[2].animStartTime);
  for (const progress of [0, 0.35, 0.5, 0.75, 1]) {
    frame(sheet.animStartTime + progress * sheet.animDuration);
    place(0);
    const vertices = sheet.frontGeo.attributes.position;
    const i = (SEG_Z / 2) * (SEG_X + 1) + SEG_X;
    const tip = new THREE.Vector3().fromBufferAttribute(vertices, i);
    assert.ok(tab.position.distanceTo(tip) < 1e-6);
    if (progress === 0.5) {
      const midpoint = new THREE.Vector3().fromBufferAttribute(vertices, i - SEG_X / 2);
      assert.ok(Math.abs(midpoint.x - tip.x / 2) > 0.05, 'sheet bends rather than pivoting as a plane');
    }
  }
  assert.ok(tab.position.x < 0);
  assert.ok(new THREE.Vector3(1, 0, 0).applyQuaternion(tab.quaternion).x < 0);
});
test('reduced motion goes directly to the selected spread', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5', true);
  motion.goToSpread(9);
  assert.equal(frame().needsMoreFrames, false);
  assert.deepEqual(
    paperSheets.map((s) => s.progress),
    [1, 1, 1, 1, 1, 1, 1, 1, 0],
  );
});

test('A5 keeps the wire inside the punched plates throughout their rotation', () => {
  const { radius, wire, offset, depth, plateX, gutter, bore, stations, throat } = binding;
  assert.equal(stations.length, 6);
  assert.equal(offset * 2 + depth, formats.a5.spineThickness);
  // A circular wire is invariant under rotation about the binding axis.
  // Check the inner and outer wall of the wire against the countersink.
  const axis = plateX + gutter;
  for (let i = -10; i <= 10; i++) {
    const z = offset + (i * depth) / 20;
    const opening = throat + (bore - throat) * Math.abs(i / 10);
    for (const r of [radius - wire, radius + wire]) {
      assert.ok(Math.abs(Math.sqrt(r * r - z * z) - axis) < opening);
    }
  }
});

test('A5 paper holes stay threaded through all six rings in both directions', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5');
  const { width, height, spineThickness } = formats.a5;
  const { radius, wire, bore, stations, paperX } = binding;
  const point = new THREE.Vector3(),
    temp = new THREE.Vector3();
  const u = (paperX / width) * SEG_X;
  const col = Math.floor(u);
  const sample = (pos, row, target) => {
    const i = row * (SEG_X + 1) + col;
    return target.fromBufferAttribute(pos, i).lerp(temp.fromBufferAttribute(pos, i + 1), u - col);
  };
  const bottom = new THREE.Vector3();
  for (const first of [1, 9])
    for (const forward of [true, false]) {
      motion.goToSpread(forward ? first : first + 1, true);
      frame();
      motion.goToSpread(forward ? first + 1 : first);
      const sheet = paperSheets[first - 1];
      for (let i = 0; i <= 40; i++) {
        frame(sheet.animStartTime + (sheet.animDuration * i) / 40);
        for (const geo of [sheet.frontGeo, sheet.backGeo])
          for (const y of stations) {
            const row = (0.5 - y / height) * SEG_Z;
            const pos = geo.attributes.position;
            sample(pos, Math.floor(row), point);
            sample(pos, Math.ceil(row), bottom);
            point.lerp(bottom, row % 1).add(sheet.group.position);
            const distance = Math.hypot(point.x, point.y - spineThickness / 2);
            assert.ok(Math.abs(radius - distance) + wire < bore, 'hole missed ring at ' + sheet.progress);
          }
      }
    }
});

test('A5 bows through the shoulder, trails at the tip and preserves the printed width', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  const point = new THREE.Vector3(),
    prev = new THREE.Vector3();
  for (const dir of [1, -1]) {
    motion.goToSpread(dir === 1 ? 3 : 4, true);
    frame();
    motion.goToSpread(dir === 1 ? 4 : 3);
    frame(sheet.animStartTime + sheet.animDuration / 2);
    const { position } = sheet.frontGeo.attributes;
    for (let row = 0; row <= SEG_Z; row++) {
      const offset = row * (SEG_X + 1);
      assert.ok(dir * position.getX(offset + SEG_X / 2) < -0.25);
      assert.ok(dir * (position.getX(offset + SEG_X) - position.getX(offset + SEG_X - 1)) > 0);
      prev.fromBufferAttribute(position, offset);
      for (let col = 1; col <= SEG_X; col++) {
        point.fromBufferAttribute(position, offset + col);
        assert.ok(Math.abs(point.distanceTo(prev) - formats.a5.width / SEG_X) < 1e-6);
        prev.copy(point);
      }
    }
    const diagonal = position.getX(SEG_X) - position.getX(position.count - 1);
    assert.ok(Math.abs(diagonal) > 0.2 && Math.abs(diagonal) < 0.5);
  }
});

test('A5 cut edges join both printed faces at a constant thickness throughout a turn', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  const size = measureBook(formats.a5, paperSheets.length);
  const gauge = archiveThickness(size);
  assert.ok(gauge > 0 && gauge < size.step);
  const front = sheet.frontGeo.attributes.position;
  const back = sheet.backGeo.attributes.position;
  const edge = sheet.group.children.find((child) => child.geometry?.attributes.color).geometry.attributes
    .position;
  const cols = SEG_X + 1;
  const a = new THREE.Vector3(),
    b = new THREE.Vector3();
  motion.goToSpread(3, true);
  frame();
  motion.next();
  for (const phase of [0, 0.16, 0.5, 0.83, 1.01]) {
    frame(sheet.animStartTime + sheet.animDuration * phase);
    for (let i = 0; i < front.count; i++) {
      a.fromBufferAttribute(front, i);
      b.fromBufferAttribute(back, i);
      assert.ok(Math.abs(a.distanceTo(b) - gauge) < 1e-6);
    }
    for (let row = 0; row <= SEG_Z; row++) {
      const i = SEG_Z + SEG_X + (SEG_Z - row);
      const vertex = row * cols + SEG_X;
      for (const [face, offset] of [
        [front, 0],
        [back, edge.count / 2],
      ]) {
        a.fromBufferAttribute(face, vertex);
        b.fromBufferAttribute(edge, offset + i);
        assert.ok(a.distanceTo(b) < 1e-6);
      }
    }
  }
});

test('A5 loose edge settles, survives reversal and ends inside the closed boards', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5');
  const size = measureBook(formats.a5, paperSheets.length);
  const sheet = paperSheets[2];
  const at = (phase) => frame(sheet.animStartTime + sheet.animDuration * phase);
  for (const direction of [-1, 1]) {
    motion.goToSpread(direction > 0 ? 3 : 4, true);
    frame();
    motion.goToSpread(direction > 0 ? 4 : 3);
    at(0.7);
    const first = direction * sheet.recoil;
    at(0.93);
    assert.ok(direction * sheet.recoil > 0 && direction * sheet.recoil < first);
    const held = sheet.frontGeo.attributes.position.array.slice();
    motion.goToSpread(direction > 0 ? 3 : 4);
    at(0);
    assert.deepEqual(held, sheet.frontGeo.attributes.position.array);
    at(1.01);
    assert.equal(sheet.recoil, 0);
  }
  for (const spread of [0, 11]) {
    motion.goToSpread(spread, true);
    frame();
    for (const leaf of paperSheets) {
      for (const face of [leaf.frontGeo, leaf.backGeo]) {
        const pos = face.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const y = leaf.group.position.y + pos.getY(i);
          assert.ok(y > size.board && y < size.stackTop);
        }
      }
    }
  }
});

test('A5 releases continuously, returns to the exact stack and sleeps after cancellation', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  motion.goToSpread(3, true);
  frame();
  const vertices = sheet.frontGeo.attributes.position.array;
  const rest = vertices.slice();
  pointer('down', 990);
  pointer('move', 925);
  frame();
  const held = vertices.slice();
  pointer('cancel', 925);
  const at = (fraction) => frame(sheet.animStartTime + sheet.animDuration * fraction);
  at(0);
  assert.deepEqual(vertices, held);
  let last = sheet.progress;
  for (const t of [0.1, 0.25, 0.5, 0.75, 0.9]) {
    assert.equal(at(t).needsMoreFrames, true);
    assert.ok(sheet.progress < last && sheet.progress > 0);
    last = sheet.progress;
  }
  assert.equal(at(1.01).needsMoreFrames, false);
  assert.deepEqual(vertices, rest);
  assert.equal(motion.spread, 3);
  let duration = 680;
  for (const distance of [160, 330]) {
    pointer('down', 990);
    pointer('move', 990 - distance);
    frame();
    pointer('up', 990 - distance);
    assert.ok(sheet.animDuration < duration);
    duration = sheet.animDuration;
    at(1.01);
    assert.equal(sheet.progress, 1);
    motion.goToSpread(3, true);
    frame();
  }
});

test('A5 samples the same flex at different frame rates and reverses without snapping', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  const sample = (steps) => {
    motion.goToSpread(3, true);
    frame();
    motion.next();
    for (let i = 1; i <= steps; i++) frame(sheet.animStartTime + (sheet.animDuration * 0.42 * i) / steps);
    return sheet.frontGeo.attributes.position.array.slice();
  };
  const mid = sample(1);
  assert.deepEqual(sample(36), mid);
  motion.prev();
  frame(sheet.animStartTime);
  assert.deepEqual(sheet.frontGeo.attributes.position.array, mid);
  frame(sheet.animStartTime + sheet.animDuration + 1);
  assert.equal(sheet.progress, 0);
});

test('A5 paper stays clear of the opening plate on a cover-to-cover jump', (t) => {
  const { motion, frame, paperSheets } = fixture(t, 'a5');
  const center = formats.a5.spineThickness / 2;
  for (const forward of [true, false]) {
    motion.goToSpread(forward ? 0 : 11, true);
    frame();
    motion.goToSpread(forward ? 11 : 0);
    const sheet = paperSheets[forward ? 0 : paperSheets.length - 1];
    for (let ms = 0; ms <= 450; ms += 15) {
      const pose = frame(sheet.animStartTime + ms);
      const angle = Math.PI * (forward ? pose.frontCoverP : pose.backCoverP);
      const { position } = sheet.frontGeo.attributes;
      for (const row of [0, SEG_Z / 2, SEG_Z]) {
        for (let col = 3; col <= SEG_X; col++) {
          const i = row * (SEG_X + 1) + col;
          const x = position.getX(i) + sheet.group.position.x;
          const y = position.getY(i) + sheet.group.position.y - center;
          // Distance to the inner surface in the board's rotating frame.
          if (x * Math.cos(angle) + y * Math.sin(angle) < 0) continue;
          const normal = y * Math.cos(angle) - x * Math.sin(angle);
          assert.ok((forward ? normal : -normal) < center - binding.depth);
        }
      }
    }
  }
});

test('A5 holds the original top, middle or bottom grip on either face and leaves the ring margin aligned', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  const pos = sheet.frontGeo.attributes.position;
  const idx = (row, col) => row * (SEG_X + 1) + col;
  for (const dir of [1, -1]) {
    const x = 720 + 281 * dir;
    const end = x - 201 * dir;
    motion.goToSpread(dir === 1 ? 3 : 4, true);
    frame();
    for (const y of [173, 449, 710]) {
      pointer('down', x, y, 0);
      pointer('move', end, y, 160);
      frame();
      const [top, center, bottom] = [0, SEG_Z / 2, SEG_Z].map((row) => dir * pos.getX(idx(row, SEG_X)));
      if (y === 173) assert.ok(top < center && center < bottom);
      if (y === 449) assert.ok(Math.abs(top - bottom) < 0.01 && center < top);
      if (y === 710) assert.ok(bottom < center && center < top);
      for (const col of [0, 1, 2]) {
        assert.equal(pos.getX(idx(0, col)), pos.getX(idx(SEG_Z, col)));
        assert.equal(pos.getY(idx(0, col)), pos.getY(idx(SEG_Z, col)));
      }
      const held = pos.array.slice();
      pointer('move', end, 900 - y, 300);
      frame();
      assert.deepEqual(pos.array, held);
      pointer('cancel', end, y, 330);
      frame(sheet.animStartTime + sheet.animDuration + 1);
      assert.equal(sheet.grip, undefined);
    }
  }
});

test('A5 uses recent signed speed for short flicks, pauses and reversals in both directions', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  for (const dir of [1, -1]) {
    const x = 720 + 281 * dir;
    const from = dir === 1 ? 3 : 4;
    const stroke = (steps, up) => {
      motion.goToSpread(from, true);
      frame();
      pointer('down', x, 450, 0);
      for (const [distance, ms] of steps) pointer('move', x - dir * distance, 450, ms);
      frame();
      pointer('up', x - dir * steps.at(-1)[0], 450, up);
      frame(sheet.animStartTime + sheet.animDuration + 1);
      return motion.spread;
    };
    assert.equal(stroke([[25, 10]], 12), from, 'short jitter');
    assert.equal(stroke([[70, 50]], 60), from + dir, 'quick flick');
    assert.equal(stroke([[70, 50]], 240), from, 'pause before release');
    assert.equal(stroke([[70, 430]], 450), from, 'slow drag');
    assert.equal(
      stroke(
        [
          [20, 500],
          [74, 535],
        ],
        540,
      ),
      from + dir,
      'flick after a slow start',
    );
    assert.equal(
      stroke(
        [
          [220, 300],
          [145, 350],
        ],
        355,
      ),
      from,
      'flick back',
    );
    assert.equal(
      stroke(
        [
          [220, 300],
          [145, 350],
        ],
        500,
      ),
      from + dir,
      'hold after reversing',
    );
  }
});

test('faster A5 releases carry more momentum without snapping or overshooting', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  const vertices = sheet.frontGeo.attributes.position.array;
  const turn = (ms) => {
    motion.goToSpread(3, true);
    frame();
    pointer('down', 990, 210, 0);
    pointer('move', 810, 210, ms);
    frame();
    const held = vertices.slice();
    pointer('up', 810, 210, ms + 2);
    frame(sheet.animStartTime);
    assert.deepEqual(vertices, held);
    const duration = sheet.animDuration;
    frame(sheet.animStartTime + 60);
    const progress = sheet.progress;
    let previous = progress;
    for (let dt = 70; dt < duration; dt += 10) {
      frame(sheet.animStartTime + dt);
      assert.ok(sheet.progress >= previous && sheet.progress <= 1);
      previous = sheet.progress;
    }
    assert.equal(frame(sheet.animStartTime + duration + 2).needsMoreFrames, false);
    assert.equal(sheet.grip, undefined);
    assert.equal(sheet.progress, 1);
    return { duration, progress };
  };
  const slow = turn(650),
    medium = turn(205),
    fast = turn(45);
  assert.ok(fast.duration < medium.duration && medium.duration < slow.duration);
  assert.ok(fast.progress > medium.progress && medium.progress > slow.progress);
});

test('a hard corner flick preserves paper height and bounds the stretch of the artwork', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5');
  const sheet = paperSheets[2];
  const pos = sheet.frontGeo.attributes.position;
  const here = new THREE.Vector3(),
    adjacent = new THREE.Vector3();
  for (const y of [152, 744]) {
    motion.goToSpread(3, true);
    frame();
    pointer('down', 990, y, 0);
    pointer('move', 920, y, 20);
    pointer('up', 920, y, 22);
    for (let i = 0; i <= 20; i++) {
      frame(sheet.animStartTime + (sheet.animDuration * i) / 20);
      for (let k = 0; k < pos.count; k++) {
        here.fromBufferAttribute(pos, k);
        if (k > SEG_X) {
          adjacent.fromBufferAttribute(pos, k - SEG_X - 1);
          assert.ok(Math.abs(here.distanceTo(adjacent) - formats.a5.height / SEG_Z) < 1e-6);
        }
        if (k % (SEG_X + 1)) {
          adjacent.fromBufferAttribute(pos, k - 1);
          assert.ok(Math.abs((here.distanceTo(adjacent) * SEG_X) / formats.a5.width - 1) < 0.02);
        }
      }
    }
  }
});

test('A5 hover-peek gently lifts the hovered corner or cover and returns to idle', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5');
  // Closed front cover: hovering the right opening edge cracks the cover slightly.
  pointer('move', 860, 450);
  let state;
  for (let i = 0; i < 40; i++) state = frame();
  assert.ok(state.frontCoverP > 0.02 && state.frontCoverP < 0.06, `cover peek=${state.frontCoverP}`);
  assert.equal(motion.isAnimatingBook(), false);

  // Open spread 3 (K2O): hovering bottom-right lifts the bottom-right corner higher than top-right.
  motion.goToSpread(3, true);
  frame();
  const rightSheet = paperSheets[2];
  const leftSheet = paperSheets[1];
  pointer('move', 980, 680);
  for (let i = 0; i < 40; i++) state = frame();
  assert.ok(rightSheet.hover && rightSheet.hover.progress > 0.02 && rightSheet.hover.progress < 0.05);
  const pos = rightSheet.frontGeo.attributes.position;
  const topTipY = pos.getY(SEG_X);
  const botTipY = pos.getY(SEG_Z * (SEG_X + 1) + SEG_X);
  assert.ok(botTipY > topTipY && botTipY > 0.16 && botTipY < 0.38, `botTipY=${botTipY}, topTipY=${topTipY}`);
  assert.equal(motion.isAnimatingBook(), false);

  // Hovering left page lifts the top left sheet instead and clears the right sheet.
  pointer('move', 460, 680);
  for (let i = 0; i < 40; i++) state = frame();
  assert.equal(rightSheet.hover, undefined);
  assert.ok(leftSheet.hover && leftSheet.hover.progress < 0.98 && leftSheet.hover.progress > 0.95);

  // Pointer leave settles smoothly back to flat with 0 idle frames requested.
  pointer('leave', 460, 680);
  for (let i = 0; i < 60; i++) state = frame();
  assert.equal(leftSheet.hover, undefined);
  assert.equal(state.needsMoreFrames, false);
});

test('A5 hover-peek stays off under reduced motion', (t) => {
  const { motion, frame, pointer, paperSheets } = fixture(t, 'a5', true);
  motion.goToSpread(3, true);
  frame();
  pointer('move', 980, 680);
  const state = frame();
  assert.equal(paperSheets[2].hover, undefined);
  assert.equal(state.needsMoreFrames, false);
});

test('paper turns play flip, rigid cover open is silent, and cover close plays close', (t) => {
  const { motion, sounds } = fixture(t, 'a5', true);
  // Opening rigid front cover alone produces no paper flip sound
  motion.goToSpread(1);
  assert.deepEqual(sounds, []);

  // Turning an inner paper sheet plays flip
  motion.goToSpread(2);
  assert.deepEqual(sounds, ['flip']);
  sounds.length = 0;

  // Closing front cover from spread 1 plays only close
  motion.goToSpread(1, true);
  motion.goToSpread(0);
  assert.deepEqual(sounds, ['close']);
  sounds.length = 0;

  // Closing back cover from final open spread plays only close; opening back cover alone is silent
  motion.goToSpread(10, true);
  motion.goToSpread(11);
  assert.deepEqual(sounds, ['close']);
  sounds.length = 0;
  motion.goToSpread(10);
  assert.deepEqual(sounds, []);

  // Multi-spread close cascades paper first, then closes the cover
  motion.goToSpread(4, true);
  motion.goToSpread(0);
  assert.deepEqual(sounds, ['flip', 'close']);
  sounds.length = 0;

  // Jumping straight from cover into inner spreads plays flip for the paper sheets
  motion.goToSpread(3);
  assert.deepEqual(sounds, ['flip']);
});
