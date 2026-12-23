import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Quaternion, Vector3 } from 'three/webgpu';
import { charmMotion } from '../src/lib/passport3d/archive-charm.ts';

const desk = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
const tilt = new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), 0.85).multiply(desk);

test('the eyelet trails a tap, swings back past rest and comes to a stop', () => {
  for (const hz of [30, 60, 120]) {
    const motion = charmMotion();
    assert.equal(motion.step(desk, 1 / hz, false).active, false);
    motion.flick();
    const frames = Array.from({ length: hz * 3 }, () => motion.step(desk, 1 / hz, false));
    assert.ok(frames.some((s) => s.angle < -0.29));
    assert.ok(frames.some((s) => s.lag > 0.06));
    assert.ok(frames.some((s) => s.angle > 0.04));
    assert.equal(frames.at(-1).active, false);
    assert.ok(Math.abs(frames.at(-1).angle) < 0.0001);
  }
});

test('tilting the book drives the fob, with no residual motion after reduced motion', () => {
  const motion = charmMotion();
  motion.step(desk, 1 / 60, false);
  const leaning = motion.step(tilt, 1 / 60, false);
  assert.ok(leaning.active && Math.abs(leaning.angle) > 0);
  const resting = motion.step(tilt, 1 / 60, true);
  assert.equal(resting.active, false);
  assert.equal(resting.lag, 0);
  assert.ok(Math.abs(resting.angle) > 0.2);
  const sameRotation = new Quaternion(...tilt.toArray().map((v) => -v));
  assert.equal(motion.step(sameRotation, 1 / 60, false).active, false);
  motion.flick(-1);
  assert.equal(motion.step(desk, 1 / 60, true).active, false);
  assert.equal(motion.step(desk, 1 / 60, false).active, false);
});
