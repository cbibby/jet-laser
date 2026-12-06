// High-Performance Procedural 3D Voxel & Cartoon Models for ALL 67 items in "Theme Park Dream Park"
// Optimized with shared MeshLambertMaterial, per-item geometry merging & template caching!
import * as THREE from "../../vendor/three.module.min.js";
import { CATALOG_BY_ID, GRID_SIZE, getTrackSpec } from "./catalog.js";

const textureCache = new Map();
const materialCache = new Map();
const templateCache = new Map();

function makePixelTexture(key, drawFn, size = 64) {
  if (textureCache.has(key)) return textureCache.get(key);
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  drawFn(ctx, size);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  textureCache.set(key, tex);
  return tex;
}

export function makeGrassTexture() {
  return makePixelTexture("grass_grid", (ctx, s) => {
    ctx.fillStyle = "#34b249";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) {
      for (let x = 0; x < s; x += 8) {
        const hash = ((x * 73 + y * 37) % 17) / 17;
        ctx.fillStyle = hash > 0.62 ? "#42c757" : hash < 0.28 ? "#2a993d" : "#34b249";
        ctx.fillRect(x, y, 8, 8);
      }
    }
    ctx.strokeStyle = "rgba(15, 23, 42, 0.16)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, s - 2, s - 2);
  }, 64);
}

function makeBrickTexture(hex, metallic = false, rainbow = false) {
  const key = `brick_${hex}_${metallic}_${rainbow}`;
  return makePixelTexture(key, (ctx, s) => {
    if (rainbow) {
      const bands = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#a855f7", "#ec4899"];
      const bh = s / bands.length;
      bands.forEach((b, i) => {
        ctx.fillStyle = b;
        ctx.fillRect(0, i * bh, s, bh + 1);
      });
    } else {
      ctx.fillStyle = hex;
      ctx.fillRect(0, 0, s, s);
    }
    ctx.fillStyle = metallic ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.26)";
    ctx.fillRect(0, 0, s, 3);
    ctx.fillRect(0, s / 2 - 1, s, 3);
    ctx.fillRect(s / 2 - 1, 0, 3, s / 2);
    ctx.fillRect(s / 4 - 1, s / 2, 3, s / 2);
    ctx.fillRect((s * 3) / 4 - 1, s / 2, 3, s / 2);
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(2, 4, s / 2 - 5, 4);
    ctx.fillRect(s / 2 + 4, 4, s / 2 - 6, 4);
    ctx.fillRect(s / 4 + 4, s / 2 + 4, s / 2 - 6, 4);
  }, 64);
}

function makeSignTexture(key, bg, border, title, sub, icon) {
  return makePixelTexture(key, (ctx, s) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, s, s);
    ctx.strokeStyle = border;
    ctx.lineWidth = 10;
    ctx.strokeRect(6, 6, s - 12, s - 12);
    ctx.fillStyle = border;
    ctx.font = "bold 34px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(icon, s / 2, 46);
    ctx.font = "900 22px sans-serif";
    ctx.fillText(title, s / 2, 82);
    if (sub) {
      ctx.font = "800 18px sans-serif";
      ctx.fillText(sub, s / 2, 108);
    }
  }, 128);
}

function makeTntTexture() {
  return makePixelTexture("tnt_side", (ctx, s) => {
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 16) {
      ctx.fillStyle = x % 32 === 0 ? "#b91c1c" : "#ef4444";
      ctx.fillRect(x, 0, 14, s);
    }
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, s * 0.3, s, s * 0.4);
    ctx.fillStyle = "#0f172a";
    ctx.font = "900 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TNT", s / 2, s / 2 + 2);
  }, 128);
}

// MeshLambertMaterial is ~3-4x faster in WebGL fragment shaders than MeshStandardMaterial
// and gives bright, vibrant cartoon/Minecraft colors!
function getFastMat(color, opts = {}) {
  const key = JSON.stringify({ color, ...opts });
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = new THREE.MeshLambertMaterial({
    color,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSided ? THREE.DoubleSide : THREE.FrontSide,
  });
  materialCache.set(key, mat);
  return mat;
}

function getTexMat(key, map, opts = {}) {
  if (materialCache.has(key)) return materialCache.get(key);
  const mat = new THREE.MeshLambertMaterial({
    map,
    emissive: opts.emissive ? new THREE.Color(opts.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
  materialCache.set(key, mat);
  return mat;
}

function box(w, h, d, color, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), getFastMat(color, opts));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function cyl(rt, rb, h, segs, color, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, Math.min(segs, 10)), getFastMat(color, opts));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function sphere(r, color, x = 0, y = 0, z = 0, opts = {}) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), getFastMat(color, opts));
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  return mesh;
}

