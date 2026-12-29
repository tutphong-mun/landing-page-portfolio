import * as T from 'three/webgpu';
import { backgrounds, isSolid, type Background } from '../../data/archive-backgrounds.ts';
import type { BookSize } from './book-size.ts';

function noise(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}

// Heights stay linear. Surface colour and microrelief do not share a gamma curve.
function relief(metal: boolean) {
  const c = document.createElement('canvas');
  const w = (c.width = metal ? 1024 : 1024),
    h = (c.height = metal ? 1536 : 1448);
  const ctx = c.getContext('2d')!,
    rand = noise(metal ? 307 : 129);
  const pixels = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    let brush = rand() - 0.5;
    for (let x = 0; x < w; x++) {
      if (metal && rand() < 0.018) brush = rand() - 0.5;
      const i = (y * w + x) * 4;
      const n = metal ? 135 + brush * 104 + (rand() - 0.5) * 19 : 128 + (rand() + rand() - 1) * 26;
      pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = n;
      pixels.data[i + 3] = 255;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  if (!metal) {
    ctx.lineWidth = 0.55;
    for (let i = 0; i < 7500; i++) {
      const x = rand() * w,
        y = rand() * h,
        dx = rand() * 10 - 5,
        dy = rand() * 8 - 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + dx / 2 + rand() - 0.5, y + dy / 2 + rand() - 0.5, x + dx, y + dy);
      ctx.strokeStyle = i % 2 ? '#ededed48' : '#6c68602e';
      ctx.stroke();
    }
  }
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

// Soft occlusion below the boards complements the sharper shadow map.
// Both layers are on the desk, never attached to the rotating geometry.
function contactTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 768;
  const ctx = c.getContext('2d')!;
  for (const [blur, alpha] of [
    [72, 0.61],
    [29, 0.76],
    [8, 0.98],
  ]) {
    ctx.shadowColor = 'rgba(0,0,0,' + alpha + ')';
    ctx.shadowBlur = blur;
    ctx.shadowOffsetX = 1024;
    ctx.beginPath();
    ctx.roundRect(85 - 1024, 80, 598, 608, 10);
    ctx.fill();
  }
  const t = new T.CanvasTexture(c);
  return t;
}

