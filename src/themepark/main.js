// Theme Park Dream Park — 3D Minecraft-Style Coaster & Theme Park Builder

import * as THREE from "../../vendor/three.module.min.js";
import { SoundEngine } from "../engine/audio.js";
import { ToastOverlay } from "../engine/toast.js";
import {
  CATALOG,
  CATALOG_BY_ID,
  CATEGORIES,
  DEFAULT_HOTBAR,
  GRID_SIZE,
  getNextTrackCell,
  getTrackSpec,
  rotateLocalPoint,
} from "./catalog.js";
import { buildKartMesh, createCatalogMesh, makeGrassTexture } from "./models.js";

const DIR_NAMES = ["South (+Z)", "East (+X)", "North (-Z)", "West (-X)"];
const SKY_PRESETS = [
  {
    id: "day",
    label: "☀️ Day",
    sky: 0x67c6ff,
    fog: 0x87d8ff,
    hemiTop: 0xe0f2fe,
    hemiBot: 0x22c55e,
    hemiInt: 0.95,
    sunColor: 0xfff8e1,
    sunInt: 1.25,
    sunPos: [38, 62, 32],
    starsOpacity: 0,
  },
  {
    id: "sunset",
    label: "🌅 Sunset",
    sky: 0xfb7185,
    fog: 0xfda4af,
    hemiTop: 0xfde047,
    hemiBot: 0x4c1d95,
    hemiInt: 0.85,
    sunColor: 0xfb923c,
    sunInt: 1.1,
    sunPos: [-52, 22, 34],
    starsOpacity: 0.35,
  },
  {
    id: "night",
    label: "🌙 Neon Night",
    sky: 0x090d24,
    fog: 0x11173a,
    hemiTop: 0x6366f1,
    hemiBot: 0x0f172a,
    hemiInt: 0.52,
    sunColor: 0x93c5fd,
    sunInt: 0.45,
    sunPos: [-28, 48, -32],
    starsOpacity: 0.95,
  },
];

function cellKey(gx, gy, gz, layer = "main") {
  return `${gx},${gy},${gz}:${layer}`;
}

function gridToWorld(gx, gy, gz) {
  return new THREE.Vector3(gx * GRID_SIZE, gy * GRID_SIZE, gz * GRID_SIZE);
}

class ThemeParkGame {
  constructor() {
    this.gameName = "Theme Park Dream Park";
    this.webglCanvas = document.getElementById("tp-webgl-canvas");
    this.canvas = document.getElementById("game-canvas");
    this.overlayCtx = this.canvas.getContext("2d");
    this.stageWrap = document.getElementById("stage-wrap");

    this.state = "PLAYING";
    this.cameraX = 0;
    this.currentLevel = { id: "themepark_dream", name: "Theme Park Dream Park" };
    this.activePilot = { id: "builder", name: "Park Builder" };
    this.sound = new SoundEngine();
    this.keys = new Set();
    this.input = {
      clearAll: () => {
        this.keys.clear();
      },
    };

    // Builder & world state
    this.hotbar = [...DEFAULT_HOTBAR];
    this.activeSlot = 0;
    this.activeCategory = "tracks";
    this.placeRot = 0;
    this.catalogOpen = false;
    this.skyIndex = 0;
    this.blocks = new Map(); // key -> { key, gx, gy, gz, layer, type, rot, mesh }
    this.karts = []; // { id, type, kartStyle, blockKey, t, speed, mesh, dir }
    this.animNodes = [];
    this.particles = [];
    this.placedLightsCount = 0;
    this.lightRecords = [];
    this.aimDirty = true;
    this.fpsFrames = 0;
    this.fpsTimer = 0;
    this.currentFps = 60;
    this.overlayWasActive = false;

    // Camera / player flight pose
    this.camPos = new THREE.Vector3(-12, 9.5, 16);
    this.camYaw = -0.52;
    this.camPitch = -0.28;
    this.aimCell = { gx: 0, gy: 0, gz: 0, valid: false, breakKey: null };
    this.trackSnap = null; // { gx, gy, gz, rot } after placing a track piece!
    this.useMouseAim = false;
    this.mouseNdc = new THREE.Vector2(0, 0);
    this.isDragging = false;
    this.dragMoved = false;
    this.lastDragX = 0;
    this.lastDragY = 0;

    // Coaster riding state
    this.ridingKartIndex = -1;
    this.rideThirdPerson = false;
    this.rideCamQuat = new THREE.Quaternion();
    this.saveDebounce = null;
    this.timeSec = 0;
    this.lastFrameMs = performance.now();

    // DOM references
    this.pilotPillEl = document.getElementById("active-pilot-pill");
    this.crosshairEl = document.getElementById("tp-crosshair");
    this.statsPillEl = document.getElementById("tp-stats-pill");
    this.selectedBannerEl = document.getElementById("tp-selected-banner");
    this.hotbarEl = document.getElementById("tp-hotbar");
    this.catalogModalEl = document.getElementById("tp-catalog-modal");
    this.catalogTabsEl = document.getElementById("tp-catalog-tabs");
    this.catalogGridEl = document.getElementById("tp-catalog-grid");
    this.rideBtnEl = document.getElementById("tp-ride-btn");
    this.rideHudEl = document.getElementById("tp-ride-hud");
    this.rideKartNameEl = document.getElementById("tp-ride-kart-name");
    this.rideSpeedEl = document.getElementById("tp-ride-speed");
    this.skyBtnEl = document.getElementById("tp-sky-btn");

    this._initThree();
    this._initGhostCursor();
    this._renderHotbar();
    this._renderCatalog();
    this._bindEvents();

    this.comments = new ToastOverlay();
    this.studio = null;
    this._loadSavedOrStarterPark();

    this._loop(performance.now());
  }