// ============================================================================
// MERGE STATIC SUB-MESHES BY MATERIAL (Cuts 15-26 draw calls per piece -> 2-4!)
// ============================================================================
function mergeGeometriesList(geos) {
  let totalVerts = 0;
  let hasUv = true;
  for (const g of geos) {
    const pos = g.getAttribute("position");
    if (!pos) continue;
    totalVerts += pos.count;
    if (!g.getAttribute("uv")) hasUv = false;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = hasUv ? new Float32Array(totalVerts * 2) : null;

  let vOff = 0;
  for (const g of geos) {
    const pos = g.getAttribute("position");
    if (!pos) continue;
    let norm = g.getAttribute("normal");
    if (!norm) {
      g.computeVertexNormals();
      norm = g.getAttribute("normal");
    }
    positions.set(pos.array, vOff * 3);
    normals.set(norm.array, vOff * 3);
    if (uvs) {
      const uv = g.getAttribute("uv");
      uvs.set(uv.array, vOff * 2);
    }
    vOff += pos.count;
  }

  const out = new THREE.BufferGeometry();
  out.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  out.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
  if (uvs) out.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  out.computeBoundingSphere();
  out.computeBoundingBox();
  return out;
}

function optimizeGroupToTemplate(rawGroup) {
  rawGroup.updateMatrixWorld(true);
  const result = new THREE.Group();
  const buckets = new Map(); // material -> BufferGeometry[]

  const isInsideAnimated = (obj) => {
    let cur = obj;
    while (cur) {
      if (cur.userData && cur.userData.animType) return true;
      cur = cur.parent;
    }
    return false;
  };

  // Preserve animated sub-groups and lights as-is; merge all static single-material meshes!
  const toKeep = [];
  rawGroup.children.forEach((child) => {
    if (child.isLight || (child.userData && child.userData.animType)) {
      toKeep.push(child);
    }
  });

  rawGroup.traverse((obj) => {
    if (!obj.isMesh) return;
    if (isInsideAnimated(obj)) return;
    if (Array.isArray(obj.material)) {
      // Multi-material mesh (like TNT cube): keep directly
      const clone = obj.clone();
      clone.position.setFromMatrixPosition(obj.matrixWorld);
      clone.quaternion.setFromRotationMatrix(obj.matrixWorld);
      clone.scale.setFromMatrixScale(obj.matrixWorld);
      result.add(clone);
      return;
    }
    const g = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    g.applyMatrix4(obj.matrixWorld);
    const list = buckets.get(obj.material) || [];
    list.push(g);
    buckets.set(obj.material, list);
  });

  for (const [mat, geos] of buckets.entries()) {
    const mergedGeo = mergeGeometriesList(geos);
    geos.forEach((g) => g.dispose());
    const mesh = new THREE.Mesh(mergedGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    result.add(mesh);
  }

  toKeep.forEach((child) => result.add(child));
  return result;
}

// ============================================================================
// 1. ROLLERCOASTER TRACK MESH BUILDER (Lean TubeGeometry + Merged Ties!)
// ============================================================================
function buildTrackMesh(item) {
  const group = new THREE.Group();
  const spec = getTrackSpec(item.trackKind);
  const segs = spec.segments || 12;
  const isSuper = Boolean(item.superSpeed);
  const isSpeedUp = item.trackKind === "speed_up";

  const railColor = isSpeedUp ? "#facc15" : isSuper ? "#22d3ee" : item.color || "#ef4444";
  const railEmissive = isSpeedUp ? "#f59e0b" : isSuper ? "#06b6d4" : "#000000";
  const railMat = getFastMat(railColor, {
    emissive: railEmissive,
    emissiveIntensity: isSuper ? 0.55 : 0,
  });
  const spineMat = getFastMat(isSuper ? "#1e3a8a" : "#334155");
  const tieMat = getFastMat(isSpeedUp ? "#fde047" : isSuper ? "#38bdf8" : "#cbd5e1", {
    emissive: isSpeedUp ? "#facc15" : isSuper ? "#0284c7" : "#000000",
    emissiveIntensity: isSpeedUp ? 0.7 : isSuper ? 0.35 : 0,
  });

  const leftPts = [];
  const rightPts = [];
  const spinePts = [];
  const halfGauge = 0.44;

  const samples = [];
  for (let i = 0; i <= segs; i++) {
    samples.push(spec.sample(i / segs));
  }

  const tieStep = segs >= 32 ? 3 : 2;
  for (let i = 0; i <= segs; i++) {
    const cur = samples[i];
    const prev = samples[Math.max(0, i - 1)];
    const next = samples[Math.min(segs, i + 1)];
    const pos = new THREE.Vector3(cur.x, cur.y, cur.z);
    const tangent = new THREE.Vector3(next.x - prev.x, next.y - prev.y, next.z - prev.z).normalize();
    const up = new THREE.Vector3(cur.ux, cur.uy, cur.uz).normalize();
    const side = new THREE.Vector3().crossVectors(up, tangent).normalize();
    if (side.lengthSq() < 0.001) side.set(1, 0, 0);
    const orthoUp = new THREE.Vector3().crossVectors(tangent, side).normalize();

    leftPts.push(pos.clone().addScaledVector(side, halfGauge));
    rightPts.push(pos.clone().addScaledVector(side, -halfGauge));
    spinePts.push(pos.clone().addScaledVector(orthoUp, -0.22));

    if (i > 0 && i < segs && i % tieStep === 0) {
      const tie = new THREE.Mesh(
        new THREE.BoxGeometry(halfGauge * 2.22, 0.08, isSpeedUp ? 0.24 : 0.14),
        tieMat
      );
      tie.position.copy(pos).addScaledVector(orthoUp, -0.08);
      const m = new THREE.Matrix4().makeBasis(side, orthoUp, tangent);
      tie.quaternion.setFromRotationMatrix(m);
      group.add(tie);
    }
  }

  // Lean radial (5) & tubular segments — visually crisp, 4x fewer triangles!
  const radialSegs = 5;
  const tubeSegs = Math.max(6, Math.min(28, Math.round(segs * 0.85)));
  const leftRail = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(leftPts), tubeSegs, 0.075, radialSegs, false),
    railMat
  );
  const rightRail = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rightPts), tubeSegs, 0.075, radialSegs, false),
    railMat
  );
  const spine = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spinePts), Math.max(5, Math.round(tubeSegs * 0.75)), 0.095, 4, false),
    spineMat
  );
  group.add(leftRail, rightRail, spine);

  if (isSuper) {
    const mid = samples[Math.floor(segs / 2)];
    group.add(box(0.26, 0.06, 0.65, isSpeedUp ? "#fde047" : "#38bdf8", mid.x, mid.y - 0.04, mid.z, {
      emissive: isSpeedUp ? "#facc15" : "#22d3ee",
      emissiveIntensity: 0.9,
    }));
  }

  if (item.trackKind === "loop") {
    group.add(cyl(0.09, 0.12, 2.4, 6, "#475569", -0.55, 1.2, 1.0));
    group.add(cyl(0.09, 0.12, 2.4, 6, "#475569", 0.55, 1.2, 1.0));
  }

  return group;
}

// ============================================================================
// 2. THINGS ON THE TRACK (Tunnel + 4 Rideable Karts!)
// ============================================================================
function buildTunnelMesh() {
  const g = new THREE.Group();
  const ringMat = getFastMat("#38bdf8", { emissive: "#38bdf8", emissiveIntensity: 0.85 });
  const archGeo = new THREE.CylinderGeometry(1.12, 1.12, 2.0, 10, 1, true, 0, Math.PI);
  const arch = new THREE.Mesh(archGeo, getFastMat("#312e81", { doubleSided: true }));
  arch.rotation.z = Math.PI / 2;
  arch.rotation.y = Math.PI / 2;
  arch.position.set(0, 0.9, 0);
  g.add(arch);
  g.add(box(0.22, 0.95, 2.0, "#4338ca", -1.04, 0.47, 0));
  g.add(box(0.22, 0.95, 2.0, "#4338ca", 1.04, 0.47, 0));
  for (const rz of [-0.94, 0.94]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.08, 6, 12, Math.PI), ringMat);
    ring.position.set(0, 0.9, rz);
    g.add(ring);
  }
  g.add(box(2.0, 0.12, 2.0, "#1e1b4b", 0, 0.06, 0));
  return g;
}