function deskGrain() {
  const c = document.createElement('canvas');
  const w = (c.width = 1024);
  c.height = w;
  const ctx = c.getContext('2d')!,
    pixels = ctx.createImageData(w, w),
    rand = noise(552);
  for (let i = 0; i < pixels.data.length; i += 4) {
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = 230 + (rand() + rand() - 1) * 25;
    pixels.data[i + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(6, 4);
  return t;
}

export function createArchiveStudio(scene: T.Scene, renderer: T.WebGPURenderer, size: BookSize) {
  const metal = relief(true),
    paper = relief(false);
  renderer.shadowMap.enabled = true;
  // Deterministic 9-tap hardware PCF avoids WebGPU IGN diagonal self-shadow striping on flat paper.
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const key = new T.DirectionalLight(0xfff7ee, 2.15);
  key.position.set(-4.3, 10, -4.8);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, {
    left: -5.8,
    right: 5.8,
    top: 5.25,
    bottom: -5.25,
    near: 0.5,
    far: 22,
  });
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.012;
  const fill = new T.HemisphereLight(0xf9faff, 0xd8cfc0, 1.11);
  const rim = new T.DirectionalLight(0xd5e5ff, 0.49);
  rim.position.set(5, 1.75, -2.3);
  const pool = new T.SpotLight(0xfff1dc, 0, 15, 0.69, 1.0, 1.6);
  pool.position.set(-3.65, 5.2, -2.75);
  pool.target.position.set(-1.32, 0, -0.74);
  scene.add(key, fill, rim, pool, pool.target);

  const grain = deskGrain();
  const surface = new T.MeshStandardMaterial({ map: grain, roughness: 0.96 });
  // Pure backgrounds receive the cast shadow but no illumination or colour wash.
  const matte = new T.ShadowMaterial({ opacity: 0.45, transparent: true, depthWrite: false });
  const desk = new T.Mesh<T.PlaneGeometry, T.Material>(
    new T.PlaneGeometry(28, 18).rotateX(-Math.PI / 2),
    surface,
  );
  const loader = new T.TextureLoader();
  let request: T.Texture | undefined;
  let current: Background | undefined;

  let textureScale = 1;
  function resize(aspect: number) {
    // The desk extends off screen. Fit one continuous texture around the
    // camera footprint, including the far corners on ultrawide displays.
    textureScale = Math.max(1, (aspect * 7) / 12, 10 / (aspect * 8));
    request?.repeat.set(28 / (12 * textureScale), 18 / (8 * textureScale));
  }
  function setSurface(id: Background, invalidate: () => void) {
    if (id === current) return;
    current = id;
    request?.dispose();
    request = undefined;
    const solid = isSolid(id);
    desk.material = solid ? matte : surface;
    const color = backgrounds.find((option) => option.id === id)?.color;
    scene.background = solid ? new T.Color(color) : null;
    surface.map = grain;
    surface.needsUpdate = true;
    if (!color || solid) return;
    surface.color.set(color);
    request = loader.load('/media/passport/desks/' + id + '.webp', (texture) => {
      // Ignore a late decode after another selection or leaving A5.
      if (texture !== request) return;
      texture.colorSpace = T.SRGBColorSpace;
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.center.set(0.5, 0.5);
      texture.repeat.set(28 / (12 * textureScale), 18 / (8 * textureScale));
      texture.anisotropy = 4;
      surface.color.set(0xffffff);
      surface.map = texture;
      surface.needsUpdate = true;
      invalidate();
    });
  }
  desk.position.y = -0.116;
  desk.receiveShadow = true;
  scene.add(desk);
  const map = contactTexture();
  // Separate footprints prevent a soft shadow stretching across the empty
  // part of the desk as either board comes up to vertical.
  const contacts = [-1, 1].map((side) => {
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    );
    mesh.position.y = desk.position.y + 0.001;
    scene.add(mesh);
    return { side, mesh };
  });
  let dark = false;
  // Key position, colour, light reflected from the desk and penumbra.
  const lights: Record<Background, [number, number, number, number, number]> = {
    auto: [-4.3, -4.8, 0xfff7ee, 0xd8cfc0, 1],
    graphite: [-5.4, -4, 0xfffaf3, 0xb9b8c2, 1.22],
    cutting: [-4.8, -5.2, 0xfff7ed, 0x96c4ae, 0.92],
    concrete: [-3.7, -4.8, 0xfffcf7, 0xded8d2, 1.35],
    walnut: [-6.6, -3.8, 0xffe5c9, 0xe2af89, 0.86],
    burgundy: [-5.6, -3.5, 0xfff0df, 0xcd929d, 0.83],
    blueprint: [-3.8, -5.5, 0xf2f7ff, 0x9bbade, 1.06],
    white: [-4.3, -4.8, 0xfffaf5, 0xe7e7e7, 1.16],
    black: [-4.3, -4.8, 0xfffaf5, 0x92979f, 1],
  };
  let softness = 1;
  function theme(night: boolean, id: Background, invalidate: () => void) {
    dark = night;
    setSurface(id, invalidate);
    if (id === 'auto') surface.color.setHex(night ? 0x242529 : 0xdeddd9);
    const [x, z, tint, bounce, blur] = lights[id];
    softness = blur;
    key.position.set(x, 10, z);
    key.color.setHex(tint);
    fill.groundColor.setHex(bounce);
    fill.intensity = night ? 0.71 : 0.93;
    pool.intensity = night ? 20 : 9.5;
    key.intensity = ((night ? 1.94 : 2.34) * key.position.length()) / 11.9;
    rim.intensity = (night ? 0.91 : 0.76) + (id === 'black' ? 0.48 : 0);
  }
  function update(
    pose: {
      lift: number;
      hover: number;
      scale: number;
      bookCenterX: number;
      frontCoverP: number;
      backCoverP: number;
    },
    pageLift: number,
  ) {
    const { lift, hover, scale, bookCenterX, frontCoverP, backCoverP } = pose;
    const up = lift + hover * 0.42;
    const fade = 1 / (1 + up * 4.5);
    // The board still resting on the desk keeps its contact edge while
    // the opposite cover is vertical. Its own projection is cast by the key.
    const left = T.MathUtils.smoothstep(frontCoverP, 0.78, 1);
    const right = 1 - T.MathUtils.smoothstep(backCoverP, 0, 0.22);
    for (const { side, mesh } of contacts) {
      const weight = side < 0 ? left : right;
      mesh.visible = weight > 0;
      mesh.position.x = scale * (bookCenterX + side * (size.coverW * 0.5 + 0.025) + 0.036);
      mesh.position.z = scale * 0.051 + up * 0.07;
      mesh.scale.set(scale * size.coverW * 1.322, 1, scale * size.coverH * 1.294);
      mesh.material.opacity = (dark ? 1 : 0.92) * weight * fade * fade;
    }
    const arc = Math.max(pageLift, Math.sin(Math.PI * frontCoverP), Math.sin(Math.PI * backCoverP));
    // Soften the cast shadow with distance. Keep the small hardware
    // shadows crisp when the boards are resting on the mat.
    key.shadow.radius = softness * (4.6 + Math.min(27, up * 14 + arc * 10));
    key.shadow.intensity = 0.94 - Math.min(up * 0.13, 0.32);
  }
  function dispose() {
    request?.dispose();
    request = undefined;
    // Scene traversal owns the active material.
    (desk.material === matte ? surface : matte).dispose();
    key.shadow.dispose();
    for (const tex of [grain, map, metal, paper]) tex.dispose();
  }
  return { metal, paper, resize, theme, update, dispose };
}
