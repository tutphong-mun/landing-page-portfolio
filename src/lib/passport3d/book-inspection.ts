import * as THREE from 'three/webgpu';

/**
 * Rotate the centered book independently of its hinges and the cover hover.
 * The desk and camera stay fixed. An idle pose needs no animation callback.
 */
export function createBookInspection(camera: THREE.PerspectiveCamera, thickness: number) {
  const pivot = new THREE.Group();
  const center = thickness / 2;
  const target = new THREE.Quaternion();
  const delta = new THREE.Quaternion();
  const axis = new THREE.Vector3();
  const rotation = new THREE.Matrix4();
  const corner = new THREE.Vector3();
  const view = new THREE.Quaternion();
  let returning = false;
  let active = false;

  function rotate(dx: number, dy: number) {
    const angle = Math.hypot(dx, dy);
    if (!angle) return;
    // Compose incremental turns in screen space. Re-grabbing during the
    // return starts from the visible pose, without unwinding previous turns.
    if (returning) target.copy(pivot.quaternion);
    axis.set(dy, dx, 0).normalize().applyQuaternion(camera.quaternion);
    target.premultiply(delta.setFromAxisAngle(axis, angle)).normalize();
    active = true;
    returning = false;
  }

  function release(immediate = false) {
    target.identity();
    returning = true;
    if (immediate) {
      pivot.quaternion.identity();
      active = false;
    }
  }

  function step(dt: number, reducedMotion: boolean) {
    if (!active) return false;
    const pose = pivot.quaternion;
    const rate = returning ? 10 : 32;
    pose.slerp(target, reducedMotion ? 1 : 1 - Math.exp(-rate * dt));
    if (pose.angleTo(target) > 0.0005) return true;
    pose.copy(target);
    if (returning || Math.abs(target.w) > 1 - 1e-12) active = false;
    return false;
  }

  function place(halfWidth: number, halfHeight: number, bookScale: number) {
    if (!active) {
      pivot.position.set(0, center, 0);
      pivot.scale.setScalar(1);
      return 0;
    }

    // Support the lowest corner above the mat, including the card and tab.
    const m = rotation.makeRotationFromQuaternion(pivot.quaternion).elements;
    const rise = Math.abs(m[1]) * (halfWidth + 0.4) + Math.abs(m[9]) * (halfHeight + 0.56);
    const extent = Math.abs(m[5]) * center + rise;
    const lift = Math.max(0, extent - center) + 0.25 * Math.min(1, rise);

    // Translate along the line of sight. Compensate perspective magnification
    // and fit all eight board corners, even for a diagonally rolled spread.
    // Work in local book units, including when the visitor changes zoom.
    const eyeY = camera.position.y / bookScale - center;
    const eyeZ = camera.position.z / bookScale;
    const distance = Math.hypot(eyeY, eyeZ);
    const tanY = Math.tan(camera.fov * Math.PI / 360);
    const tanX = tanY * camera.aspect;
    view.copy(camera.quaternion).invert().multiply(pivot.quaternion);
    let required = distance;
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? halfWidth : -halfWidth, i & 2 ? center : -center,
        i & 4 ? halfHeight : -halfHeight).applyQuaternion(view);
      required = Math.max(required, corner.z + Math.abs(corner.x) / (0.91 * tanX),
        corner.z + Math.abs(corner.y) / (0.85 * tanY));
    }
    const slope = eyeZ / eyeY;
    const scale = distance / (required + lift * Math.hypot(1, slope));
    pivot.scale.setScalar(scale);
    pivot.position.set(0, center + lift * scale, lift * scale * slope);
    return lift * scale;
  }

  return { pivot, center, rotate, release, step, place, get active() { return active; } };
}