export function buildKartMesh(kartStyle) {
  const key = `__kart_${kartStyle}`;
  if (templateCache.has(key)) return templateCache.get(key).clone(true);

  const g = new THREE.Group();
  const wheelOffsets = [
    [-0.44, 0.16, -0.42],
    [0.44, 0.16, -0.42],
    [-0.44, 0.16, 0.42],
    [0.44, 0.16, 0.42],
  ];
  for (const [wx, wy, wz] of wheelOffsets) {
    const w = cyl(0.16, 0.16, 0.14, 8, "#1e293b", wx, wy, wz);
    w.rotation.z = Math.PI / 2;
    g.add(w);
    const hub = cyl(0.08, 0.08, 0.16, 6, "#facc15", wx, wy, wz);
    hub.rotation.z = Math.PI / 2;
    g.add(hub);
  }

  if (kartStyle === "space") {
    g.add(box(0.95, 0.36, 1.38, "#38bdf8", 0, 0.38, 0));
    g.add(box(1.36, 0.12, 0.56, "#1d4ed8", 0, 0.36, -0.18));
    g.add(box(0.68, 0.32, 0.65, "#bae6fd", 0, 0.68, 0.14, { transparent: true, opacity: 0.72, emissive: "#38bdf8", emissiveIntensity: 0.25 }));
    const n1 = cyl(0.12, 0.16, 0.3, 8, "#0ea5e9", -0.25, 0.38, -0.78, { emissive: "#38bdf8", emissiveIntensity: 0.9 });
    const n2 = cyl(0.12, 0.16, 0.3, 8, "#0ea5e9", 0.25, 0.38, -0.78, { emissive: "#38bdf8", emissiveIntensity: 0.9 });
    n1.rotation.x = Math.PI / 2;
    n2.rotation.x = Math.PI / 2;
    g.add(n1, n2);
  } else if (kartStyle === "dino") {
    g.add(box(0.94, 0.42, 1.35, "#22c55e", 0, 0.4, 0));
    g.add(box(0.84, 0.42, 0.58, "#16a34a", 0, 0.72, 0.55));
    for (const tx of [-0.28, 0, 0.28]) g.add(box(0.12, 0.14, 0.08, "#ffffff", tx, 0.5, 0.84));
    g.add(box(0.14, 0.14, 0.14, "#fde047", -0.36, 0.82, 0.56, { emissive: "#facc15", emissiveIntensity: 0.5 }));
    g.add(box(0.14, 0.14, 0.14, "#fde047", 0.36, 0.82, 0.56, { emissive: "#facc15", emissiveIntensity: 0.5 }));
    for (const sz of [-0.55, -0.25, 0.05]) g.add(box(0.16, 0.22, 0.16, "#facc15", 0, 0.72, sz));
  } else if (kartStyle === "jet") {
    g.add(box(0.9, 0.38, 1.48, "#f97316", 0, 0.38, 0.05));
    g.add(box(0.54, 0.28, 0.55, "#ef4444", 0, 0.38, 0.85));
    g.add(box(1.48, 0.09, 0.42, "#fbbf24", 0, 0.38, -0.25));
    g.add(box(0.12, 0.48, 0.36, "#ef4444", 0, 0.72, -0.58));
    for (const jx of [-0.28, 0.28]) {
      const nozzle = cyl(0.16, 0.14, 0.34, 8, "#475569", jx, 0.42, -0.78);
      nozzle.rotation.x = Math.PI / 2;
      g.add(nozzle);
      const flame = sphere(0.15, "#fb923c", jx, 0.42, -1.0, { emissive: "#f97316", emissiveIntensity: 1.0 });
      g.add(flame);
    }
  } else {
    g.add(box(0.98, 0.44, 1.36, "#b45309", 0, 0.42, 0));
    g.add(box(1.04, 0.14, 1.42, "#facc15", 0, 0.62, 0));
    g.add(box(0.76, 0.36, 0.08, "#e0f2fe", 0, 0.82, 0.52, { transparent: true, opacity: 0.65 }));
    g.add(sphere(0.1, "#fef08a", -0.32, 0.44, 0.72, { emissive: "#fde047", emissiveIntensity: 0.9 }));
    g.add(sphere(0.1, "#fef08a", 0.32, 0.44, 0.72, { emissive: "#fde047", emissiveIntensity: 0.9 }));
  }

  g.add(box(0.68, 0.22, 0.46, "#1e293b", 0, 0.48, -0.18));
  g.add(box(0.74, 0.08, 0.08, "#facc15", 0, 0.68, 0.16));

  const optimized = optimizeGroupToTemplate(g);
  templateCache.set(key, optimized);
  return optimized.clone(true);
}