  _initThree() {
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.webglCanvas,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });
    // Cap pixel ratio at 1.25 (saves ~2.5x GPU pixels on Retina displays while staying crisp!)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.BasicShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(64, 16 / 9, 0.15, 220);
    this.raycaster = new THREE.Raycaster();
    this.hitProxyGeo = new THREE.BoxGeometry(GRID_SIZE, GRID_SIZE, GRID_SIZE);
    this.hitProxyMat = new THREE.MeshBasicMaterial({ visible: false });
    this.particleGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
    this.particleMats = new Map();

    // Lighting
    this.hemiLight = new THREE.HemisphereLight(0xe0f2fe, 0x22c55e, 1.0);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff8e1, 1.2);
    this.sunLight.position.set(38, 62, 32);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(1024, 1024);
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 150;
    const d = 50;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.scene.add(this.sunLight);

    // Voxel Minecraft Grass Ground Plane (80x80 grid cells = 160x160 meters!)
    const grassTex = makeGrassTexture();
    grassTex.wrapS = THREE.RepeatWrapping;
    grassTex.wrapT = THREE.RepeatWrapping;
    grassTex.repeat.set(80, 80);
    const groundGeo = new THREE.PlaneGeometry(80 * GRID_SIZE, 80 * GRID_SIZE);
    const groundMat = new THREE.MeshLambertMaterial({ map: grassTex });
    this.groundMesh = new THREE.Mesh(groundGeo, groundMat);
    this.groundMesh.rotation.x = -Math.PI / 2;
    this.groundMesh.position.set(0, 0, 0);
    this.groundMesh.receiveShadow = true;
    this.groundMesh.userData.isGround = true;
    this.scene.add(this.groundMesh);

    // Fluffy Voxel Sky Clouds
    this.cloudGroup = new THREE.Group();
    const cloudMat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 14; i++) {
      const cg = new THREE.Group();
      const w = 6 + (i % 4) * 3;
      const d2 = 4 + (i % 3) * 2.5;
      cg.add(new THREE.Mesh(new THREE.BoxGeometry(w, 1.8, d2), cloudMat));
      const top = new THREE.Mesh(new THREE.BoxGeometry(w * 0.6, 1.4, d2 * 0.65), cloudMat);
      top.position.y = 1.3;
      cg.add(top);
      const ang = (i / 14) * Math.PI * 2;
      const rad = 28 + (i % 5) * 16;
      cg.position.set(Math.cos(ang) * rad, 34 + (i % 4) * 4.5, Math.sin(ang) * rad);
      this.cloudGroup.add(cg);
    }
    this.scene.add(this.cloudGroup);

    // Night Sky Stars
    const starPositions = [];
    for (let i = 0; i < 240; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 135;
      starPositions.push(r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi) + 8, r * Math.sin(phi) * Math.sin(theta));
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPositions, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.85, transparent: true, opacity: 0 });
    this.stars = new THREE.Points(starGeo, this.starMat);
    this.scene.add(this.stars);

    // Containers for placed blocks, lightweight raycast hitbox proxies, karts & particles
    this.worldGroup = new THREE.Group();
    this.hitProxyGroup = new THREE.Group();
    this.kartGroup = new THREE.Group();
    this.particleGroup = new THREE.Group();
    this.scene.add(this.worldGroup, this.hitProxyGroup, this.kartGroup, this.particleGroup);

    this._applySkyPreset(0);
    this._handleResize();
  }

  _markShadowsDirty() {
    if (this.renderer && this.renderer.shadowMap) {
      this.renderer.shadowMap.needsUpdate = true;
    }
  }

  _syncNightLights() {
    const allowLights = this.skyIndex !== 0; // Only activate PointLights in Sunset / Neon Night!
    let active = 0;
    for (const lr of this.lightRecords) {
      if (allowLights && active < 6) {
        lr.light.visible = true;
        active++;
      } else {
        lr.light.visible = false;
      }
    }
  }

  _initGhostCursor() {
    this.ghostGroup = new THREE.Group();
    const wireGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(GRID_SIZE * 1.01, GRID_SIZE * 1.01, GRID_SIZE * 1.01));
    this.ghostWire = new THREE.LineSegments(
      wireGeo,
      new THREE.LineBasicMaterial({ color: 0xfacc15, linewidth: 2 })
    );
    this.ghostWire.position.y = GRID_SIZE / 2;
    this.ghostGroup.add(this.ghostWire);

    this.ghostPreviewContainer = new THREE.Group();
    this.ghostGroup.add(this.ghostPreviewContainer);
    this.scene.add(this.ghostGroup);
    this._rebuildGhostPreview();
  }

  _rebuildGhostPreview() {
    while (this.ghostPreviewContainer.children.length > 0) {
      this.ghostPreviewContainer.remove(this.ghostPreviewContainer.children[0]);
    }
    const itemId = this.getSelectedItemId();
    const preview = createCatalogMesh(itemId);
    preview.traverse((obj) => {
      if (obj.isLight) obj.visible = false;
      if (obj.isMesh && obj.material) {
        const cloneMat = (m) => {
          const nm = m.clone();
          nm.transparent = true;
          nm.opacity = 0.52;
          nm.depthWrite = false;
          return nm;
        };
        obj.material = Array.isArray(obj.material) ? obj.material.map(cloneMat) : cloneMat(obj.material);
        obj.castShadow = false;
        obj.receiveShadow = false;
      }
    });
    this.ghostPreviewContainer.add(preview);
    this._updateSelectedBanner();
  }

  _applySkyPreset(idx) {
    this.skyIndex = ((idx % SKY_PRESETS.length) + SKY_PRESETS.length) % SKY_PRESETS.length;
    const p = SKY_PRESETS[this.skyIndex];
    this.scene.background = new THREE.Color(p.sky);
    this.scene.fog = new THREE.FogExp2(p.fog, 0.0068);
    this.hemiLight.color.setHex(p.hemiTop);
    this.hemiLight.groundColor.setHex(p.hemiBot);
    this.hemiLight.intensity = p.hemiInt;
    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = p.sunInt;
    this.sunLight.position.set(...p.sunPos);
    this.starMat.opacity = p.starsOpacity;
    if (this.skyBtnEl) this.skyBtnEl.innerHTML = `${p.label} <kbd>T</kbd>`;
    this._syncNightLights();
    this._markShadowsDirty();
  }

  _handleResize() {
    const rect = this.stageWrap.getBoundingClientRect();
    const w = Math.max(320, Math.floor(rect.width));
    const h = Math.max(240, Math.floor(rect.height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.canvas.width = w;
    this.canvas.height = h;
  }

  // =========================================================================
  // =========================================================================

  // =========================================================================
  // HOTBAR & 'Y' BUILD CATALOG UI
  // =========================================================================
  getSelectedItemId() {
    return this.hotbar[this.activeSlot] || "track_straight";
  }

  _selectHotbarSlot(slotIdx) {
    this.activeSlot = Math.max(0, Math.min(8, slotIdx));
    this.aimDirty = true;
    this._renderHotbar();
    this._rebuildGhostPreview();
    this.sound.playUiMove();
  }

  _equipItemToActiveSlot(itemId) {
    const existing = this.hotbar.indexOf(itemId);
    if (existing !== -1) {
      this.activeSlot = existing;
    } else {
      this.hotbar[this.activeSlot] = itemId;
    }
    this._renderHotbar();
    this._rebuildGhostPreview();
    this.sound.playUiConfirm();
  }

  _updateSelectedBanner() {
    const item = CATALOG_BY_ID.get(this.getSelectedItemId());
    if (!item || !this.selectedBannerEl) return;
    const snapText =
      this.trackSnap && item.category === "tracks" ? " · 🧲 SNAPPED TO TRACK!" : "";
    this.selectedBannerEl.textContent = `Selected: ${item.icon} ${item.name} (${DIR_NAMES[this.placeRot]})${snapText} · Space/Click Place · K Break · R Rotate`;
  }

  _renderHotbar() {
    if (!this.hotbarEl) return;
    this.hotbarEl.innerHTML = "";
    this.hotbar.forEach((itemId, idx) => {
      const item = CATALOG_BY_ID.get(itemId);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tp-slot ${idx === this.activeSlot ? "active" : ""}`;
      btn.title = item ? `${item.name} (Key ${idx + 1})` : `Slot ${idx + 1}`;
      btn.innerHTML = `
        <span class="tp-slot-num">${idx + 1}</span>
        <span class="tp-slot-icon">${item ? item.icon : "🧱"}</span>
        <span class="tp-slot-name">${item ? item.name.replace("Super Speed ", "⚡") : ""}</span>
      `;
      btn.addEventListener("click", () => this._selectHotbarSlot(idx));
      this.hotbarEl.appendChild(btn);
    });
  }

  _renderCatalog() {
    if (!this.catalogTabsEl || !this.catalogGridEl) return;
    this.catalogTabsEl.innerHTML = "";
    CATEGORIES.forEach((cat) => {
      const count = CATALOG.filter((i) => i.category === cat.id).length;
      const tab = document.createElement("button");
      tab.type = "button";
      tab.className = `tp-cat-tab ${cat.id === this.activeCategory ? "active" : ""}`;
      tab.textContent = `${cat.label} (${count})`;
      tab.addEventListener("click", () => {
        this.activeCategory = cat.id;
        this._renderCatalog();
        this.sound.playUiMove();
      });
      this.catalogTabsEl.appendChild(tab);
    });

    this.catalogGridEl.innerHTML = "";
    const curId = this.getSelectedItemId();
    CATALOG.filter((i) => i.category === this.activeCategory).forEach((item) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `tp-cat-item ${item.id === curId ? "selected" : ""}`;
      const swatchBg = item.rainbow
        ? "linear-gradient(135deg,#ef4444,#facc15,#22c55e,#38bdf8,#a855f7)"
        : item.color || "#334155";
      card.innerHTML = `
        <div class="tp-cat-swatch" style="background:${swatchBg}">${item.icon}</div>
        <div class="tp-cat-name">${item.name}</div>
        ${item.superSpeed ? '<span class="tp-cat-badge">⚡ SUPER SPEED</span>' : ""}
        ${item.isKart ? '<span class="tp-cat-badge">🎢 RIDEABLE</span>' : ""}
      `;
      card.addEventListener("click", () => {
        this._equipItemToActiveSlot(item.id);
        this.closeCatalog();
        this.comments.showToast(`Equipped ${item.icon} ${item.name}!`, 1800);
      });
      this.catalogGridEl.appendChild(card);
    });
  }

  openCatalog() {
    this.catalogOpen = true;
    this.keys.clear();
    this._renderCatalog();
    this.catalogModalEl.classList.remove("hidden");
    this.sound.playUiConfirm();
  }

  closeCatalog() {
    this.catalogOpen = false;
    this.catalogModalEl.classList.add("hidden");
    this.keys.clear();
    this.sound.playUiMove();
  }

  // =========================================================================
  // 3D BLOCK, TRACK & KART WORLD MANAGEMENT
  // =========================================================================
  placeBlock(gx, gy, gz, type, rot = 0, { silent = false, skipSave = false } = {}) {
    const item = CATALOG_BY_ID.get(type);
    if (!item) return null;
    gx = Math.round(gx);
    gy = Math.max(0, Math.min(24, Math.round(gy)));
    gz = Math.round(gz);
    rot = ((rot % 4) + 4) % 4;

    // Placing a KART spawns a live moving rollercoaster kart on the nearest/target track!
    if (item.isKart) {
      return this.spawnKartAt(gx, gy, gz, type, { silent, skipSave });
    }

    const layer = item.isTunnel ? "tunnel" : "main";
    const key = cellKey(gx, gy, gz, layer);
    if (this.blocks.has(key)) {
      this.removeBlockByKey(key, { silent: true, skipSave: true });
    }

    const mesh = createCatalogMesh(type);
    if (item.isLight) {
      mesh.traverse((o) => {
        if (o.isPointLight) {
          this.lightRecords.push({ key, light: o });
        }
      });
      this.placedLightsCount++;
      this._syncNightLights();
    }

    const pos = gridToWorld(gx, gy, gz);
    mesh.position.copy(pos);
    mesh.rotation.y = rot * (Math.PI / 2);
    mesh.traverse((obj) => {
      obj.userData.blockKey = key;
      obj.userData.itemId = type;
      obj.userData.itemName = item.name;
      if (obj.userData.animType) {
        this.animNodes.push({ obj, baseY: obj.position.y, phase: obj.userData.phase || (gx * 0.7 + gz * 1.1) });
      }
    });
    this.worldGroup.add(mesh);

    // Lightweight 12-triangle invisible hitbox proxy for blazing-fast O(blocks) raycasting!
    const proxy = new THREE.Mesh(this.hitProxyGeo, this.hitProxyMat);
    proxy.position.set(pos.x, pos.y + GRID_SIZE / 2, pos.z);
    proxy.userData.blockKey = key;
    this.hitProxyGroup.add(proxy);

    const record = { key, gx, gy, gz, layer, type, rot, mesh, proxy };
    this.blocks.set(key, record);
    this.aimDirty = true;
    this._markShadowsDirty();

    if (!silent) {
      if (item.category === "tracks") {
        this.sound.playTone({ freq: 420, endFreq: 680, duration: 0.08, type: "triangle", gain: 0.1 });
      } else {
        this.sound.playTone({ freq: 290, endFreq: 460, duration: 0.07, type: "sine", gain: 0.1 });
      }
      this._spawnBlockParticles(pos.clone().add(new THREE.Vector3(0, 1, 0)), item.color || "#facc15", 8);
    }

    this._updateStatsUI();
    if (!skipSave) this._scheduleSavePark();
    return record;
  }

  removeBlockByKey(key, { silent = false, skipSave = false } = {}) {
    const rec = this.blocks.get(key);
    if (!rec) return false;
    const item = CATALOG_BY_ID.get(rec.type);
    if (item && item.isLight) {
      this.placedLightsCount = Math.max(0, this.placedLightsCount - 1);
      this.lightRecords = this.lightRecords.filter((lr) => lr.key !== key);
      this._syncNightLights();
    }
    this.worldGroup.remove(rec.mesh);
    if (rec.proxy) this.hitProxyGroup.remove(rec.proxy);
    this.blocks.delete(key);
    this.animNodes = this.animNodes.filter((n) => n.obj.userData.blockKey !== key);
    this.aimDirty = true;
    this._markShadowsDirty();

    // Remove any karts tied to a deleted track
    for (let i = this.karts.length - 1; i >= 0; i--) {
      if (this.karts[i].blockKey === key) {
        this.removeKart(i, { skipSave: true });
      }
    }

    if (!silent) {
      this.sound.playTone({ freq: 220, endFreq: 95, duration: 0.1, type: "square", gain: 0.09 });
      const pos = gridToWorld(rec.gx, rec.gy, rec.gz).add(new THREE.Vector3(0, 1, 0));
      this._spawnBlockParticles(pos, (item && item.color) || "#94a3b8", 12);
    }

    this._updateStatsUI();
    if (!skipSave) this._scheduleSavePark();
    return true;
  }

  spawnKartAt(gx, gy, gz, type, { silent = false, skipSave = false } = {}) {
    const item = CATALOG_BY_ID.get(type);
    if (!item || !item.isKart) return null;

    // Find track at (gx, gy, gz), or below it, or nearest track in park!
    let trackRec =
      this._getTrackAt(gx, gy, gz) ||
      this._getTrackAt(gx, gy - 1, gz) ||
      this._findNearestTrack(gx, gy, gz, 5);

    if (!trackRec) {
      if (!silent) {
        this.comments.showToast("🎢 Place a Track Piece first, then snap your Kart right onto the track!", 2800);
        this.sound.playEnemyHit();
      }
      return null;
    }

    const mesh = buildKartMesh(item.kartStyle);
    const kartId = `kart-${Date.now()}-${Math.floor(Math.random() * 999)}`;
    mesh.traverse((o) => {
      o.userData.kartId = kartId;
      o.userData.itemId = type;
      o.userData.itemName = item.name;
    });
    this.kartGroup.add(mesh);

    const kart = {
      id: kartId,
      type,
      kartStyle: item.kartStyle,
      name: item.name,
      icon: item.icon,
      blockKey: trackRec.key,
      startKey: trackRec.key,
      t: 0.05,
      speed: 7.5,
      mesh,
    };
    this.karts.push(kart);
    this._positionKartOnTrack(kart);

    if (!silent) {
      this.sound.playPortalWin();
      this.comments.showToast(`🏎️ ${item.name} launched! Press F to HOP IN & RIDE!`, 2600);
    }
    this._updateStatsUI();
    if (!skipSave) this._scheduleSavePark();
    return kart;
  }

  removeKart(index, { skipSave = false } = {}) {
    if (index < 0 || index >= this.karts.length) return;
    if (this.ridingKartIndex === index) {
      this.stopRiding();
    } else if (this.ridingKartIndex > index) {
      this.ridingKartIndex--;
    }
    const k = this.karts[index];
    this.kartGroup.remove(k.mesh);
    this.karts.splice(index, 1);
    this._updateStatsUI();
    if (!skipSave) this._scheduleSavePark();
  }

  _getTrackAt(gx, gy, gz) {
    const rec = this.blocks.get(cellKey(gx, gy, gz, "main"));
    if (!rec) return null;
    const item = CATALOG_BY_ID.get(rec.type);
    return item && item.category === "tracks" ? rec : null;
  }

  _findNearestTrack(gx, gy, gz, maxDist = 6) {
    let best = null;
    let bestD = maxDist * maxDist;
    for (const rec of this.blocks.values()) {
      const item = CATALOG_BY_ID.get(rec.type);
      if (!item || item.category !== "tracks") continue;
      const d2 = (rec.gx - gx) ** 2 + (rec.gy - gy) ** 2 + (rec.gz - gz) ** 2;
      if (d2 <= bestD) {
        bestD = d2;
        best = rec;
      }
    }
    return best;
  }

  _spawnBlockParticles(pos, colorHex, count = 8) {
    let mat = this.particleMats.get(colorHex);
    if (!mat) {
      mat = new THREE.MeshBasicMaterial({ color: colorHex });
      this.particleMats.set(colorHex, mat);
    }
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.particleGeo, mat);
      m.position.copy(pos);
      this.particleGroup.add(m);
      this.particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 6.5,
        vy: 2.2 + Math.random() * 4.2,
        vz: (Math.random() - 0.5) * 6.5,
        life: 0.42 + Math.random() * 0.2,
      });
    }
  }

  _updateStatsUI() {
    if (this.statsPillEl) {
      this.statsPillEl.textContent = `🧱 ${this.blocks.size} Pieces · 🏎️ ${this.karts.length} Kart${this.karts.length === 1 ? "" : "s"} · ⚡ ${this.currentFps} FPS`;
    }
  }

  // =========================================================================
  // ROLLERCOASTER SPLINE PHYSICS & 1ST/3RD-PERSON RIDING!
  // =========================================================================
  _sampleWorldTrack(rec, t) {
    const item = CATALOG_BY_ID.get(rec.type);
    const spec = getTrackSpec(item.trackKind);
    const clampedT = Math.max(0, Math.min(1, t));
    const s = spec.sample(clampedT);
    const eps = 0.015;
    const sNext = spec.sample(Math.min(1, clampedT + eps));
    const sPrev = spec.sample(Math.max(0, clampedT - eps));

    const pRot = rotateLocalPoint(s.x, s.y, s.z, rec.rot);
    const nRot = rotateLocalPoint(sNext.x - sPrev.x, sNext.y - sPrev.y, sNext.z - sPrev.z, rec.rot);
    const uRot = rotateLocalPoint(s.ux, s.uy, s.uz, rec.rot);

    const origin = gridToWorld(rec.gx, rec.gy, rec.gz);
    const pos = new THREE.Vector3(origin.x + pRot.x, origin.y + pRot.y, origin.z + pRot.z);
    const forward = new THREE.Vector3(nRot.x, nRot.y, nRot.z).normalize();
    const upRaw = new THREE.Vector3(uRot.x, uRot.y, uRot.z).normalize();
    const right = new THREE.Vector3().crossVectors(upRaw, forward).normalize();
    if (right.lengthSq() < 0.001) right.set(1, 0, 0);
    const up = new THREE.Vector3().crossVectors(forward, right).normalize();

    const mat = new THREE.Matrix4().makeBasis(right, up, forward);
    const quat = new THREE.Quaternion().setFromRotationMatrix(mat);
    return { pos, forward, up, quat, spec, item };
  }

  _positionKartOnTrack(kart) {
    const rec = this.blocks.get(kart.blockKey);
    if (!rec) return null;
    const pose = this._sampleWorldTrack(rec, kart.t);
    kart.mesh.position.copy(pose.pos).addScaledVector(pose.up, 0.04);
    kart.mesh.quaternion.copy(pose.quat);
    return pose;
  }

  _updateKarts(dt) {
    for (let i = 0; i < this.karts.length; i++) {
      const kart = this.karts[i];
      const rec = this.blocks.get(kart.blockKey);
      if (!rec) continue;
      const item = CATALOG_BY_ID.get(rec.type);
      const spec = getTrackSpec(item.trackKind);

      // Gravity + Super Speed Booster physics!
      const poseBefore = this._sampleWorldTrack(rec, kart.t);
      const slopeY = poseBefore.forward.y;
      if (item.trackKind === "speed_up") {
        kart.speed = Math.min(20, kart.speed + 24 * dt);
      } else if (item.superSpeed) {
        kart.speed = Math.min(16.5, kart.speed + 14 * dt);
      } else {
        // Gentle gravity effect + motorized chain-lift minimum so karts never stall!
        kart.speed -= slopeY * 9.5 * dt;
        const targetCruise = 8.4;
        kart.speed += (targetCruise - kart.speed) * 0.45 * dt;
        kart.speed = Math.max(5.5, Math.min(18, kart.speed));
      }

      const dtT = (kart.speed * dt) / Math.max(1.2, spec.arcLength || 2.0);
      kart.t += dtT;

      if (kart.t >= 1) {
        const overflowDist = (kart.t - 1) * (spec.arcLength || 2.0);
        const nextInfo = getNextTrackCell(rec.gx, rec.gy, rec.gz, rec.rot, rec.type);
        let nextRec = nextInfo ? this._getTrackAt(nextInfo.gx, nextInfo.gy, nextInfo.gz) : null;
        // Also check 1 cell lower if connecting down_track!
        if (!nextRec && nextInfo && nextInfo.gy > 0) {
          nextRec = this._getTrackAt(nextInfo.gx, nextInfo.gy - 1, nextInfo.gz);
        }
        if (nextRec) {
          kart.blockKey = nextRec.key;
          const nextSpec = getTrackSpec(CATALOG_BY_ID.get(nextRec.type).trackKind);
          kart.t = Math.min(0.95, overflowDist / Math.max(1.2, nextSpec.arcLength || 2.0));
          if (i === this.ridingKartIndex && CATALOG_BY_ID.get(nextRec.type).superSpeed) {
            this.sound.playTone({ freq: 520, endFreq: 1120, duration: 0.16, type: "sawtooth", gain: 0.08 });
          }
        } else {
          // End of an open track: smoothly loop back to start of this coaster!
          kart.blockKey = this.blocks.has(kart.startKey) ? kart.startKey : rec.key;
          kart.t = 0.02;
          kart.speed = 7.5;
        }
      }

      const pose = this._positionKartOnTrack(kart);
      if (i === this.ridingKartIndex && pose) {
        this._updateRideCamera(kart, pose, dt);
      }
    }
  }

  _updateRideCamera(kart, pose, dt) {
    // Smoothly align camera to Kart's 3D seat (goes UPSIDE DOWN through loops & corkscrews!)
    const lookMat = new THREE.Matrix4().lookAt(
      pose.pos,
      pose.pos.clone().add(pose.forward),
      pose.up
    );
    const targetQuat = new THREE.Quaternion().setFromRotationMatrix(lookMat);
    if (this.rideThirdPerson) {
      const behind = pose.pos
        .clone()
        .addScaledVector(pose.forward, -4.8)
        .addScaledVector(pose.up, 2.35);
      this.camera.position.lerp(behind, Math.min(1, dt * 10));
      this.camera.up.lerp(pose.up, Math.min(1, dt * 8));
      this.camera.lookAt(pose.pos.clone().addScaledVector(pose.forward, 2.5));
    } else {
      const seatPos = pose.pos
        .clone()
        .addScaledVector(pose.up, 1.15)
        .addScaledVector(pose.forward, 0.25);
      this.camera.position.copy(seatPos);
      this.rideCamQuat.slerp(targetQuat, Math.min(1, dt * 14));
      this.camera.quaternion.copy(this.rideCamQuat);
    }

    const mph = Math.round(kart.speed * 5.2);
    if (this.rideKartNameEl) this.rideKartNameEl.textContent = `${kart.icon} Riding ${kart.name}`;
    if (this.rideSpeedEl) this.rideSpeedEl.textContent = `${mph} MPH${mph >= 70 ? " ⚡" : ""}`;
  }

  toggleRiding() {
    if (this.ridingKartIndex >= 0) {
      this.stopRiding();
      return;
    }
    if (this.karts.length === 0) {
      // Auto-spawn the selected kart (or Jet Kart) onto any track in the park so 'F' ALWAYS works!
      const anyTrack = Array.from(this.blocks.values()).find((b) => {
        const it = CATALOG_BY_ID.get(b.type);
        return it && it.category === "tracks";
      });
      if (!anyTrack) {
        this.comments.showToast("🎢 Build some Track Pieces first, then press F to ride!", 2800);
        return;
      }
      const sel = CATALOG_BY_ID.get(this.getSelectedItemId());
      const kartType = sel && sel.isKart ? sel.id : "kart_jet";
      this.spawnKartAt(anyTrack.gx, anyTrack.gy, anyTrack.gz, kartType);
    }
    if (this.karts.length === 0) return;
    this.ridingKartIndex = 0;
    this.rideCamQuat.copy(this.camera.quaternion);
    this.ghostGroup.visible = false;
    this.crosshairEl.classList.add("hidden");
    this.rideHudEl.classList.remove("hidden");
    this.rideBtnEl.classList.add("riding");
    this.rideBtnEl.innerHTML = '⏹ Hop Off <kbd>F</kbd>';
    this.sound.playPortalWin();
    this.comments.showToast("🎢 WOOHOO! Hang on tight! Press N for 3rd-Person or F to hop off!", 2800);
  }

  stopRiding() {
    if (this.ridingKartIndex < 0) return;
    const k = this.karts[this.ridingKartIndex];
    if (k) {
      this.camPos.copy(k.mesh.position).add(new THREE.Vector3(0, 4.5, 6));
      this.camPitch = -0.3;
    }
    this.ridingKartIndex = -1;
    this.camera.up.set(0, 1, 0);
    this.ghostGroup.visible = true;
    this.aimDirty = true;
    this.crosshairEl.classList.remove("hidden");
    this.rideHudEl.classList.add("hidden");
    this.rideBtnEl.classList.remove("riding");
    this.rideBtnEl.innerHTML = '🎢 Ride Coaster! <kbd>F</kbd>';
    this.sound.playUiMove();
  }

  // =========================================================================
  // 3D GRID AIMING, PLACING & BREAKING
  // =========================================================================
  hasPlacementSupport(gx, gy, gz, itemId) {
    const item = CATALOG_BY_ID.get(itemId);
    if (!item) return false;
    // Karts & Tunnels snap onto existing tracks
    if (item.isKart) {
      return Boolean(
        this._getTrackAt(gx, gy, gz) ||
        this._getTrackAt(gx, gy - 1, gz) ||
        this._findNearestTrack(gx, gy, gz, 5)
      );
    }
    if (item.isTunnel) {
      return Boolean(this._getTrackAt(gx, gy, gz) || gy === 0);
    }
    // Solid grass ground (gy === 0) is ALWAYS a valid foundation (like Minecraft!)
    if (gy <= 0) return true;

    // Above ground (gy > 0): MUST be touching one of the 6 orthogonal neighbors...
    const dirs = [
      [1, 0, 0], [-1, 0, 0],
      [0, 1, 0], [0, -1, 0],
      [0, 0, 1], [0, 0, -1],
    ];
    for (const [dx, dy, dz] of dirs) {
      if (this.blocks.has(cellKey(gx + dx, gy + dy, gz + dz, "main"))) {
        return true;
      }
    }

    // ...OR connected to the exact exit of an existing track piece (for ramps, loops, corkscrews & spirals!)
    for (const b of this.blocks.values()) {
      const bItem = CATALOG_BY_ID.get(b.type);
      if (!bItem || bItem.category !== "tracks") continue;
      const nxt = getNextTrackCell(b.gx, b.gy, b.gz, b.rot, b.type);
      if (!nxt) continue;
      if (
        (nxt.gx === gx && nxt.gy === gy && nxt.gz === gz) ||
        (nxt.gx === gx && nxt.gy - 1 === gy && nxt.gz === gz)
      ) {
        return true;
      }
    }
    return false;
  }

  _updateAimCursor(force = false) {
    if (this.ridingKartIndex >= 0) return;
    if (!force && !this.aimDirty) return;
    this.aimDirty = false;

    const itemId = this.getSelectedItemId();
    const item = CATALOG_BY_ID.get(itemId);

    // Smart Track Auto-Snap: keep cursor snapped to exit of last placed track until player turns/moves!
    if (this.trackSnap && item && item.category === "tracks" && !this.useMouseAim) {
      if (this.hasPlacementSupport(this.trackSnap.gx, this.trackSnap.gy, this.trackSnap.gz, itemId)) {
        this.placeRot = this.trackSnap.rot;
        this.aimCell = {
          gx: this.trackSnap.gx,
          gy: this.trackSnap.gy,
          gz: this.trackSnap.gz,
          valid: true,
          breakKey: cellKey(this.trackSnap.gx, this.trackSnap.gy, this.trackSnap.gz, "main"),
        };
        this.ghostWire.material.color.setHex(0xfacc15);
        this.ghostGroup.visible = true;
        this.ghostGroup.position.copy(gridToWorld(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz));
        this.ghostGroup.rotation.y = this.placeRot * (Math.PI / 2);
        return;
      }
      this.trackSnap = null;
    }

    const ndc = this.useMouseAim ? this.mouseNdc : new THREE.Vector2(0, 0);
    this.raycaster.setFromCamera(ndc, this.camera);

    // Raycast ONLY against ground plane + lightweight 12-triangle hitbox proxies (100x faster than 25,000+ track triangles!)
    const hits = this.raycaster.intersectObjects([this.groundMesh, ...this.hitProxyGroup.children], false);

    let hit = null;
    for (const h of hits) {
      if (h.distance <= 55) {
        hit = h;
        break;
      }
    }

    if (hit) {
      let breakKey = null;
      let cur = hit.object;
      while (cur && !breakKey) {
        if (cur.userData && cur.userData.blockKey) breakKey = cur.userData.blockKey;
        cur = cur.parent;
      }

      if (hit.object.userData.isGround) {
        const gx = Math.round(hit.point.x / GRID_SIZE);
        const gz = Math.round(hit.point.z / GRID_SIZE);
        this.aimCell = { gx, gy: 0, gz, valid: true, breakKey: null };
      } else if (breakKey && this.blocks.has(breakKey)) {
        const b = this.blocks.get(breakKey);
        const bItem = CATALOG_BY_ID.get(b.type);
        // If holding a Kart or Tunnel and pointing at a Track, snap RIGHT ONTO that track cell!
        if ((item.isKart || item.isTunnel) && bItem && bItem.category === "tracks") {
          this.aimCell = { gx: b.gx, gy: b.gy, gz: b.gz, valid: true, breakKey };
          if (item.isTunnel) this.placeRot = b.rot;
        } else {
          // Place on the clicked face of the block (classic Minecraft grid building!)
          const normal = hit.face ? hit.face.normal.clone().transformDirection(hit.object.matrixWorld) : new THREE.Vector3(0, 1, 0);
          const ax = Math.abs(normal.x);
          const ay = Math.abs(normal.y);
          const az = Math.abs(normal.z);
          let dx = 0, dy = 0, dz = 0;
          if (ay >= ax && ay >= az) dy = normal.y >= 0 ? 1 : -1;
          else if (ax >= ay && ax >= az) dx = normal.x >= 0 ? 1 : -1;
          else dz = normal.z >= 0 ? 1 : -1;
          this.aimCell = {
            gx: b.gx + dx,
            gy: Math.max(0, b.gy + dy),
            gz: b.gz + dz,
            valid: true,
            breakKey,
          };
        }
      }
    } else {
      this.aimCell = { gx: 0, gy: 0, gz: 0, valid: false, breakKey: null };
    }

    const supported =
      this.aimCell.valid &&
      this.hasPlacementSupport(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz, itemId);
    this.aimCell.supported = supported;
    this.ghostWire.material.color.setHex(supported ? 0xfacc15 : 0xef4444);
    this.ghostGroup.visible = this.aimCell.valid;
    if (this.aimCell.valid) {
      this.ghostGroup.position.copy(gridToWorld(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz));
      this.ghostGroup.rotation.y = this.placeRot * (Math.PI / 2);
    }
  }

  actionPlace() {
    if (this.ridingKartIndex >= 0) return;
    const itemId = this.getSelectedItemId();
    if (!this.aimCell.valid || !this.hasPlacementSupport(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz, itemId)) {
      this.sound.playTone({ freq: 170, endFreq: 120, duration: 0.09, type: "square", gain: 0.07 });
      this.comments.showToast("🧱 Aim at the ground or right next to another piece to build!", 2000);
      return;
    }
    const item = CATALOG_BY_ID.get(itemId);
    const placed = this.placeBlock(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz, itemId, this.placeRot);
    if (placed && item && item.category === "tracks") {
      const next = getNextTrackCell(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz, this.placeRot, itemId);
      if (next) {
        this.trackSnap = next;
        this.placeRot = next.rot;
        this.useMouseAim = false;
        this.aimDirty = true;
        this._updateSelectedBanner();
      }
    }
  }

  actionBreak() {
    if (this.ridingKartIndex >= 0) return;
    this.trackSnap = null;
    // Check if aiming directly at a Kart first!
    const ndc = this.useMouseAim ? this.mouseNdc : new THREE.Vector2(0, 0);
    this.raycaster.setFromCamera(ndc, this.camera);
    const kHits = this.raycaster.intersectObjects(this.kartGroup.children, true);
    if (kHits.length > 0 && kHits[0].distance <= 55) {
      let cur = kHits[0].object;
      while (cur && !cur.userData.kartId) cur = cur.parent;
      if (cur && cur.userData.kartId) {
        const idx = this.karts.findIndex((k) => k.id === cur.userData.kartId);
        if (idx >= 0) {
          this.removeKart(idx);
          this.sound.playEnemyHit();
          this.comments.showToast("💥 Removed Kart!", 1400);
          return;
        }
      }
    }

    // Break tunnel layer first if present, else main block
    if (this.aimCell.breakKey && this.blocks.has(this.aimCell.breakKey)) {
      const rec = this.blocks.get(this.aimCell.breakKey);
      const tKey = cellKey(rec.gx, rec.gy, rec.gz, "tunnel");
      if (this.blocks.has(tKey)) {
        this.removeBlockByKey(tKey);
      } else {
        this.removeBlockByKey(this.aimCell.breakKey);
      }
      return;
    }

    // Fallback: break block directly at aimCell
    const mainKey = cellKey(this.aimCell.gx, this.aimCell.gy, this.aimCell.gz, "main");
    if (this.blocks.has(mainKey)) {
      this.removeBlockByKey(mainKey);
    }
  }

  // =========================================================================
  // =========================================================================
  clearPark({ silent = false, skipSave = false } = {}) {
    this.stopRiding();
    for (const rec of this.blocks.values()) {
      this.worldGroup.remove(rec.mesh);
      if (rec.proxy) this.hitProxyGroup.remove(rec.proxy);
    }
    this.blocks.clear();
    this.animNodes = [];
    this.lightRecords = [];
    this.placedLightsCount = 0;
    for (const k of this.karts) {
      this.kartGroup.remove(k.mesh);
    }
    this.karts = [];
    this.trackSnap = null;
    this.aimDirty = true;
    this._markShadowsDirty();
    this._updateStatsUI();
    if (!silent) this.comments.showToast("🧹 Park cleared! Ready to build from scratch!", 2200);
    if (!skipSave) this._scheduleSavePark();
  }

  loadStarterPark({ silent = false, skipSave = false } = {}) {
    this.clearPark({ silent: true, skipSave: true });
    const P = (gx, gy, gz, type, rot = 0) => this.placeBlock(gx, gy, gz, type, rot, { silent: true, skipSave: true });

    // 1. Complete Closed-Circuit Starter Rollercoaster (Loop-the-Loop + Super Speed Corkscrew + Hills + Tunnels!)
    P(-4, 0, -6, "track_straight", 0);
    P(-4, 0, -5, "track_speed_up", 0);
    P(-4, 0, -4, "track_loop", 0);
    P(-4, 0, -2, "track_straight", 0);
    P(-4, 0, -2, "track_tunnel", 0);
    P(-4, 0, -1, "track_up", 0);
    P(-4, 1, 0, "track_up", 0);
    P(-4, 2, 1, "track_turn_left", 0);
    P(-3, 2, 1, "track_straight_super", 1);
    P(-2, 2, 1, "track_down", 1);
    P(-1, 1, 1, "track_down", 1);
    P(0, 0, 1, "track_corkscrew_super", 1);
    P(3, 0, 1, "track_straight_super", 1);
    P(4, 0, 1, "track_turn_left", 1);
    P(4, 0, 0, "track_straight", 2);
    P(4, 0, -1, "track_up_down", 2);
    P(4, 0, -3, "track_speed_up", 2);
    P(4, 0, -4, "track_straight", 2);
    P(4, 0, -5, "track_straight", 2);
    P(4, 0, -6, "track_straight", 2);
    P(4, 0, -7, "track_turn_left", 2);
    P(3, 0, -7, "track_straight", 3);
    P(2, 0, -7, "track_straight", 3);
    P(2, 0, -7, "track_tunnel", 3);
    P(1, 0, -7, "track_straight", 3);
    P(0, 0, -7, "track_straight", 3);
    P(-1, 0, -7, "track_straight", 3);
    P(-2, 0, -7, "track_straight", 3);
    P(-3, 0, -7, "track_straight", 3);
    P(-4, 0, -7, "track_turn_left", 3);

    // Scaffolding supports under elevated coaster hill
    P(-4, 0, 1, "item_scaffolding", 0);
    P(-4, 1, 1, "item_scaffolding", 0);
    P(-3, 0, 1, "item_scaffolding", 0);
    P(-3, 1, 1, "item_scaffolding", 0);
    P(-2, 0, 1, "item_scaffolding", 0);
    P(-2, 1, 1, "item_scaffolding", 0);
    P(-1, 0, 1, "item_scaffolding", 0);

    // 2. Theme Park Welcome Plaza: Ticket Hut, Gift Shop, House Hut & Rainbow/Gold Entry Arch!
    P(-2, 0, 4, "hut_ticket", 0);
    P(2, 0, 4, "hut_gift", 0);
    P(7, 0, 2, "hut_house", 3);

    // Rainbow & Gold Welcome Gate Arch!
    for (let y = 0; y < 3; y++) {
      P(-1, y, 7, y === 2 ? "brick_gold" : "brick_rainbow", 0);
      P(1, y, 7, y === 2 ? "brick_gold" : "brick_rainbow", 0);
    }
    P(0, 2, 7, "brick_rainbow", 0);

    P(-6, 0, 3, "statue_trex", 0);
    P(6, 0, -3, "statue_vader", 3);
    P(0, 0, -3, "statue_xwing", 0);
    P(-1, 0, -1, "statue_falcon", 0);
    P(6, 0, -6, "statue_giraffe", 3);
    P(-7, 0, -4, "statue_ghost", 1);
    P(-3, 0, 5, "statue_screaming", 0);
    P(3, 0, 5, "statue_flowers", 0);
    P(-6, 0, 0, "statue_danger_sign", 1);
    P(2, 0, -3, "statue_butterflies", 0);
    P(0, 0, 4, "item_lights", 0);
    P(-6, 0, 6, "item_lights", 0);
    P(6, 0, 6, "item_lights", 0);
    P(0, 0, -5, "item_lights", 0);

    // 4. Launch 2 Live Rollercoaster Karts (Jet Kart + Dino Kart!)
    this.spawnKartAt(-4, 0, -6, "kart_jet", { silent: true, skipSave: true });
    this.spawnKartAt(4, 0, -1, "kart_dino", { silent: true, skipSave: true });

    // Frame the park nicely
    this.camPos.set(-10.5, 9.5, 22);
    this.camYaw = -0.35;
    this.camPitch = -0.26;

    if (!silent) this.comments.showToast("🎢 Loaded Dream Park Starter Coaster! Press F to ride!", 2800);
    if (!skipSave) this._scheduleSavePark();
  }

  _serializePark() {
    return {
      version: 1,
      skyIndex: this.skyIndex,
      blocks: Array.from(this.blocks.values()).map((b) => ({
        gx: b.gx,
        gy: b.gy,
        gz: b.gz,
        type: b.type,
        rot: b.rot,
      })),
      karts: this.karts.map((k) => {
        const rec = this.blocks.get(k.startKey) || this.blocks.get(k.blockKey);
        return {
          type: k.type,
          gx: rec ? rec.gx : 0,
          gy: rec ? rec.gy : 0,
          gz: rec ? rec.gz : 0,
        };
      }),
    };
  }

  _applySerializedPark(data) {
    if (!data || !Array.isArray(data.blocks)) return false;
    this.clearPark({ silent: true, skipSave: true });
    if (typeof data.skyIndex === "number") this._applySkyPreset(data.skyIndex);
    for (const b of data.blocks) {
      this.placeBlock(b.gx, b.gy, b.gz, b.type, b.rot || 0, { silent: true, skipSave: true });
    }
    if (Array.isArray(data.karts)) {
      for (const k of data.karts) {
        this.spawnKartAt(k.gx, k.gy, k.gz, k.type, { silent: true, skipSave: true });
      }
    }
    return true;
  }

  _scheduleSavePark() {
    const payload = this._serializePark();
    try {
      localStorage.setItem("dream_park_public_autosave", JSON.stringify(payload));
    } catch (_) {}
  }

  _loadSavedOrStarterPark() {
    try {
      const raw = localStorage.getItem("dream_park_public_autosave");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.blocks) && parsed.blocks.length > 0) {
          this._applySerializedPark(parsed);
          return;
        }
      }
    } catch (_) {}
    this.loadStarterPark({ silent: true, skipSave: false });
  }

  // =========================================================================
  // =========================================================================
  isAnyUiBlockingInput() {
    return (
      this.state === "SELECT_PILOT" ||
      this.catalogOpen ||
      (this.comments && this.comments.isActive) ||
      (this.studio && this.studio.isModalOpen)
    );
  }

  renderSceneOnly(octx) {
    this.renderer.render(this.scene, this.camera);
    octx.drawImage(this.webglCanvas, 0, 0, octx.canvas.width, octx.canvas.height);
  }

  getSnapshotMetadata() {
    return {
      game: "Theme Park Dream Park",
      pilot: this.activePilot.name,
      camera: {
        x: Number(this.camPos.x.toFixed(1)),
        y: Number(this.camPos.y.toFixed(1)),
        z: Number(this.camPos.z.toFixed(1)),
        yaw: Number(this.camYaw.toFixed(2)),
      },
      selectedItem: this.getSelectedItemId(),
      blockCount: this.blocks.size,
      kartCount: this.karts.length,
      riding: this.ridingKartIndex >= 0,
      sky: SKY_PRESETS[this.skyIndex].id,
    };
  }

  getInspectableTargets() {
    const targets = [];
    const w = this.canvas.width;
    const h = this.canvas.height;
    const box3 = new THREE.Box3();
    const corner = new THREE.Vector3();

    const addObj = (id, type, label, mesh, gx, gy, gz) => {
      box3.setFromObject(mesh);
      if (box3.isEmpty()) return;
      const center = box3.getCenter(new THREE.Vector3());
      const dist = center.distanceTo(this.camera.position);
      if (dist > 60) return;

      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      let anyInFront = false;
      const xs = [box3.min.x, box3.max.x];
      const ys = [box3.min.y, box3.max.y];
      const zs = [box3.min.z, box3.max.z];
      for (const x of xs) {
        for (const y of ys) {
          for (const z of zs) {
            corner.set(x, y, z).project(this.camera);
            if (corner.z < 1) anyInFront = true;
            const sx = (corner.x * 0.5 + 0.5) * w;
            const sy = (-corner.y * 0.5 + 0.5) * h;
            if (sx < minX) minX = sx;
            if (sx > maxX) maxX = sx;
            if (sy < minY) minY = sy;
            if (sy > maxY) maxY = sy;
          }
        }
      }
      if (!anyInFront) return;
      if (maxX < 0 || minX > w || maxY < 0 || minY > h) return;
      const sx = Math.max(0, minX);
      const sy = Math.max(0, minY);
      const bw = Math.min(w, maxX) - sx;
      const bh = Math.min(h, maxY) - sy;
      if (bw < 12 || bh < 12) return;
      targets.push({
        id,
        type,
        label,
        screenX: sx,
        screenY: sy,
        w: bw,
        h: bh,
        worldX: gx,
        worldY: gy,
        worldZ: gz,
      });
    };

    for (const k of this.karts) {
      addObj(k.id, k.type, `${k.icon} ${k.name}`, k.mesh, Math.round(k.mesh.position.x), Math.round(k.mesh.position.y), Math.round(k.mesh.position.z));
    }
    for (const rec of this.blocks.values()) {
      const item = CATALOG_BY_ID.get(rec.type);
      addObj(rec.key, rec.type, `${item ? item.icon + " " + item.name : rec.type} (${rec.gx},${rec.gy},${rec.gz})`, rec.mesh, rec.gx, rec.gy, rec.gz);
    }
    return targets;
  }

  // =========================================================================
  // =========================================================================
  _bindEvents() {
    window.addEventListener("resize", () => this._handleResize());


    // HUD buttons
    document.getElementById("tp-open-catalog-btn").addEventListener("click", () => {
      if (this.catalogOpen) this.closeCatalog();
      else this.openCatalog();
    });
    const bricksBtn = document.getElementById("tp-open-bricks-btn");
    if (bricksBtn) {
      bricksBtn.addEventListener("click", () => {
        this.activeCategory = "bricks";
        this.openCatalog();
      });
    }
    document.getElementById("tp-catalog-close-btn").addEventListener("click", () => this.closeCatalog());
    document.getElementById("tp-reset-starter-btn").addEventListener("click", () => {
      this.loadStarterPark();
      this.closeCatalog();
    });
    document.getElementById("tp-clear-park-btn").addEventListener("click", () => {
      this.clearPark();
      this.closeCatalog();
    });
    this.rideBtnEl.addEventListener("click", () => this.toggleRiding());
    document.getElementById("tp-ride-exit-btn").addEventListener("click", () => this.stopRiding());
    document.getElementById("tp-ride-cam-btn").addEventListener("click", () => {
      this.rideThirdPerson = !this.rideThirdPerson;
      this.sound.playUiMove();
    });
    document.getElementById("tp-ride-next-btn").addEventListener("click", () => {
      if (this.karts.length > 0) {
        this.ridingKartIndex = (this.ridingKartIndex + 1) % this.karts.length;
        this.sound.playUiMove();
      }
    });
    document.getElementById("tp-rotate-btn").addEventListener("click", () => {
      this.placeRot = (this.placeRot + 1) % 4;
      this.trackSnap = null;
      this.aimDirty = true;
      this._updateSelectedBanner();
      this.sound.playUiMove();
    });
    this.skyBtnEl.addEventListener("click", () => {
      this._applySkyPreset(this.skyIndex + 1);
      this._scheduleSavePark();
      this.sound.playUiMove();
    });

    // Keyboard controls
    window.addEventListener("keydown", (e) => {
      const activeEl = document.activeElement;
      const isTyping =
        activeEl && (activeEl.tagName === "TEXTAREA" || activeEl.tagName === "INPUT" || activeEl.isContentEditable);
      if (isTyping) return;
      if ((this.comments && this.comments.isActive) || (this.studio && this.studio.isModalOpen)) return;

      if (this.catalogOpen) {
        if (e.code === "KeyY" || e.code === "Escape") {
          e.preventDefault();
          this.closeCatalog();
        }
        return;
      }

      if (this.state === "SELECT_PILOT") return;

      // Prevent browser scrolling on arrow keys & Space
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }

      if (e.code === "KeyM") {
        const muted = this.sound.toggleMute();
        this.comments.showToast(muted ? "🔇 Sound: Muted" : "🔊 Sound: On", 1500);
        return;
      }
      if (e.code === "KeyY") {
        e.preventDefault();
        this.openCatalog();
        return;
      }
      if (e.code === "KeyF") {
        e.preventDefault();
        this.toggleRiding();
        return;
      }
      if (e.code === "KeyN" && this.ridingKartIndex >= 0) {
        this.rideThirdPerson = !this.rideThirdPerson;
        this.sound.playUiMove();
        return;
      }
      if (e.code === "Escape" && this.ridingKartIndex >= 0) {
        this.stopRiding();
        return;
      }
      if (e.code === "KeyT") {
        this._applySkyPreset(this.skyIndex + 1);
        this._scheduleSavePark();
        this.sound.playUiMove();
        return;
      }
      if (e.code === "KeyR") {
        this.placeRot = (this.placeRot + 1) % 4;
        this.trackSnap = null;
        this.aimDirty = true;
        this._updateSelectedBanner();
        this.sound.playUiMove();
        return;
      }
      if (e.code === "Space" && !e.repeat) {
        this.actionPlace();
        return;
      }
      if ((e.code === "KeyK" || e.code === "Backspace") && !e.repeat) {
        this.actionBreak();
        return;
      }

      // Hotbar keys 1..9
      if (e.code.startsWith("Digit")) {
        const num = Number(e.code.slice(5));
        if (num >= 1 && num <= 9) {
          this._selectHotbarSlot(num - 1);
          return;
        }
      }

      // Keyboard movement switches smoothly back to center crosshair aiming
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.code)) {
        this.useMouseAim = false;
        if (["ArrowLeft", "ArrowRight", "KeyW", "KeyA", "KeyS", "KeyD"].includes(e.code)) {
          this.trackSnap = null;
        }
      }
      this.keys.add(e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.keys.delete(e.code);
    });

    // Mouse aiming, drag-look, left-click place, right-click break!
    this.webglCanvas.addEventListener("mousemove", (e) => {
      if (this.isAnyUiBlockingInput()) return;
      const rect = this.webglCanvas.getBoundingClientRect();
      this.mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      this.mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (this.isDragging) {
        const dx = e.clientX - this.lastDragX;
        const dy = e.clientY - this.lastDragY;
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this.dragMoved = true;
        this.camYaw -= dx * 0.0055;
        this.camPitch = Math.max(-1.28, Math.min(1.15, this.camPitch - dy * 0.0048));
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
        this.trackSnap = null;
        this.aimDirty = true;
      } else {
        this.useMouseAim = true;
        this.aimDirty = true;
      }
    });

    this.webglCanvas.addEventListener("mousedown", (e) => {
      if (this.isAnyUiBlockingInput()) return;
      if (e.button === 0) {
        this.isDragging = true;
        this.dragMoved = false;
        this.lastDragX = e.clientX;
        this.lastDragY = e.clientY;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (!this.isDragging) return;
      const wasQuickClick = !this.dragMoved && e.target === this.webglCanvas;
      this.isDragging = false;
      if (wasQuickClick && !this.isAnyUiBlockingInput()) {
        this.useMouseAim = true;
        this._updateAimCursor(true);
        this.actionPlace();
      }
    });

    this.webglCanvas.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (this.isAnyUiBlockingInput()) return;
      this.useMouseAim = true;
      this._updateAimCursor(true);
      this.actionBreak();
    });

    // Mouse wheel cycles hotbar slots!
    this.webglCanvas.addEventListener("wheel", (e) => {
      if (this.isAnyUiBlockingInput()) return;
      e.preventDefault();
      const dir = e.deltaY > 0 ? 1 : -1;
      this._selectHotbarSlot((this.activeSlot + dir + 9) % 9);
    }, { passive: false });
  }

  // =========================================================================
  // MAIN 60-FPS GAME LOOP
  // =========================================================================
  _updateFlight(dt) {
    if (this.ridingKartIndex >= 0 || this.isAnyUiBlockingInput()) return;

    const turnSpeed = 2.05;
    const moveSpeed = 14.5;
    const flySpeed = 11.5;
    let moved = false;

    if (this.keys.has("ArrowLeft")) { this.camYaw += turnSpeed * dt; moved = true; }
    if (this.keys.has("ArrowRight")) { this.camYaw -= turnSpeed * dt; moved = true; }
    if (this.keys.has("BracketLeft") || this.keys.has("KeyQ")) {
      this.camPitch = Math.max(-1.25, this.camPitch - 1.35 * dt);
      moved = true;
    }
    if (this.keys.has("BracketRight") || this.keys.has("KeyE")) {
      this.camPitch = Math.min(1.1, this.camPitch + 1.35 * dt);
      moved = true;
    }

    const fwd = new THREE.Vector3(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
    const right = new THREE.Vector3(Math.cos(this.camYaw), 0, -Math.sin(this.camYaw));

    if (this.keys.has("KeyW")) { this.camPos.addScaledVector(fwd, moveSpeed * dt); moved = true; }
    if (this.keys.has("KeyS")) { this.camPos.addScaledVector(fwd, -moveSpeed * dt); moved = true; }
    if (this.keys.has("KeyD")) { this.camPos.addScaledVector(right, moveSpeed * dt); moved = true; }
    if (this.keys.has("KeyA")) { this.camPos.addScaledVector(right, -moveSpeed * dt); moved = true; }
    if (this.keys.has("ArrowUp") || this.keys.has("ShiftLeft") || this.keys.has("ShiftRight")) {
      this.camPos.y += flySpeed * dt;
      moved = true;
    }
    if (this.keys.has("ArrowDown")) {
      this.camPos.y -= flySpeed * dt;
      moved = true;
    }

    if (moved) this.aimDirty = true;

    // Keep inside park bounds and above grass!
    this.camPos.x = Math.max(-74, Math.min(74, this.camPos.x));
    this.camPos.z = Math.max(-74, Math.min(74, this.camPos.z));
    this.camPos.y = Math.max(1.8, Math.min(54, this.camPos.y));

    this.camera.position.copy(this.camPos);
    const euler = new THREE.Euler(this.camPitch, this.camYaw, 0, "YXZ");
    this.camera.quaternion.setFromEuler(euler);
  }

  _updateAnimations(dt) {
    // Gentle cloud drift
    this.cloudGroup.rotation.y += dt * 0.008;

    // Animate statues, Rainbow Bricks, Butterflies, Snowflakes, Screaming Crowd & Ghosts!
    for (const node of this.animNodes) {
      const t = this.timeSec;
      const type = node.obj.userData.animType;
      if (type === "bob") {
        node.obj.position.y = node.baseY + Math.sin(t * 2.4 + node.phase) * 0.16;
      } else if (type === "jump") {
        node.obj.position.y = node.baseY + Math.abs(Math.sin(t * 5.2 + node.phase)) * 0.28;
      } else if (type === "flutter") {
        node.obj.position.y = node.baseY + Math.sin(t * 4.5 + node.phase) * 0.24;
        node.obj.rotation.y = t * 1.4 + node.phase;
      } else if (type === "spin") {
        node.obj.rotation.y = t * 1.6 + node.phase;
        node.obj.rotation.z = Math.sin(t * 1.5 + node.phase) * 0.25;
      } else if (type === "pulse") {
        const s = 0.85 + Math.sin(t * 12 + node.phase) * 0.22;
        node.obj.scale.set(s, s, s);
      } else if (type === "rainbow" && node.obj.material && node.obj.material.emissive) {
        const hue = (t * 0.18 + node.phase * 0.1) % 1;
        node.obj.material.emissive.setHSL(hue, 0.9, 0.45);
      }
    }

    // Update voxel burst particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particleGroup.remove(pt.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      pt.vy -= 14 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.scale.setScalar(Math.max(0.05, pt.life * 2));
    }
  }

  _renderCommentOverlay() {
    const active = Boolean(this.comments && this.comments.isActive);
    if (!active) {
      if (this.overlayWasActive) {
        this.overlayCtx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.classList.remove("picking-active", "overlay-active");
        this.overlayWasActive = false;
      }
      return;
    }
    this.overlayWasActive = true;
    this.canvas.classList.add("overlay-active");
    this.canvas.classList.toggle("picking-active", this.comments.mode === "PICK");
    const ctx = this.overlayCtx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.comments.renderOverlay(ctx);
  }

  _loop(nowMs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.fpsFrames++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.6) {
      this.currentFps = Math.min(120, Math.round(this.fpsFrames / this.fpsTimer));
      this.fpsFrames = 0;
      this.fpsTimer = 0;
      this._updateStatsUI();
    }

    if (!this.comments || !this.comments.isActive) {
      if (!this.studio || !this.studio.isModalOpen) {
        this.timeSec += dt;
        this._updateFlight(dt);
        this._updateKarts(dt);
        this._updateAnimations(dt);
        this._updateAimCursor(false);
      }
    }

    this.renderer.render(this.scene, this.camera);
    this._renderCommentOverlay();

    requestAnimationFrame((t) => this._loop(t));
  }
}

window.addEventListener("DOMContentLoaded", () => {
  new ThemeParkGame();
});
