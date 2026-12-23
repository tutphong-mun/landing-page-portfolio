import * as T from 'three/webgpu';

// Angular coordinates at the ring and at the eyelet. All motion is relative
// to the binding, including the gravity component along the tilted plate.
export function charmMotion() {
  const previous = new T.Quaternion();
  const delta = new T.Quaternion();
  const gravity = new T.Vector3();
  const clamp = T.MathUtils.clamp;
  let ready = false;
  let angle = 0,
    speed = 0,
    pitch = 0,
    pitchSpeed = 0,
    tag = 0,
    tagSpeed = 0;

  function flick(side = 1) {
    speed -= 6.6 * side;
    tagSpeed -= 10 * side;
    pitchSpeed -= 1.6;
  }

  function step(q: T.Quaternion, dt: number, reduced: boolean) {
    if (!ready) previous.copy(q);
    ready = true;
    delta.copy(previous).invert().multiply(q);
    previous.copy(q);
    const { x: turnX, y: turnY, z: turnZ } = delta;
    const sign = delta.w < 0 ? -1 : 1;
    gravity.set(0, -1, 0).applyQuaternion(delta.copy(q).invert());
    const target = clamp(0.7 * gravity.x - 0.52 * gravity.y, -0.72, 0.39);
    const lean = clamp(0.64 * (gravity.z + 1), 0, 0.88);
    if (reduced) {
      angle = target;
      pitch = lean;
      tag = target;
      speed = pitchSpeed = tagSpeed = 0;
    } else {
      // A bounded impulse from each change of orientation keeps the pivot
      // attached when a long pointer movement arrives in one frame.
      speed += clamp(sign * (turnX * 6 - turnY * 9 - turnZ * 18), -4, 4);
      pitchSpeed += clamp(sign * (turnY * 6 + turnX * 5), -3, 3);
      const steps = Math.max(1, Math.ceil(dt * 120)),
        h = dt / steps;
      for (let i = 0; i < steps; i++) {
        speed += (124 * Math.sin(target - angle) - 8.8 * speed) * h;
        angle += speed * h;
        if (angle < -0.94 || angle > 0.46) {
          angle = clamp(angle, -0.94, 0.46);
          speed *= -0.25;
        }
        pitchSpeed += (105 * Math.sin(lean - pitch) - 10 * pitchSpeed) * h;
        pitch = clamp(pitch + pitchSpeed * h, -0.55, 0.96);
        tagSpeed += (160 * Math.sin(angle - tag) - 11.4 * tagSpeed) * h;
        tag = clamp(tag + tagSpeed * h, -1.15, 0.49);
      }
    }
    const active =
      Math.max(
        Math.abs(target - angle),
        Math.abs(lean - pitch),
        Math.abs(angle - tag),
        Math.abs(speed) * 0.065,
        Math.abs(pitchSpeed) * 0.065,
        Math.abs(tagSpeed) * 0.065,
      ) > 0.0015;
    if (!active) {
      angle = tag = target;
      pitch = lean;
      speed = pitchSpeed = tagSpeed = 0;
    }
    return { angle, pitch, lag: tag - angle, active };
  }
  return { step, flick };
}