// ============================================================================
// 3. ALL 19 STATUES (Chunky Voxel-Cartoon Masterpieces!)
// ============================================================================
function buildStatueMesh(id) {
  const g = new THREE.Group();
  const addPedestal = (col = "#475569") => {
    g.add(box(1.65, 0.22, 1.65, col, 0, 0.11, 0));
  };

  switch (id) {
    case "statue_trex": {
      addPedestal("#334155");
      g.add(box(0.42, 0.9, 0.42, "#15803d", -0.32, 0.66, 0));
      g.add(box(0.42, 0.9, 0.42, "#15803d", 0.32, 0.66, 0));
      g.add(box(1.0, 1.1, 1.05, "#16a34a", 0, 1.55, -0.05));
      g.add(box(0.55, 0.5, 1.2, "#15803d", 0, 1.35, -1.0));
      g.add(box(0.86, 0.78, 1.15, "#22c55e", 0, 2.45, 0.42));
      g.add(box(0.2, 0.35, 0.2, "#16a34a", -0.58, 1.55, 0.38));
      g.add(box(0.2, 0.35, 0.2, "#16a34a", 0.58, 1.55, 0.38));
      g.add(box(0.14, 0.14, 0.14, "#fde047", -0.42, 2.6, 0.65, { emissive: "#facc15", emissiveIntensity: 0.4 }));
      g.add(box(0.14, 0.14, 0.14, "#fde047", 0.42, 2.6, 0.65, { emissive: "#facc15", emissiveIntensity: 0.4 }));
      for (const tx of [-0.26, 0, 0.26]) g.add(box(0.12, 0.16, 0.1, "#ffffff", tx, 2.02, 0.94));
      break;
    }

    case "statue_ghost": {
      const ghost = new THREE.Group();
      ghost.userData.animType = "bob";
      ghost.add(sphere(0.68, "#e0f2fe", 0, 1.55, 0, { transparent: true, opacity: 0.86, emissive: "#38bdf8", emissiveIntensity: 0.45 }));
      ghost.add(cyl(0.66, 0.72, 1.0, 10, "#e0f2fe", 0, 1.05, 0, { transparent: true, opacity: 0.84, emissive: "#38bdf8", emissiveIntensity: 0.35 }));
      ghost.add(sphere(0.14, "#0f172a", -0.24, 1.62, 0.58));
      ghost.add(sphere(0.14, "#0f172a", 0.24, 1.62, 0.58));
      ghost.add(sphere(0.16, "#0f172a", 0, 1.32, 0.6));
      ghost.add(box(0.28, 0.24, 0.52, "#e0f2fe", -0.72, 1.3, 0.2, { transparent: true, opacity: 0.84 }));
      ghost.add(box(0.28, 0.24, 0.52, "#e0f2fe", 0.72, 1.3, 0.2, { transparent: true, opacity: 0.84 }));
      g.add(ghost);
      break;
    }

    case "statue_tiger": {
      addPedestal();
      g.add(box(0.26, 0.65, 0.26, "#f97316", -0.35, 0.54, 0.45));
      g.add(box(0.26, 0.65, 0.26, "#f97316", 0.35, 0.54, 0.45));
      g.add(box(0.26, 0.65, 0.26, "#f97316", -0.35, 0.54, -0.45));
      g.add(box(0.26, 0.65, 0.26, "#f97316", 0.35, 0.54, -0.45));
      g.add(box(0.86, 0.68, 1.38, "#f97316", 0, 1.1, 0));
      for (const sz of [-0.42, -0.1, 0.22]) g.add(box(0.9, 0.64, 0.14, "#0f172a", 0, 1.12, sz));
      g.add(box(0.76, 0.68, 0.7, "#fb923c", 0, 1.5, 0.8));
      g.add(box(0.46, 0.28, 0.24, "#fff7ed", 0, 1.36, 1.18));
      g.add(box(0.18, 0.2, 0.12, "#f97316", -0.3, 1.9, 0.75));
      g.add(box(0.18, 0.2, 0.12, "#f97316", 0.3, 1.9, 0.75));
      g.add(box(0.12, 0.12, 0.1, "#22c55e", -0.2, 1.6, 1.16));
      g.add(box(0.12, 0.12, 0.1, "#22c55e", 0.2, 1.6, 1.16));
      break;
    }

    case "statue_giraffe": {
      addPedestal();
      for (const [lx, lz] of [[-0.28, 0.36], [0.28, 0.36], [-0.28, -0.36], [0.28, -0.36]]) {
        g.add(box(0.2, 1.25, 0.2, "#facc15", lx, 0.82, lz));
      }
      g.add(box(0.76, 0.62, 1.1, "#facc15", 0, 1.65, 0));
      g.add(box(0.38, 1.95, 0.38, "#fde047", 0, 2.75, 0.35));
      g.add(box(0.5, 0.44, 0.76, "#facc15", 0, 3.72, 0.56));
      g.add(box(0.1, 0.26, 0.1, "#92400e", -0.15, 4.04, 0.46));
      g.add(box(0.1, 0.26, 0.1, "#92400e", 0.15, 4.04, 0.46));
      for (const [sx, sy, sz] of [[0.39, 1.65, 0.1], [-0.39, 1.6, -0.2], [0.2, 2.4, 0.35], [-0.2, 3.0, 0.35]]) {
        g.add(box(0.08, 0.22, 0.22, "#92400e", sx, sy, sz));
      }
      break;
    }

    case "statue_elephant": {
      addPedestal();
      for (const [lx, lz] of [[-0.4, 0.42], [0.4, 0.42], [-0.4, -0.42], [0.4, -0.42]]) {
        g.add(cyl(0.22, 0.24, 0.85, 8, "#64748b", lx, 0.62, lz));
      }
      g.add(box(1.24, 0.96, 1.44, "#94a3b8", 0, 1.42, -0.04));
      g.add(box(0.94, 0.86, 0.82, "#94a3b8", 0, 1.72, 0.8));
      g.add(box(0.14, 0.78, 0.62, "#cbd5e1", -0.62, 1.76, 0.66));
      g.add(box(0.14, 0.78, 0.62, "#cbd5e1", 0.62, 1.76, 0.66));
      g.add(box(0.28, 0.92, 0.28, "#94a3b8", 0, 1.18, 1.24));
      g.add(box(0.12, 0.12, 0.44, "#f8fafc", -0.26, 1.44, 1.32));
      g.add(box(0.12, 0.12, 0.44, "#f8fafc", 0.26, 1.44, 1.32));
      break;
    }

    case "statue_crocodile": {
      g.add(box(0.9, 0.44, 1.42, "#15803d", 0, 0.38, -0.1));
      g.add(box(0.76, 0.36, 0.96, "#16a34a", 0, 0.36, 0.96));
      g.add(box(0.46, 0.3, 1.05, "#14532d", 0, 0.3, -1.18));
      for (const [lx, lz] of [[-0.55, 0.35], [0.55, 0.35], [-0.55, -0.45], [0.55, -0.45]]) {
        g.add(box(0.28, 0.24, 0.3, "#166534", lx, 0.16, lz));
      }
      for (const tz of [0.65, 0.95, 1.25]) {
        g.add(box(0.08, 0.12, 0.08, "#ffffff", -0.36, 0.22, tz));
        g.add(box(0.08, 0.12, 0.08, "#ffffff", 0.36, 0.22, tz));
      }
      g.add(box(0.16, 0.16, 0.16, "#fde047", -0.24, 0.62, 0.62));
      g.add(box(0.16, 0.16, 0.16, "#fde047", 0.24, 0.62, 0.62));
      break;
    }

    case "statue_owl": {
      addPedestal("#78350f");
      g.add(cyl(0.52, 0.58, 1.15, 8, "#92400e", 0, 0.85, 0));
      g.add(box(0.76, 0.62, 0.72, "#b45309", 0, 1.65, 0.04));
      g.add(box(0.62, 0.76, 0.22, "#fef3c7", 0, 0.88, 0.44));
      g.add(sphere(0.18, "#fde047", -0.2, 1.72, 0.38, { emissive: "#f59e0b", emissiveIntensity: 0.3 }));
      g.add(sphere(0.18, "#fde047", 0.2, 1.72, 0.38, { emissive: "#f59e0b", emissiveIntensity: 0.3 }));
      g.add(sphere(0.08, "#0f172a", -0.2, 1.72, 0.52));
      g.add(sphere(0.08, "#0f172a", 0.2, 1.72, 0.52));
      g.add(box(0.16, 0.18, 0.22, "#f97316", 0, 1.54, 0.44));
      g.add(box(0.16, 0.24, 0.14, "#78350f", -0.34, 2.02, 0.04));
      g.add(box(0.16, 0.24, 0.14, "#78350f", 0.34, 2.02, 0.04));
      break;
    }

    case "statue_robin": {
      addPedestal("#78350f");
      g.add(box(0.1, 0.42, 0.1, "#f97316", -0.18, 0.42, 0));
      g.add(box(0.1, 0.42, 0.1, "#f97316", 0.18, 0.42, 0));
      g.add(sphere(0.56, "#78350f", 0, 1.0, -0.05));
      g.add(sphere(0.46, "#ef4444", 0, 0.98, 0.24));
      g.add(sphere(0.36, "#78350f", 0, 1.48, 0.24));
      g.add(box(0.14, 0.12, 0.28, "#facc15", 0, 1.46, 0.62));
      g.add(box(0.24, 0.14, 0.62, "#451a03", 0, 1.06, -0.68));
      break;
    }

    case "statue_danger_sign":
    case "statue_keep_away_sign": {
      const isDanger = id === "statue_danger_sign";
      g.add(cyl(0.1, 0.12, 2.0, 6, "#64748b", 0, 1.0, 0));
      const tex = makeSignTexture(
        id,
        isDanger ? "#facc15" : "#ef4444",
        isDanger ? "#0f172a" : "#ffffff",
        isDanger ? "DANGER" : "KEEP",
        isDanger ? "COASTER!" : "AWAY!",
        isDanger ? "⚠" : "⛔"
      );
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(1.55, 1.15, 0.14),
        getTexMat(`sign_mat_${id}`, tex)
      );
      board.position.set(0, 1.75, 0);
      board.castShadow = true;
      g.add(board);
      break;
    }

    case "statue_tnt": {
      const sideTex = makeTntTexture();
      const topMat = getFastMat("#7f1d1d");
      const sideMat = getTexMat("tnt_side_mat", sideTex);
      const tnt = new THREE.Mesh(new THREE.BoxGeometry(1.85, 1.85, 1.85), [
        sideMat, sideMat, topMat, topMat, sideMat, sideMat,
      ]);
      tnt.position.set(0, 0.925, 0);
      tnt.castShadow = true;
      tnt.receiveShadow = true;
      g.add(tnt);
      g.add(cyl(0.06, 0.06, 0.36, 6, "#cbd5e1", 0, 2.0, 0));
      const spark = sphere(0.14, "#fde047", 0, 2.22, 0, { emissive: "#f97316", emissiveIntensity: 1.0 });
      spark.userData.animType = "pulse";
      g.add(spark);
      break;
    }

    case "statue_screaming": {
      const colors = [
        { x: -0.45, shirt: "#ec4899", hair: "#facc15" },
        { x: 0.45, shirt: "#38bdf8", hair: "#78350f" },
      ];
      colors.forEach((p, idx) => {
        const person = new THREE.Group();
        person.position.set(p.x, 0, idx === 0 ? 0.12 : -0.12);
        person.userData.animType = "jump";
        person.userData.phase = idx * 1.9;
        person.add(box(0.22, 0.58, 0.22, "#1e3a8a", -0.14, 0.29, 0));
        person.add(box(0.22, 0.58, 0.22, "#1e3a8a", 0.14, 0.29, 0));
        person.add(box(0.56, 0.68, 0.34, p.shirt, 0, 0.92, 0));
        person.add(box(0.46, 0.46, 0.46, "#fed7aa", 0, 1.5, 0));
        person.add(box(0.5, 0.18, 0.5, p.hair, 0, 1.76, 0));
        person.add(box(0.16, 0.2, 0.08, "#0f172a", 0, 1.4, 0.24));
        person.add(box(0.16, 0.62, 0.16, p.shirt, -0.38, 1.52, 0));
        person.add(box(0.16, 0.62, 0.16, p.shirt, 0.38, 1.52, 0));
        g.add(person);
      });
      break;
    }

    case "statue_flowers": {
      const spots = [
        [-0.5, -0.45, "#f43f5e"],
        [0.45, -0.35, "#facc15"],
        [0.0, 0.05, "#ec4899"],
        [-0.45, 0.48, "#38bdf8"],
        [0.48, 0.45, "#a855f7"],
      ];
      spots.forEach(([fx, fz, col]) => {
        g.add(box(0.12, 0.62, 0.12, "#16a34a", fx, 0.31, fz));
        g.add(box(0.42, 0.18, 0.42, col, fx, 0.68, fz, { emissive: col, emissiveIntensity: 0.15 }));
        g.add(box(0.18, 0.22, 0.18, "#fde047", fx, 0.72, fz));
      });
      break;
    }

    case "statue_cars": {
      g.add(box(1.16, 0.46, 1.75, "#ef4444", 0, 0.45, 0));
      g.add(box(0.98, 0.42, 0.92, "#38bdf8", 0, 0.86, -0.05));
      g.add(box(0.9, 0.08, 0.84, "#ef4444", 0, 1.09, -0.05));
      for (const [wx, wz] of [[-0.6, 0.52], [0.6, 0.52], [-0.6, -0.52], [0.6, -0.52]]) {
        const wheel = cyl(0.22, 0.22, 0.18, 8, "#0f172a", wx, 0.22, wz);
        wheel.rotation.z = Math.PI / 2;
        g.add(wheel);
      }
      g.add(box(0.24, 0.14, 0.1, "#fef08a", -0.36, 0.48, 0.88, { emissive: "#fde047", emissiveIntensity: 0.9 }));
      g.add(box(0.24, 0.14, 0.1, "#fef08a", 0.36, 0.48, 0.88, { emissive: "#fde047", emissiveIntensity: 0.9 }));
      break;
    }

    case "statue_xwing": {
      addPedestal("#1e293b");
      const ship = new THREE.Group();
      ship.position.set(0, 1.45, 0);
      ship.userData.animType = "bob";
      ship.add(box(0.42, 0.38, 2.1, "#e2e8f0", 0, 0, 0.1));
      ship.add(box(0.26, 0.24, 0.7, "#cbd5e1", 0, -0.04, 1.35));
      ship.add(box(0.32, 0.24, 0.6, "#38bdf8", 0, 0.24, -0.15));
      ship.add(sphere(0.14, "#3b82f6", 0, 0.24, -0.55));
      for (const [ang, sx] of [[0.42, 1], [-0.42, 1], [-0.42, -1], [0.42, -1]]) {
        const wing = new THREE.Group();
        wing.position.set(sx * 0.22, 0, -0.4);
        wing.rotation.z = ang * sx;
        wing.add(box(1.35, 0.08, 0.48, "#f1f5f9", sx * 0.68, 0, 0));
        wing.add(box(0.38, 0.09, 0.5, "#ef4444", sx * 0.45, 0, 0));
        const gun = cyl(0.04, 0.04, 0.9, 6, "#94a3b8", sx * 1.32, 0, 0.35);
        gun.rotation.x = Math.PI / 2;
        wing.add(gun);
        ship.add(wing);
      }
      for (const [ex, ey] of [[-0.28, 0.16], [0.28, 0.16], [-0.28, -0.16], [0.28, -0.16]]) {
        ship.add(sphere(0.11, "#fb7185", ex, ey, -0.96, { emissive: "#f43f5e", emissiveIntensity: 0.95 }));
      }
      g.add(ship);
      break;
    }

    case "statue_falcon": {
      addPedestal("#1e293b");
      const mf = new THREE.Group();
      mf.position.set(0, 1.35, 0);
      mf.userData.animType = "bob";
      mf.add(cyl(1.15, 1.22, 0.36, 12, "#cbd5e1", 0, 0, 0));
      mf.add(cyl(0.48, 0.62, 0.18, 10, "#94a3b8", 0, 0.24, 0));
      mf.add(box(0.42, 0.26, 1.05, "#e2e8f0", -0.34, 0, 1.12));
      mf.add(box(0.42, 0.26, 1.05, "#e2e8f0", 0.34, 0, 1.12));
      const cock = cyl(0.18, 0.2, 0.9, 8, "#94a3b8", -0.92, 0.06, 0.55);
      cock.rotation.x = Math.PI / 2;
      mf.add(cock);
      mf.add(sphere(0.18, "#38bdf8", -0.92, 0.06, 1.02, { emissive: "#0ea5e9", emissiveIntensity: 0.4 }));
      mf.add(cyl(0.24, 0.06, 0.14, 8, "#f8fafc", 0.52, 0.3, 0.25));
      mf.add(box(1.1, 0.14, 0.12, "#38bdf8", 0, 0, -1.16, { emissive: "#38bdf8", emissiveIntensity: 1.0 }));
      g.add(mf);
      break;
    }

    case "statue_vader": {
      addPedestal("#1e1b4b");
      g.add(box(0.32, 0.72, 0.32, "#0f172a", -0.22, 0.58, 0));
      g.add(box(0.32, 0.72, 0.32, "#0f172a", 0.22, 0.58, 0));
      g.add(box(0.84, 0.92, 0.48, "#1e293b", 0, 1.38, 0));
      g.add(box(1.06, 1.48, 0.12, "#020617", 0, 1.15, -0.32));
      g.add(box(0.34, 0.24, 0.08, "#334155", 0, 1.46, 0.26));
      g.add(box(0.08, 0.08, 0.1, "#ef4444", -0.08, 1.48, 0.28, { emissive: "#ef4444", emissiveIntensity: 0.9 }));
      g.add(box(0.08, 0.08, 0.1, "#38bdf8", 0.08, 1.48, 0.28, { emissive: "#38bdf8", emissiveIntensity: 0.9 }));
      g.add(box(0.76, 0.32, 0.68, "#0f172a", 0, 2.02, 0));
      g.add(sphere(0.38, "#0f172a", 0, 2.26, 0));
      g.add(box(0.46, 0.14, 0.12, "#334155", 0, 2.18, 0.3));
      g.add(box(0.22, 0.22, 0.52, "#0f172a", 0.54, 1.56, 0.24));
      g.add(cyl(0.055, 0.055, 0.3, 6, "#cbd5e1", 0.54, 1.72, 0.52));
      g.add(cyl(0.05, 0.05, 1.45, 6, "#ff2a4b", 0.54, 2.55, 0.52, { emissive: "#ef4444", emissiveIntensity: 1.2 }));
      break;
    }

    case "statue_butterflies": {
      const bCols = ["#ec4899", "#38bdf8", "#facc15", "#a855f7"];
      bCols.forEach((col, i) => {
        const bf = new THREE.Group();
        bf.position.set(Math.cos(i * 1.6) * 0.55, 0.75 + i * 0.34, Math.sin(i * 1.6) * 0.55);
        bf.userData.animType = "flutter";
        bf.userData.phase = i * 1.4;
        bf.add(box(0.08, 0.08, 0.38, "#0f172a", 0, 0, 0));
        bf.add(box(0.36, 0.04, 0.28, col, -0.22, 0.04, 0, { emissive: col, emissiveIntensity: 0.35 }));
        bf.add(box(0.36, 0.04, 0.28, col, 0.22, 0.04, 0, { emissive: col, emissiveIntensity: 0.35 }));
        g.add(bf);
      });
      break;
    }

    case "statue_snowflakes": {
      const flake = new THREE.Group();
      flake.position.set(0, 1.25, 0);
      flake.userData.animType = "spin";
      for (let i = 0; i < 3; i++) {
        const bar = box(1.55, 0.14, 0.14, "#e0f2fe", 0, 0, 0, {
          emissive: "#38bdf8",
          emissiveIntensity: 0.8,
        });
        bar.rotation.z = (i * Math.PI) / 3;
        flake.add(bar);
      }
      flake.add(sphere(0.24, "#ffffff", 0, 0, 0, { emissive: "#7dd3fc", emissiveIntensity: 0.9 }));
      g.add(flake);
      break;
    }

    default:
      g.add(box(1.2, 1.2, 1.2, "#a855f7", 0, 0.6, 0));
  }

  return g;
}

