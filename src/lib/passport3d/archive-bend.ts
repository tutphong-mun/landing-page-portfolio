// The CPU mesh remains available for picking, ring registration, cut edges
// and tabs. TSL renders a separate flat grid without reading that mesh.
import * as T from 'three/webgpu';
import type { BookSize } from './book-size';
import {
  archiveThickness,
  bends,
  bendPose,
  createDeformableSheetGeometry,
  GRIP_CURVE,
  SEG_X,
  sheetPose,
  type PaperSheet3D,
} from './book-paper.ts';

const {
  Fn,
  Loop,
  uniform,
  uniformArray,
  positionGeometry,
  normalLocal,
  int,
  vec2,
  vec3,
  vec4,
  cos,
  sin,
  dot,
  cross,
  normalize,
  sqrt,
  max,
  min,
  round,
} = T.TSL;

export function createArchiveBend(size: BookSize, sheets: PaperSheet3D[]) {
  const flat = [false, true].map((back) => createDeformableSheetGeometry(size, back));
  const du = size.width / SEG_X;
  const halfH = size.height / 2;
  // Two banks of static segment weights, for automatic and hand turns.
  // Each frame only the pose and grip uniforms change.
  const profile = uniformArray(
    [false, true].flatMap((manual) =>
      bends.map((b) => new T.Vector4(b.bow, b.sag, b.camber, manual ? b.freeEdge : b.fold)),
    ),
    'vec4',
  );
  const surfaces = sheets.map((sheet) => {
    const pose = uniform(new T.Vector4());
    const grip = uniform(new T.Vector3());
    const position = (back: boolean) =>
      Fn(() => {
        const column = round(positionGeometry.x.div(du)).toVar();
        const row = positionGeometry.z.div(halfH).toVar();
        const manual = grip.z;
        const bank = int(manual.mul(SEG_X));
        const lead = row
          .mul(grip.y.mul(2).sub(row))
          .add(1 / 3)
          .mul(GRIP_CURVE);
        const diagonal = T.TSL.mix(row.mul(0.5), lead, manual).mul(grip.x);
        const weights = vec4(pose.yzw, diagonal).toVar();
        const xy = vec2(0).toVar();
        const derivative = vec2(0).toVar();
        // Integrate tangent angles from the hinge to this vertex. The
        // derivative measures how far XY moves per unit of diagonal bend.
        Loop({ start: int(0), end: int(column), type: 'int', condition: '<' }, ({ i }) => {
          const section = profile.element(bank.add(i)).toVar();
          const angle = pose.x.add(dot(section, weights)).toVar();
          const step = vec2(cos(angle), sin(angle)).mul(du).toVar();
          xy.addAssign(step);
          derivative.addAssign(vec2(step.y.negate(), step.x).mul(section.w));
        });
        // Project the vertical arc onto the page. Approximate the mean
        // squared slope from the middle row to this row analytically.
        const gradient = derivative.mul(grip.x).div(halfH).toVar();
        const slope = gradient.mul(2 * GRIP_CURVE).toVar();
        const meanSquare = grip.y.mul(grip.y.sub(row)).add(row.mul(row).div(3));
        const shorten = dot(slope, slope).mul(meanSquare).mul(manual);
        const z = positionGeometry.z.mul(sqrt(max(0, shorten.oneMinus())));
        const vertical = T.TSL.mix(gradient.mul(0.5), slope.mul(grip.y.sub(row)), manual).toVar();
        const up = vec3(vertical, sqrt(max(0, dot(vertical, vertical).mul(manual).oneMinus())));
        const before = profile.element(bank.add(int(max(0, column.sub(1)))));
        const after = profile.element(bank.add(int(min(SEG_X - 1, column))));
        const angle = pose.x.add(dot(before.add(after).mul(0.5), weights)).toVar();
        const tangent = vec3(cos(angle), sin(angle), 0);
        const normal = normalize(cross(up, tangent)).toVar();
        normalLocal.assign(back ? normal.negate() : normal);
        const point = vec3(xy, z);
        return back ? point.sub(normal.mul(archiveThickness(size))) : point;
      })();

    const faces = [sheet.frontMesh, sheet.backMesh].map((source, side) => {
      const cpu = source.material as T.MeshPhysicalMaterial;
      const material = new T.MeshPhysicalNodeMaterial({
        specularIntensity: cpu.specularIntensity,
        alphaMap: cpu.alphaMap,
        alphaTest: cpu.alphaTest,
        roughness: cpu.roughness,
        metalness: cpu.metalness,
        bumpMap: cpu.bumpMap,
        roughnessMap: cpu.roughnessMap,
        envMap: cpu.envMap,
        envMapIntensity: cpu.envMapIntensity,
        bumpScale: cpu.bumpScale,
        shadowSide: cpu.shadowSide,
      });
      material.positionNode = position(side === 1);
      const mesh = new T.Mesh(flat[side], material);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.raycast = () => {};
      mesh.visible = false;
      sheet.group.add(mesh);
      return { source, cpu, mesh, material };
    });
    return { sheet, faces, pose, grip };
  });

  function enable(enabled: boolean) {
    for (const { sheet, faces } of surfaces) {
      sheet.gpuBend = enabled;
      // CPU lighting and the reverse face may be stale while dragging.
      if (!enabled) sheet.lastDeformP = Number.NaN;
      for (const { source, mesh, material } of faces) {
        source.visible = !enabled;
        mesh.visible = enabled;
        if (!enabled && material.map) {
          material.map = null;
          material.bumpMap = null;
          material.roughnessMap = null;
          material.needsUpdate = true;
        }
      }
    }
  }

  function update(open: number) {
    for (const { sheet, faces, pose, grip } of surfaces) {
      const live = sheetPose(sheet);
      const height = live.grip;
      const { thetaBase, curl, gravity, binding, twistLoad } = bendPose(
        live.progress,
        open,
        live.curl,
        height,
        live.recoil,
      );
      pose.value.set(thetaBase, curl, gravity, binding);
      grip.value.set(twistLoad, height ?? 0, height === undefined ? 0 : 1);
      // The scene owns the print cache, including locale changes and eviction.
      for (const { cpu, material } of faces) {
        if (
          material.map !== cpu.map ||
          material.bumpMap !== cpu.bumpMap ||
          material.roughnessMap !== cpu.roughnessMap
        ) {
          material.map = cpu.map;
          material.bumpMap = cpu.bumpMap;
          material.roughnessMap = cpu.roughnessMap;
          material.needsUpdate = true;
        }
      }
    }
  }

  function dispose() {
    enable(false);
    for (const { faces } of surfaces) {
      for (const { mesh, material } of faces) {
        mesh.removeFromParent();
        material.dispose();
      }
    }
    flat.forEach((geometry) => geometry.dispose());
  }
  return { enable, update, dispose };
}