// ============================================================================
// 4. ITEMS (Lights, Scaffolding & All 13 Brick Colors!)
// ============================================================================
function buildItemMesh(item) {
  const g = new THREE.Group();

  if (item.id === "item_lights") {
    g.add(cyl(0.18, 0.24, 0.35, 6, "#334155", 0, 0.18, 0));
    g.add(cyl(0.09, 0.12, 2.25, 6, "#1e293b", 0, 1.35, 0));
    g.add(box(0.58, 0.12, 0.58, "#0f172a", 0, 2.52, 0));
    g.add(sphere(0.36, "#fef9c3", 0, 2.84, 0, { emissive: "#fde047", emissiveIntensity: 1.2 }));
    g.add(cyl(0.12, 0.44, 0.24, 6, "#0f172a", 0, 3.24, 0));
    // PointLight starts hidden in Day mode & toggles on in Sunset/Night in main.js!
    const pt = new THREE.PointLight(0xffeaa7, 5.5, 16, 1.5);
    pt.position.set(0, 2.84, 0);
    pt.visible = false;
    g.add(pt);
    return g;
  }

  if (item.id === "item_scaffolding") {
    const col = "#94a3b8";
    const post = (px, pz) => g.add(box(0.16, GRID_SIZE, 0.16, col, px, GRID_SIZE / 2, pz));
    post(-0.88, -0.88);
    post(0.88, -0.88);
    post(-0.88, 0.88);
    post(0.88, 0.88);
    for (const y of [0.12, GRID_SIZE - 0.12]) {
      g.add(box(1.92, 0.12, 0.12, "#cbd5e1", 0, y, -0.88));
      g.add(box(1.92, 0.12, 0.12, "#cbd5e1", 0, y, 0.88));
      g.add(box(0.12, 0.12, 1.92, "#cbd5e1", -0.88, y, 0));
      g.add(box(0.12, 0.12, 1.92, "#cbd5e1", 0.88, y, 0));
    }
    const diag1 = box(0.1, 2.5, 0.1, "#64748b", 0, 1.0, 0.88);
    diag1.rotation.z = Math.PI / 4;
    const diag2 = box(0.1, 2.5, 0.1, "#64748b", 0, 1.0, -0.88);
    diag2.rotation.z = -Math.PI / 4;
    g.add(diag1, diag2);
    return g;
  }

  const tex = makeBrickTexture(item.color, Boolean(item.metallic), Boolean(item.rainbow));
  const mat = item.rainbow
    ? new THREE.MeshLambertMaterial({
        map: tex,
        emissive: new THREE.Color("#ec4899"),
        emissiveIntensity: 0.3,
      })
    : getTexMat(`brick_mat_${item.id}`, tex, {
        emissive: item.metallic ? "#92400e" : "#000000",
        emissiveIntensity: item.metallic ? 0.22 : 0,
      });
  const cube = new THREE.Mesh(new THREE.BoxGeometry(GRID_SIZE, GRID_SIZE, GRID_SIZE), mat);
  cube.position.set(0, GRID_SIZE / 2, 0);
  cube.castShadow = true;
  cube.receiveShadow = true;
  if (item.rainbow) {
    cube.userData.animType = "rainbow";
  }
  g.add(cube);
  return g;
}

// ============================================================================
// 5. HUTS (Ticket Hut, Gift Shop, House Hut!)
// ============================================================================
function buildHutMesh(id) {
  const g = new THREE.Group();

  if (id === "hut_ticket") {
    g.add(box(2.0, 2.2, 2.0, "#f8fafc", 0, 1.1, 0));
    g.add(box(1.3, 0.95, 0.16, "#38bdf8", 0, 1.45, 0.96, { emissive: "#0284c7", emissiveIntensity: 0.35 }));
    g.add(box(1.5, 0.16, 0.45, "#92400e", 0, 0.96, 1.12));
    for (let i = 0; i < 5; i++) {
      g.add(box(0.42, 0.22, 0.62, i % 2 === 0 ? "#ef4444" : "#ffffff", -0.84 + i * 0.42, 2.08, 1.18));
    }
    const roof = cyl(0.15, 1.65, 1.05, 4, "#ef4444", 0, 2.72, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    const signTex = makeSignTexture("ticket_hut_sign", "#facc15", "#0f172a", "TICKETS", "ADMIT 1", "🎟");
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.52, 0.12), getTexMat("ticket_sign_mat", signTex));
    sign.position.set(0, 2.48, 0.98);
    g.add(sign);
  } else if (id === "hut_gift") {
    g.add(box(2.6, 2.35, 2.2, "#a855f7", 0, 1.175, 0));
    g.add(box(2.74, 0.26, 2.34, "#facc15", 0, 2.42, 0));
    g.add(box(0.75, 1.45, 0.14, "#312e81", -0.58, 0.725, 1.08));
    g.add(box(1.05, 0.95, 0.14, "#bae6fd", 0.56, 1.25, 1.08, { emissive: "#38bdf8", emissiveIntensity: 0.25 }));
    g.add(box(0.95, 0.72, 0.95, "#ec4899", 0, 2.9, 0));
    g.add(box(1.0, 0.75, 0.2, "#fde047", 0, 2.9, 0));
    g.add(box(0.2, 0.75, 1.0, "#fde047", 0, 2.9, 0));
    const signTex = makeSignTexture("gift_shop_sign", "#ec4899", "#ffffff", "GIFT", "SHOP!", "🎁");
    const sign = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.54, 0.12), getTexMat("gift_sign_mat", signTex));
    sign.position.set(0, 2.08, 1.15);
    g.add(sign);
  } else {
    g.add(box(2.5, 2.2, 2.4, "#fef3c7", 0, 1.1, 0));
    g.add(box(0.72, 1.4, 0.14, "#92400e", 0, 0.7, 1.18));
    g.add(box(0.55, 0.55, 0.14, "#38bdf8", -0.78, 1.32, 1.18, { emissive: "#fde047", emissiveIntensity: 0.35 }));
    g.add(box(0.55, 0.55, 0.14, "#38bdf8", 0.78, 1.32, 1.18, { emissive: "#fde047", emissiveIntensity: 0.35 }));
    const roof = cyl(0.18, 2.05, 1.35, 4, "#0284c7", 0, 2.86, 0);
    roof.rotation.y = Math.PI / 4;
    g.add(roof);
    g.add(box(0.38, 0.85, 0.38, "#b91c1c", 0.68, 2.98, -0.42));
  }

  return g;
}

function makeGlassTexture(key, tint, border) {
  return makePixelTexture(key, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    ctx.fillStyle = tint;
    ctx.fillRect(4, 4, s - 8, s - 8);
    ctx.strokeStyle = border;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, s - 6, s - 6);
    // Crisp diagonal glass shine streaks
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, 24);
    ctx.lineTo(24, 14);
    ctx.moveTo(18, 42);
    ctx.lineTo(42, 18);
    ctx.stroke();
  }, 64);
}

// ============================================================================
// 4B. COOL BUILDABLE BRICK SHAPES (Stairs, Roofs, Walls, Fences, Pillars, Arches & Glass!)
// ============================================================================
function buildBrickShapeMesh(item) {
  const g = new THREE.Group();
  const col = item.color || "#94a3b8";
  const shape = item.brickShape;

  if (shape === "stairs") {
    const tex = makeBrickTexture(col, Boolean(item.metallic), false);
    const mat = getTexMat(`stair_mat_${item.id}`, tex, {
      emissive: item.metallic ? "#92400e" : "#000000",
      emissiveIntensity: item.metallic ? 0.2 : 0,
    });
    // 4 crisp ascending voxel steps (+Z goes up!)
    for (let i = 0; i < 4; i++) {
      const stepH = ((i + 1) / 4) * GRID_SIZE;
      const stepD = GRID_SIZE / 4;
      const m = new THREE.Mesh(new THREE.BoxGeometry(GRID_SIZE, stepH, stepD), mat);
      m.position.set(0, stepH / 2, -GRID_SIZE / 2 + stepD * (i + 0.5));
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    return g;
  }

  if (shape === "roof") {
    const tex = makeBrickTexture(col, false, false);
    const mat = getTexMat(`roof_mat_${item.id}`, tex);
    // Stepped shingled roof slope rising smoothly toward +Z
    const slices = 6;
    for (let i = 0; i < slices; i++) {
      const frac = (i + 1) / slices;
      const h = GRID_SIZE * frac;
      const d = GRID_SIZE / slices;
      const m = new THREE.Mesh(new THREE.BoxGeometry(GRID_SIZE, h, d), mat);
      m.position.set(0, h / 2, -GRID_SIZE / 2 + d * (i + 0.5));
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    // Decorative roof trim ridge on top
    g.add(box(GRID_SIZE + 0.06, 0.16, 0.28, "#fde047", 0, GRID_SIZE, GRID_SIZE / 2 - 0.14));
    return g;
  }

  if (shape === "battlement") {
    const tex = makeBrickTexture(col, false, false);
    const mat = getTexMat(`bat_mat_${item.id}`, tex);
    const wall = new THREE.Mesh(new THREE.BoxGeometry(GRID_SIZE, 1.55, 0.72), mat);
    wall.position.set(0, 0.775, 0);
    g.add(wall);
    // 3 classic castle crenellation merlons on top!
    for (const mx of [-0.72, 0, 0.72]) {
      const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.45, 0.78), mat);
      merlon.position.set(mx, 1.775, 0);
      g.add(merlon);
    }
    return g;
  }

  if (shape === "fence") {
    // Sleek White & Gold Theme Park Safety Railing!
    g.add(box(0.22, 1.45, 0.22, "#f8fafc", -0.82, 0.725, 0));
    g.add(box(0.22, 1.45, 0.22, "#f8fafc", 0.82, 0.725, 0));
    g.add(box(0.28, 0.14, 0.28, "#facc15", -0.82, 1.52, 0));
    g.add(box(0.28, 0.14, 0.28, "#facc15", 0.82, 1.52, 0));
    g.add(box(GRID_SIZE, 0.16, 0.16, "#f8fafc", 0, 1.25, 0));
    g.add(box(GRID_SIZE, 0.14, 0.14, "#38bdf8", 0, 0.65, 0));
    for (const px of [-0.42, 0, 0.42]) {
      g.add(box(0.1, 1.25, 0.1, "#e2e8f0", px, 0.625, 0));
    }
    return g;
  }

  if (shape === "pillar") {
    // Classical Marble Park Column with golden trim rings!
    g.add(box(1.56, 0.26, 1.56, "#e2e8f0", 0, 0.13, 0));
    g.add(box(1.36, 0.14, 1.36, "#facc15", 0, 0.33, 0));
    g.add(cyl(0.52, 0.56, 1.3, 10, "#f8fafc", 0, 1.0, 0));
    g.add(box(1.36, 0.14, 1.36, "#facc15", 0, 1.67, 0));
    g.add(box(1.56, 0.26, 1.56, "#e2e8f0", 0, 1.87, 0));
    return g;
  }

  if (shape === "arch") {
    // Bold Colorful Rainbow Walk-Through Archway!
    const bands = ["#ef4444", "#f97316", "#facc15", "#22c55e", "#38bdf8", "#a855f7"];
    g.add(box(0.42, 1.45, 0.72, "#ef4444", -0.79, 0.725, 0));
    g.add(box(0.42, 1.45, 0.72, "#a855f7", 0.79, 0.725, 0));
    bands.forEach((bcol, idx) => {
      const ang = (idx / (bands.length - 1)) * Math.PI;
      const ax = -Math.cos(ang) * 0.72;
      const ay = 1.45 + Math.sin(ang) * 0.55;
      g.add(box(0.46, 0.38, 0.76, bcol, ax, ay, 0, { emissive: bcol, emissiveIntensity: 0.22 }));
    });
    return g;
  }

  if (shape === "glass" || shape === "neon_glass") {
    const isNeon = shape === "neon_glass";
    const tex = makeGlassTexture(
      `glass_${shape}`,
      isNeon ? "rgba(34, 211, 238, 0.42)" : "rgba(186, 230, 253, 0.36)",
      isNeon ? "#ec4899" : "#ffffff"
    );
    const mat = new THREE.MeshLambertMaterial({
      map: tex,
      transparent: true,
      opacity: isNeon ? 0.82 : 0.72,
      emissive: isNeon ? new THREE.Color("#22d3ee") : new THREE.Color("#38bdf8"),
      emissiveIntensity: isNeon ? 0.65 : 0.15,
    });
    const cube = new THREE.Mesh(new THREE.BoxGeometry(GRID_SIZE, GRID_SIZE, GRID_SIZE), mat);
    cube.position.set(0, GRID_SIZE / 2, 0);
    g.add(cube);
    return g;
  }

  return buildItemMesh(item);
}

// ============================================================================
// MAIN CACHED & MERGED MODEL FACTORY
// ============================================================================
export function createCatalogMesh(itemId) {
  const item = CATALOG_BY_ID.get(itemId);
  if (!item) return box(GRID_SIZE, GRID_SIZE, GRID_SIZE, "#94a3b8", 0, GRID_SIZE / 2, 0);
  if (item.isKart) return buildKartMesh(item.kartStyle);

  // Solid rainbow brick animates its material hue, so skip template sharing for solid rainbow brick
  if (item.rainbow && !item.brickShape) return buildItemMesh(item);

  if (templateCache.has(itemId)) {
    return templateCache.get(itemId).clone(true);
  }

  let raw;
  if (item.category === "tracks") raw = buildTrackMesh(item);
  else if (item.isTunnel) raw = buildTunnelMesh();
  else if (item.category === "statues") raw = buildStatueMesh(item.id);
  else if (item.category === "huts") raw = buildHutMesh(item.id);
  else if (item.brickShape) raw = buildBrickShapeMesh(item);
  else raw = buildItemMesh(item);

  const optimized = optimizeGroupToTemplate(raw);
  templateCache.set(itemId, optimized);
  return optimized.clone(true);
}
