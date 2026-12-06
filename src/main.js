// Jet Laser — Main Game Engine, Pilot Select, Side-Scrolling Jetpack & Laser Gameplay

import { SoundEngine } from "./engine/audio.js";
import { InputManager } from "./engine/input.js";
import { PILOTS, getPilotById, drawPilotSprite } from "./entities/pilots.js";
import {
  drawMoonChomper,
  drawSpikyChomper,
  drawStalkAlien,
  drawTriangleUfo,
  drawTwinJetBooster,
  drawMazeBarrier,
  drawBrickWall,
  drawDiamondWall,
  drawEscapeRocket,
  drawMarsRover,
  drawSkyStar,
  drawTrampoline,
  drawSolarWobbler,
  drawDiamondFang,
  drawPetalUrchin,
  drawTentacleJelly,
  drawSnooloBoss,
  drawWormhole,
  drawIceBucket,
  drawFallingIceCube,
  drawFrozenIceBlock,
  drawCatapult,
  drawMeteorPickup,
  drawPopupSpikes,
  drawMarsBike,
  drawMovingMeteorPlatform,
  drawFlyingRobotGuard,
  drawSquishHallBackdrop,
  drawSquishHallForeground,
  drawPopupFireJet,
  drawTimeFreezeOrb,
  drawTimeFreezeBubble,
  drawBossArenaLockBarrier,
  drawWindSkimmer,
  drawGaleCrystal,
  drawWindTunnel,
  drawCloudPlatform,
  drawStormCloudPit,
  drawMiniTornado,
  drawGustPuffAlien,
  drawAeroSpinnerAlien,
  drawThunderGliderAlien,
  drawTornadexBoss,
  drawSlipperyIceSheen,
  drawPilotIceSlideTrail,
  drawFrostBellowsAlien,
  drawFrostRingProjectile,
  drawQuillDomeAlien,
  drawXWingTripodAlien,
  drawFlaskChompAlien,
  drawCrossDartAlien,
  drawCrashedRocket,
  drawStormTorpedo,
  drawSkyCityBackdrop,
  drawSkyCityGem,
  drawSkyTaxi,
  drawSkyHornMawAlien,
  drawSkyTriPrismAlien,
  drawSkyBeanBlasterAlien,
  drawSkyMicroMiteAlien,
  drawSkytitanBoss,
  drawLavaBucket,
  drawFallingLavaGlob,
  drawSlingshot,
  drawPowerGemPod,
  drawJetpackPowerGem,
  drawIceCreamDunker,
  drawFallingIceCreamScoop,
  drawIceCreamMound,
  drawMagmaWingAlien,
  drawPoisonBanana,
  drawPilotPoisonAura,
  drawBalloonAnchor,
  drawRobotCannon,
  drawRobotCannonball,
  drawEarthMeteorIntro,
  drawSkyFallArrival,
  drawDooshaBackdrop,
  drawDooshaStarOrb,
  drawDooshaCruiser,
  drawDooshadonBoss,
} from "./entities/cartoonArt.js";
import { PLANETS, LEVELS } from "./levels/levels.js";
import { ToastOverlay } from "./engine/toast.js";

class JetLaserGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;

    this.sound = new SoundEngine();
    this.input = new InputManager();
    this.planets = PLANETS;
    this.levels = LEVELS;
    this.selectedPlanetId = "zoola";
    this.currentLevelIndex = 0;
    this.currentLevel = this.levels[this.currentLevelIndex];

    this.selectedPilotIndex = 0; // 0 = Starlight Nova Pilot, 1 = Turbo Ion Commander
    this.activePilot = PILOTS[0];
    this.pilotPillEl = document.getElementById("active-pilot-pill");

    this.state = "SELECT_PILOT"; // "SELECT_PILOT" | "PLAYING" | "LEVEL_COMPLETE" | "GAME_OVER"
    this.cameraX = 0;
    this.score = 0;
    this.timeSec = 0;
    this.levelTimer = 0;

    // Stars backdrop
    this.stars = Array.from({ length: 85 }, (_, i) => ({
      x: (i * 173) % 1200,
      y: (i * 97) % 490,
      size: (i % 3) + 1,
      parallax: 0.12 + (i % 4) * 0.08,
    }));

    this.player = this._createDefaultPlayer();
    this.platforms = [];
    this.windTunnels = [];
    this.trampolines = [];
    this.movingPlatforms = [];
    this.hazards = [];
    this.destructibles = [];
    this.enemies = [];
    this.pickups = [];
    this.lasers = [];
    this.enemyProjectiles = [];
    this.particles = [];

    this.loadLevel(this.currentLevelIndex);
    this.ui = new ToastOverlay();

    this._bindCanvasSelectClick();
    this._applyUrlShortcuts();
  }

  _createDefaultPlayer() {
    return {
      x: 90,
      y: 400,
      w: 32,
      h: 44,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      jetting: false,
      walkPhase: 0,
      hp: 3,
      maxHp: 3,
      fuel: 35,
      maxFuel: 35,
      fireCooldown: 0,
      invulnTimer: 0,
      catapultVx: 0,
      frozenHitsLeft: 0,
      freezeShakeTimer: 0,
      freezeImmuneTimer: 0,
      timeFreezeTimer: 0,
      timeFreezeImmuneTimer: 0,
    };
  }

  _applyUrlShortcuts() {}

  _bindCanvasSelectClick() {
    this.canvas.addEventListener("click", (e) => {
      if (this.state === "PLAYING" && this.player && this.player.frozenHitsLeft > 0) {
        this._hitFrozenIceBlock();
        return;
      }
      if (this.state === "PLANET_INTRO" && (this.planetIntroTimer || 0) > 0.35) {
        this.sound.playUiConfirm();
        this.beginLevelWithRoverArrival(this.currentLevelIndex);
        return;
      }
      if (this.state !== "SELECT_PILOT") return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = ((e.clientX - rect.left) * this.width) / rect.width;
      const sy = ((e.clientY - rect.top) * this.height) / rect.height;

      const planetTabs = this._getPlanetTabRects();
      for (const ptab of planetTabs) {
        if (sx >= ptab.x && sx <= ptab.x + ptab.w && sy >= ptab.y && sy <= ptab.y + ptab.h) {
          this.switchPlanet(ptab.planet.id);
          return;
        }
      }

      const levelTabs = this._getLevelTabRects();
      for (const tab of levelTabs) {
        if (sx >= tab.x && sx <= tab.x + tab.w && sy >= tab.y && sy <= tab.y + tab.h) {
          this.loadLevel(tab.globalIndex);
          this.sound.playUiMove();
          return;
        }
      }

      const cards = this._getPilotCardRects();
      cards.forEach((card, idx) => {
        if (sx >= card.x && sx <= card.x + card.w && sy >= card.y && sy <= card.y + card.h) {
          this.selectedPilotIndex = idx;
          this.activePilot = PILOTS[idx];
          this.startGame();
        }
      });
    });
  }

  getPlanetIdForLevel(lvl) {
    return (
      lvl.planetId ||
      (lvl.planet === "Planet Skyshymy"
        ? "skyshymy"
        : lvl.planet === "Planet Micross"
          ? "micross"
          : lvl.planet === "Planet Shelin"
            ? "shelin"
            : "zoola")
    );
  }

  getPlanetLevelEntries(planetId = this.selectedPlanetId) {
    return this.levels
      .map((lvl, globalIndex) => ({ lvl, globalIndex }))
      .filter((entry) => this.getPlanetIdForLevel(entry.lvl) === planetId);
  }

  switchPlanet(planetId) {
    const entries = this.getPlanetLevelEntries(planetId);
    if (!entries.length) return;
    this.selectedPlanetId = planetId;
    const firstIdx = entries[0].globalIndex;
    if (this.state === "SELECT_PILOT") {
      this.loadLevel(firstIdx);
      this.sound.playUiMove();
    } else {
      this.sound.playUiConfirm();
      if (planetId === "micross") {
        this.beginPlanetIntro(firstIdx, "micross_boss");
      } else if (planetId === "zoola") {
        this.beginPlanetIntro(firstIdx, "earth_meteor");
      } else {
        this.beginLevelWithRoverArrival(firstIdx);
      }
      this.ui.showToast(`🪐 ${this.currentLevel.planet} — ${this.currentLevel.name}`, 2200);
    }
  }

  _getPilotCardRects() {
    return [
      { id: "card-nova", pilot: PILOTS[0], x: 185, y: 176, w: 260, h: 228 },
      { id: "card-ion", pilot: PILOTS[1], x: 515, y: 176, w: 260, h: 228 },
    ];
  }

  _getPlanetTabRects() {
    return [];
  }

  _getLevelTabRects() {
    return [];
  }

  selectPilotByName(name) {
    const pilot = getPilotById(name);
    this.activePilot = pilot;
    this.selectedPilotIndex = PILOTS.indexOf(pilot);
    this._updatePilotPill();
  }

  _updatePilotPill() {
    if (!this.pilotPillEl) return;
    if (this.state === "SELECT_PILOT") {
      this.pilotPillEl.classList.add("hidden");
      return;
    }
    this.pilotPillEl.classList.remove("hidden", "nova", "ion");
    this.pilotPillEl.classList.add(this.activePilot.id.toLowerCase());
    this.pilotPillEl.textContent = this.activePilot.name;
  }

  startGame() {
    this.activePilot = PILOTS[this.selectedPilotIndex];
    this.score = 0;
    this.sound.playUiConfirm();
    const targetLvl = this.levels[this.currentLevelIndex];
    if (targetLvl && this.getPlanetIdForLevel(targetLvl) === "micross") {
      this.beginPlanetIntro(this.currentLevelIndex, "micross_boss");
    } else if (targetLvl && targetLvl.id === "zoola1") {
      this.beginPlanetIntro(this.currentLevelIndex, "earth_meteor");
    } else {
      this.beginLevelWithRoverArrival(this.currentLevelIndex);
    }
    this._updatePilotPill();
  }

  beginPlanetIntro(index, kind = null) {
    this.loadLevel(index);
    const planetId = this.getPlanetIdForLevel(this.currentLevel);
    this.planetIntroKind =
      kind || (planetId === "zoola" ? "earth_meteor" : "micross_boss");
    this.state = "PLANET_INTRO";
    this.planetIntroTimer = 0;
    this.planetIntroDur = 4.2;
    this.planetIntroZapPlayed = false;
    this.planetIntroSeenCount = (this.planetIntroSeenCount || 0) + 1;
  }

  beginLevelWithRoverArrival(index) {
    this.loadLevel(index);
    this.state = "ROVER_ARRIVAL";
    this.roverArrivalTimer = 0;
    if (this.arrivalRover) {
      this.arrivalRover.x = this.arrivalRover.startX;
      if (this.arrivalRover.startY !== undefined) {
        this.arrivalRover.y = this.arrivalRover.startY;
      }
      this.arrivalRover.wheelSpin = 0;
      this.arrivalRover.pilotInside = true;
      this.arrivalRover.isDriving = true;
      this.arrivalRover.hopTriggered = false;
      this.arrivalRover.crashPlayed = false;
    }
    this.sound.playRoverArrive();
  }

  loadLevel(index) {
    this.currentLevelIndex = Math.max(0, Math.min(this.levels.length - 1, index));
    const lvl = this.levels[this.currentLevelIndex];
    this.currentLevel = lvl;
    this.selectedPlanetId = this.getPlanetIdForLevel(lvl);
    this.levelTimer = 0;

    this.player = this._createDefaultPlayer();
    this.player.x = lvl.spawn.x;
    this.player.y = lvl.spawn.y;
    if (this.isJetpackDisabled()) {
      this.player.fuel = 0;
    } else if (this.isExtraJetpackActive()) {
      this.player.maxFuel = 70;
      this.player.fuel = 70;
    }

    this.platforms = lvl.platforms.map((p) => ({
      ...p,
      baseY: p.y,
      collapseState: "IDLE", // "IDLE" | "SHAKING" | "FALLING" | "GONE"
      shakeTimer: 0,
      shakeOffsetX: 0,
      fallVy: 0,
      respawnTimer: 0,
    }));
    this.windTunnels = (lvl.windTunnels || []).map((wt) => ({ ...wt }));
    this.windTunnelUses = 0;
    this.trampolines = (lvl.trampolines || []).map((t) => ({
      ...t,
      boingTimer: 0,
    }));
    this.movingPlatforms = (lvl.movingPlatforms || []).map((m) => ({
      ...m,
      startX: m.x,
      startY: m.y,
      t: 0,
      dx: 0,
      dy: 0,
    }));
    this.hazards = (lvl.hazards || []).map((h) => ({
      ...h,
      origX: h.x,
      vx: h.speed || 0,
      isRumbling: false,
      isErupting: false,
      eruptHeight: 0,
      isWarning: false,
      isExtended: false,
      extendRatio: 0,
    }));
    this.iceBuckets = (lvl.iceBuckets || []).map((b) => ({
      ...b,
      tipAngle: 0,
      isWarning: false,
      hasIceInside: true,
    }));
    this.fallingIce = [];
    this.lavaBucketHits = 0;
    this.gemPods = (lvl.gemPods || []).map((gp) => ({
      ...gp,
      isOpened: false,
      openProgress: 0,
      gemSpawned: false,
    }));
    this.balloonAnchors = (lvl.balloonAnchors || []).map((ba) => ({
      ...ba,
      angle: 0,
      anchorX: ba.pivotX,
      anchorY: ba.pivotY + (ba.ropeLen || 128),
    }));
    this.anchorHits = 0;
    this.bananaZones = (lvl.bananaZones || []).map((bz, idx) => ({
      ...bz,
      spawnTimer: 0.45,
      spawnCount: 2,
      zoneIdx: idx,
    }));
    this.floatingBananas = [];
    this.bananaZones.forEach((bz) => {
      const centerX = bz.x + bz.w / 2;
      [442, 515].forEach((seedY, sIdx) => {
        this.floatingBananas.push({
          id: `${bz.id}-seed-${sIdx + 1}`,
          zoneId: bz.id,
          label: "Floating Poison Banana",
          baseX: centerX + (sIdx === 0 ? 0 : -18),
          x: centerX + (sIdx === 0 ? 0 : -18) - 16,
          y: seedY - 14,
          w: 32,
          h: 28,
          topY: bz.topY || 235,
          riseSpeed: bz.riseSpeed || 108,
          phase: sIdx * 2.1,
          rot: 0,
        });
      });
    });
    this.poisonBananaHits = 0;
    this.player.poisonTimer = 0;
    this.squishHalls = (lvl.squishHalls || []).map((sh) => {
      const segCount = sh.segmentCount || 4;
      const segW = sh.w / segCount;
      const segments = Array.from({ length: segCount }, (_, idx) => ({
        id: `${sh.id}-seg-${idx + 1}`,
        label: `${sh.label} Floor Piston #${idx + 1}`,
        x: sh.x + idx * segW,
        w: segW,
        y: sh.baseY,
        baseY: sh.baseY,
        dy: 0,
        state: "IDLE", // "IDLE" | "WARNING" | "RISING" | "TOP" | "LOWERING"
        timer: 0,
        slamFlashTimer: 0,
      }));
      return {
        ...sh,
        roofH: sh.roofH || 32,
        bottomY: sh.bottomY || 540,
        segments,
      };
    });
    this.squishCount = 0;
    this.destructibles = (lvl.destructibles || []).map((d) => ({ ...d, maxHp: d.hp }));

    this.enemies = (lvl.enemies || []).map((e) => {
      const isBoss = this._isBossType(e.type);
      const isChaser = this._isChaserType(e.type);
      const isShooter = this._isShooterType(e.type);
      let w = 46;
      let h = 44;
      if (e.type === "wind_boss") {
        w = 186;
        h = 172;
      } else if (e.type === "doosha_boss") {
        w = 184;
        h = 166;
      } else if (e.type === "sky_boss") {
        w = 184;
        h = 166;
      } else if (e.type === "snoolo_boss") {
        w = 184;
        h = 166;
      } else if (e.type === "giant_stalk_boss") {
        w = 170;
        h = 178;
      } else if (e.type === "squid_floater") {
        w = 58;
        h = 96;
      } else if (e.type === "flying_robot_guard") {
        w = 60;
        h = 54;
      } else if (e.type === "storm_hawk") {
        w = 62;
        h = 50;
      } else if (e.type === "aero_spinner") {
        w = 52;
        h = 48;
      } else if (e.type === "frost_bellows") {
        w = 54;
        h = 50;
      } else if (e.type === "quill_dome") {
        w = 54;
        h = 48;
      } else if (e.type === "xwing_tripod") {
        w = 58;
        h = 58;
      } else if (e.type === "flask_chomp") {
        w = 50;
        h = 52;
      } else if (e.type === "cross_dart") {
        w = 50;
        h = 50;
      } else if (e.type === "sky_horn_maw") {
        w = 58;
        h = 54;
      } else if (e.type === "sky_tri_prism") {
        w = 50;
        h = 48;
      } else if (e.type === "sky_bean_blaster") {
        w = 54;
        h = 48;
      } else if (e.type === "sky_micro_mite") {
        w = 38;
        h = 30;
      } else if (e.type === "magma_wing") {
        w = 56;
        h = 50;
      } else if (e.type === "robot_cannon") {
        w = 56;
        h = 48;
      } else if (e.type === "gust_puff") {
        w = 48;
        h = 46;
      } else if (e.type === "triangle_ufo") {
        w = 52;
        h = 48;
      } else if (e.type === "kite_biter" || e.type === "chaser_kite") {
        w = 48;
        h = 54;
      } else if (e.type === "sun_wobbler") {
        w = 48;
        h = 48;
      } else if (e.type === "petal_urchin") {
        w = 44;
        h = 44;
      } else if (e.type === "stalk_alien") {
        w = 46;
        h = 48;
      } else if (isChaser) {
        w = 54;
        h = 52;
      } else if (isShooter) {
        w = 34;
        h = 44;
      }
      return {
        ...e,
        origX: e.x,
        origY: e.y,
        groundY: e.y,
        maxHp: e.hp,
        vx:
          e.type === "flying_robot_guard" ||
          e.type === "storm_hawk" ||
          e.type === "frost_bellows" ||
          e.type === "sky_bean_blaster" ||
          e.type === "sky_horn_maw" ||
          e.type === "magma_wing"
            ? e.speed || 80
            : isShooter
              ? 0
              : e.speed,
        vy: 0,
        fireTimer: e.fireInterval || 2.0,
        hurtTimer: 0,
        jumpState: "PATROL",
        jumpTimer: e.jumpInterval || 2.35,
        crouchTimer: 0,
        jumpCount: 0,
        galeDir: -1,
        galeTimer: e.galeInterval || 3.8,
        galeShifts: 0,
        torpedoTimer: e.torpedoInterval || 3.8,
        torpedoesFired: 0,
        timeFreezeShotTimer: e.timeFreezeInterval ? 1.85 : 0,
        aiMode: e.type === "giant_stalk_boss" ? "PURSUE" : "RUSH",
        aiTimer: 2.4,
        dodgeCooldown: 0.6,
        aimAngle: null,
        aiCallout: null,
        aiCalloutTimer: 0,
        aimShotsFired: 0,
        laserDodges: 0,
        minXReached: e.x,
        maxXReached: e.x + (isBoss && e.w ? e.w : w),
        w: isBoss && e.w ? e.w : w,
        h: isBoss && e.h ? e.h : h,
      };
    });
    this.timeFreezeCount = 0;
    this.lightningStrikeCount = 0;

    this.pickups = (lvl.pickups || []).map((c) => ({
      ...c,
      w: c.kind === "fuel" ? 30 : 26,
      h: c.kind === "fuel" ? 32 : 26,
      collected: false,
      respawnTimer: 0,
    }));

    const startGroundY = lvl.platforms[0] ? lvl.platforms[0].y : 460;
    const planetId = this.getPlanetIdForLevel(lvl);
    const isZoolaOneSkyFall = lvl.id === "zoola1";
    const isLevelOneCrash = lvl.number === 1 && !isZoolaOneSkyFall;
    const arrivalVehicle = isZoolaOneSkyFall
      ? "sky_fall"
      : isLevelOneCrash
        ? "crash_rocket"
        : planetId === "doosha"
          ? "doosha_cruiser"
          : planetId === "skyshymy"
            ? "sky_taxi"
            : planetId === "micross"
              ? "wind_skimmer"
              : planetId === "shelin"
                ? "mars_bike"
                : "mars_rover";
    const arrivalW =
      arrivalVehicle === "sky_fall" ||
      arrivalVehicle === "crash_rocket" ||
      arrivalVehicle === "sky_taxi" ||
      arrivalVehicle === "wind_skimmer"
        ? 108
        : arrivalVehicle === "mars_bike"
          ? 98
          : 112;
    const arrivalH =
      arrivalVehicle === "sky_fall" || arrivalVehicle === "crash_rocket"
        ? 76
        : arrivalVehicle === "doosha_cruiser"
          ? 68
          : arrivalVehicle === "sky_taxi" || arrivalVehicle === "wind_skimmer"
            ? 64
            : arrivalVehicle === "mars_bike"
              ? 62
              : 70;
    const parkedY = startGroundY - arrivalH;
    this.arrivalRover = {
      id: "arrival-mars-rover",
      vehicle: arrivalVehicle,
      groundY: startGroundY,
      label:
        arrivalVehicle === "sky_fall"
          ? "Sky-Fall Impact Crater"
          : arrivalVehicle === "crash_rocket"
            ? "Crashed Escape Rocket"
            : arrivalVehicle === "doosha_cruiser"
              ? "Arrival Doosha Cruiser"
              : arrivalVehicle === "sky_taxi"
                ? "Arrival Sky Taxi"
                : arrivalVehicle === "wind_skimmer"
                  ? "Arrival Wind Skimmer"
                  : arrivalVehicle === "mars_bike"
                    ? "Arrival Mars Bike"
                    : "Arrival Mars Rover",
      startX:
        arrivalVehicle === "sky_fall"
          ? 14
          : arrivalVehicle === "crash_rocket"
            ? -130
            : -124,
      startY:
        arrivalVehicle === "sky_fall"
          ? -96
          : arrivalVehicle === "crash_rocket"
            ? 44
            : parkedY,
      parkedX: 14,
      parkedY,
      x: 14,
      y: parkedY,
      w: arrivalW,
      h: arrivalH,
      wheelSpin: 138,
      pilotInside: false,
      isDriving: false,
      hopTriggered: false,
      crashPlayed: false,
    };
    this.roverArrivalTimer = 0;
    this.rocketLaunchTimer = 0;
    this.rocketLaunchOffsetY = 0;
    this.roverDriveOffsetX = 0;
    this.wormholeWarp = null;
    this.exitWormhole = null;
    this.wormholeWarpCount = 0;
    this.bossArenaLockX = null;
    this.bossArenaLockedPlatformY = 440;
    this.lasers = [];
    this.enemyProjectiles = [];
    this.particles = [];
    this.cameraX = 0;
  }

  _isBossType(type) {
    return (
      type === "giant_stalk_boss" ||
      type === "snoolo_boss" ||
      type === "wind_boss" ||
      type === "sky_boss" ||
      type === "doosha_boss"
    );
  }

  _isChaserType(type) {
    return type === "chaser_chomper" || type === "chaser_kite";
  }

  _isShooterType(type) {
    return (
      type === "triangle_ufo" ||
      type === "squid_floater" ||
      type === "turret" ||
      type === "flying_robot_guard" ||
      type === "storm_hawk" ||
      type === "frost_bellows" ||
      type === "sky_bean_blaster" ||
      type === "sky_horn_maw" ||
      type === "magma_wing" ||
      type === "robot_cannon"
    );
  }

  isSlipperyFloorActive() {
    return this.getPlanetIdForLevel(this.currentLevel) === "micross";
  }

  isJetpackDisabled() {
    return this.getPlanetIdForLevel(this.currentLevel) === "micross";
  }

  isExtraJetpackActive() {
    const pid = this.getPlanetIdForLevel(this.currentLevel);
    return Boolean(this.extraJetpackUnlocked) && (pid === "skyshymy" || pid === "doosha");
  }

  getCurrentWindVx() {
    if (this.getPlanetIdForLevel(this.currentLevel) !== "micross") {
      return 0;
    }
    const boss = this.getActiveBoss();
    if (boss && boss.type === "wind_boss" && (boss.arenaEngaged || this.player.x >= 2085)) {
      return (boss.galeDir || -1) * 22;
    }
    if (this.currentLevel && this.currentLevel.wind) {
      const { baseVx = 24, gustAmp = 48, period = 6.5 } = this.currentLevel.wind;
      return baseVx + Math.sin((this.levelTimer * Math.PI * 2) / period) * gustAmp;
    }
    return 24;
  }

  isBossAlive() {
    return this.enemies.some((e) => this._isBossType(e.type) && e.hp > 0);
  }

  getActiveBoss() {
    return this.enemies.find((e) => this._isBossType(e.type) && e.hp > 0) || null;
  }

  getAllPlatforms() {
    const activeStatic = this.platforms.filter(
      (p) => p.collapseState !== "FALLING" && p.collapseState !== "GONE"
    );
    const solidGates = this.destructibles
      .filter((d) => d.hp > 0)
      .map((d) => ({ id: d.id, label: d.label, x: d.x, y: d.y, w: d.w, h: d.h, dx: 0, dy: 0 }));
    const squishSolids = [];
    (this.squishHalls || []).forEach((sh) => {
      squishSolids.push({
        id: `${sh.id}-roof`,
        label: `${sh.label} Roof`,
        x: sh.x,
        y: sh.roofY,
        w: sh.w,
        h: sh.roofH,
        dx: 0,
        dy: 0,
      });
      sh.segments.forEach((seg) => {
        squishSolids.push({
          id: seg.id,
          label: seg.label,
          x: seg.x,
          y: seg.y,
          w: seg.w,
          h: Math.max(24, sh.bottomY - seg.y),
          dx: 0,
          dy: seg.dy || 0,
        });
      });
    });
    return [...activeStatic, ...this.movingPlatforms, ...solidGates, ...squishSolids];
  }

  getSnapshotMetadata() {
    return {
      screenState: this.state,
      pilot: this.activePilot.name,
      playerX: Math.round(this.player.x),
      playerY: Math.round(this.player.y),
      hp: this.player.hp,
      fuel: Math.round(this.player.fuel),
      score: this.score,
    };
  }

  getInspectableTargets() {
    if (this.state === "SELECT_PILOT") {
      const cards = this._getPilotCardRects();
      const planetTabs = this._getPlanetTabRects().map((pt) => ({
        id: `planet-tab-${pt.planet.id}`,
        type: "ui_planet_tab",
        label: `Planet Tab: ${pt.planet.name}`,
        screenX: pt.x,
        screenY: pt.y,
        w: pt.w,
        h: pt.h,
      }));
      const levelTabs = this._getLevelTabRects().map((t) => ({
        id: `level-tab-${t.localIdx + 1}`,
        type: "ui_level_tab",
        label: `Level Tab: ${t.lvl.name}`,
        screenX: t.x,
        screenY: t.y,
        w: t.w,
        h: t.h,
      }));
      return [
        {
          id: "pilot-card-nova",
          type: "ui_card",
          label: "Pilot Card: Starlight Nova Pilot",
          screenX: cards[0].x,
          screenY: cards[0].y,
          w: cards[0].w,
          h: cards[0].h,
        },
        {
          id: "pilot-card-ion",
          type: "ui_card",
          label: "Pilot Card: Turbo Ion Commander",
          screenX: cards[1].x,
          screenY: cards[1].y,
          w: cards[1].w,
          h: cards[1].h,
        },
        ...planetTabs,
        ...levelTabs,
        {
          id: "title-banner",
          type: "ui_header",
          label: "Jet Laser Title Logo",
          screenX: 270,
          screenY: 42,
          w: 420,
          h: 95,
        },
      ];
    }

    const targets = [];
    const camX = this.cameraX;
    const inView = (wx, wy, w, h) => wx + w > camX + 4 && wx < camX + this.width - 4 && wy + h > 0 && wy < this.height;

    targets.push({
      id: `pilot-${this.activePilot.id.toLowerCase()}`,
      type: "player",
      label: `Pilot: ${this.activePilot.name}`,
      screenX: this.player.x - camX,
      screenY: this.player.y,
      w: this.player.w,
      h: this.player.h,
      worldX: this.player.x + this.player.w / 2,
      worldY: this.player.y + this.player.h / 2,
    });

    this.enemies.forEach((e) => {
      if (e.hp > 0 && inView(e.x, e.y, e.w, e.h)) {
        targets.push({
          id: e.id,
          type: `enemy_${e.type}`,
          label: e.label,
          screenX: e.x - camX,
          screenY: e.y,
          w: e.w,
          h: e.h,
          worldX: e.x + e.w / 2,
          worldY: e.y + e.h / 2,
        });
      }
    });

    this.trampolines.forEach((t) => {
      const extraY = t.style === "catapult" || t.style === "slingshot" ? 14 : 0;
      if (inView(t.x, t.y - extraY, t.w, t.h + extraY)) {
        targets.push({
          id: t.id,
          type:
            t.style === "slingshot"
              ? "slingshot"
              : t.style === "catapult"
                ? "catapult"
                : "trampoline",
          label: t.label,
          screenX: t.x - camX,
          screenY: t.y - extraY,
          w: t.w,
          h: t.h + extraY,
          worldX: t.x + t.w / 2,
          worldY: t.y + t.h / 2,
        });
      }
    });

    (this.gemPods || []).forEach((gp) => {
      if (inView(gp.x, gp.y, gp.w, gp.h)) {
        targets.push({
          id: gp.id,
          type: "gem_pod",
          label: gp.label,
          screenX: gp.x - camX,
          screenY: gp.y,
          w: gp.w,
          h: gp.h,
          worldX: gp.x + gp.w / 2,
          worldY: gp.y + gp.h / 2,
        });
      }
    });

    (this.balloonAnchors || []).forEach((ba) => {
      const ropeLen = ba.ropeLen || 128;
      const boxX = ba.pivotX - 48;
      const boxY = ba.pivotY - 58;
      const boxW = 96;
      const boxH = ropeLen + 82;
      if (inView(boxX, boxY, boxW, boxH)) {
        targets.push({
          id: ba.id,
          type: "balloon_anchor",
          label: ba.label,
          screenX: boxX - camX,
          screenY: boxY,
          w: boxW,
          h: boxH,
          worldX: ba.anchorX || ba.pivotX,
          worldY: ba.anchorY || ba.pivotY + ropeLen,
        });
      }
    });

    (this.floatingBananas || []).forEach((fb) => {
      if (inView(fb.x, fb.y, fb.w, fb.h)) {
        targets.push({
          id: fb.id,
          type: "poison_banana",
          label: fb.label,
          screenX: fb.x - camX,
          screenY: fb.y,
          w: fb.w,
          h: fb.h,
          worldX: fb.x + fb.w / 2,
          worldY: fb.y + fb.h / 2,
        });
      }
    });

    this.destructibles.forEach((d) => {
      if (d.hp > 0 && inView(d.x, d.y, d.w, d.h)) {
        targets.push({
          id: d.id,
          type: "destructible",
          label: d.label,
          screenX: d.x - camX,
          screenY: d.y,
          w: d.w,
          h: d.h,
          worldX: d.x + d.w / 2,
          worldY: d.y + d.h / 2,
        });
      }
    });

    this.pickups.forEach((c) => {
      if (!c.collected && inView(c.x, c.y, c.w, c.h)) {
        targets.push({
          id: c.id,
          type: `pickup_${c.kind}`,
          label: c.label,
          screenX: c.x - camX,
          screenY: c.y,
          w: c.w,
          h: c.h,
          worldX: c.x + c.w / 2,
          worldY: c.y + c.h / 2,
        });
      }
    });

    const g = this.currentLevel.goal;
    if (g && inView(g.x, g.y, g.w, g.h)) {
      targets.push({
        id: g.id,
        type: "goal_portal",
        label: g.label,
        screenX: g.x - camX,
        screenY: g.y,
        w: g.w,
        h: g.h,
        worldX: g.x + g.w / 2,
        worldY: g.y + g.h / 2,
      });
    }

    const ar = this.arrivalRover;
    if (ar && inView(ar.x, ar.y, ar.w, ar.h)) {
      targets.push({
        id: ar.id,
        type: "arrival_rover",
        label: ar.label,
        screenX: ar.x - camX,
        screenY: ar.y,
        w: ar.w,
        h: ar.h,
        worldX: ar.x + ar.w / 2,
        worldY: ar.y + ar.h / 2,
      });
    }

    this.movingPlatforms.forEach((m) => {
      if (inView(m.x, m.y, m.w, m.h)) {
        targets.push({
          id: m.id,
          type: "moving_platform",
          label: m.label,
          screenX: m.x - camX,
          screenY: m.y,
          w: m.w,
          h: m.h,
          worldX: m.x + m.w / 2,
          worldY: m.y + m.h / 2,
        });
      }
    });

    (this.windTunnels || []).forEach((wt) => {
      if (inView(wt.x, wt.y, wt.w, wt.h)) {
        targets.push({
          id: wt.id,
          type: "wind_tunnel",
          label: wt.label,
          screenX: wt.x - camX,
          screenY: wt.y,
          w: wt.w,
          h: wt.h,
          worldX: wt.x + wt.w / 2,
          worldY: wt.y + wt.h / 2,
        });
      }
    });

    this.hazards.forEach((h) => {
      const eruptExtra = h.isErupting && h.eruptHeight > 8 ? h.eruptHeight : 0;
      if (inView(h.x, h.y - eruptExtra, h.w, h.h + eruptExtra)) {
        targets.push({
          id: h.id,
          type: "hazard",
          label: h.label,
          screenX: h.x - camX,
          screenY: h.y - eruptExtra,
          w: h.w,
          h: h.h + eruptExtra,
          worldX: h.x + h.w / 2,
          worldY: h.y - eruptExtra * 0.4,
        });
      }
    });

    if (this.bossArenaLockX !== null && this.isBossAlive()) {
      const lockBottomY = this.bossArenaLockedPlatformY || 440;
      const boss = this.getActiveBoss();
      if (inView(this.bossArenaLockX - 14, 8, 28, lockBottomY - 8)) {
        targets.push({
          id: "boss-arena-lock",
          type: "hazard",
          label: `${boss ? boss.label : "Boss"} Arena Lock Barrier`,
          screenX: this.bossArenaLockX - 14 - camX,
          screenY: 8,
          w: 28,
          h: lockBottomY - 8,
          worldX: this.bossArenaLockX,
          worldY: lockBottomY * 0.5,
        });
      }
    }

    this.iceBuckets.forEach((b) => {
      if (inView(b.x - 30, b.y - 34, 60, 66)) {
        targets.push({
          id: b.id,
          type:
            b.style === "ice_cream"
              ? "ice_cream_dunker"
              : b.style === "lava"
                ? "lava_bucket"
                : "ice_bucket",
          label: b.label,
          screenX: b.x - 30 - camX,
          screenY: b.y - 34,
          w: 60,
          h: 66,
          worldX: b.x,
          worldY: b.y,
        });
      }
    });

    (this.squishHalls || []).forEach((sh) => {
      const totalH = sh.bottomY - sh.roofY;
      if (inView(sh.x, sh.roofY, sh.w, totalH)) {
        const clampedX = Math.max(0, sh.x - camX);
        const clampedRight = Math.min(this.width, sh.x + sh.w - camX);
        targets.push({
          id: sh.id,
          type: "squish_hall",
          label: sh.label,
          screenX: clampedX,
          screenY: sh.roofY,
          w: Math.max(24, clampedRight - clampedX),
          h: sh.baseY - sh.roofY + 24,
          worldX: sh.x + sh.w / 2,
          worldY: (sh.roofY + sh.baseY) / 2,
        });
      }
    });

    this.platforms.forEach((p) => {
      if (p.collapseState !== "GONE" && inView(p.x, p.y, p.w, p.h)) {
        const clampedX = Math.max(0, p.x - camX);
        const clampedRight = Math.min(this.width, p.x + p.w - camX);
        targets.push({
          id: p.id,
          type: "platform",
          label: p.label,
          screenX: clampedX,
          screenY: p.y,
          w: Math.max(24, clampedRight - clampedX),
          h: Math.min(p.h, this.height - p.y),
          worldX: clampedX + (clampedRight - clampedX) / 2 + camX,
          worldY: p.y + 12,
        });
      }
    });

    targets.push({
      id: "hud-status",
      type: "hud",
      label: "HUD: Health & Jetpack Fuel Bar",
      screenX: 16,
      screenY: 14,
      w: 255,
      h: 58,
      worldX: camX + 140,
      worldY: 42,
    });

    return targets;
  }

  update(dt, nowMs) {
    this.timeSec += dt;

    if (this.input.wasPressed("KeyM")) {
      const muted = this.sound.toggleMute();
      this.ui.showToast(muted ? "Sound: Muted" : "Sound: On", 1400);
    }

    if (this.input.wasPressed("KeyO") && this.state !== "SELECT_PILOT") {
      this.state = "SELECT_PILOT";
      this._updatePilotPill();
      this.sound.playUiMove();
      return;
    }

    if (this.state === "SELECT_PILOT") {
      if (this.input.wasPressed("ArrowLeft", "KeyA")) {
        this.selectedPilotIndex = (this.selectedPilotIndex - 1 + PILOTS.length) % PILOTS.length;
        this.activePilot = PILOTS[this.selectedPilotIndex];
        this.sound.playUiMove();
      } else if (this.input.wasPressed("ArrowRight", "KeyD")) {
        this.selectedPilotIndex = (this.selectedPilotIndex + 1) % PILOTS.length;
        this.activePilot = PILOTS[this.selectedPilotIndex];
        this.sound.playUiMove();
      } else if (this.input.wasPressed("Enter", "Space")) {
        this.startGame();
      }
      return;
    }

    if (this.input.wasPressed("KeyR")) {
      this.beginLevelWithRoverArrival(this.currentLevelIndex);
      this.ui.showToast("Level Restarted!", 1300);
      return;
    }

    if (this.state === "LEVEL_COMPLETE") {
      if (this.input.wasPressed("Enter", "Space")) {
        const nextIdx =
          this.currentLevelIndex < this.levels.length - 1 ? this.currentLevelIndex + 1 : 0;
        const prevPlanet = this.getPlanetIdForLevel(this.currentLevel);
        const nextPlanet = this.getPlanetIdForLevel(this.levels[nextIdx]);
        this.sound.playUiConfirm();
        if (nextPlanet === "micross" && prevPlanet !== "micross") {
          this.beginPlanetIntro(nextIdx);
        } else {
          this.beginLevelWithRoverArrival(nextIdx);
        }
        this.ui.showToast(`🪐 ${this.currentLevel.name}`, 2000);
      }
      return;
    }

    if (this.state === "PLANET_INTRO") {
      this._updatePlanetIntro(dt);
      return;
    }

    if (this.state === "GAME_OVER") {
      if (this.input.wasPressed("Enter", "Space")) {
        this.sound.playUiConfirm();
        this.beginLevelWithRoverArrival(this.currentLevelIndex);
      }
      return;
    }

    if (this.state === "ROVER_ARRIVAL") {
      this._updateRoverArrival(dt);
      return;
    }

    if (this.state === "ROCKET_LIFTOFF") {
      this._updateRocketLiftoff(dt);
      return;
    }

    if (this.state === "WORMHOLE_WARP") {
      this._updateWormholeWarp(dt);
      return;
    }

    // --- PLAYING STATE ---
    const prevLevelTimer = this.levelTimer;
    this.levelTimer += dt;
    if (this.exitWormhole) {
      this.exitWormhole.life -= dt;
      if (this.exitWormhole.life <= 0) {
        this.exitWormhole = null;
      }
    }

    this._updateCollapsingPlatforms(dt);
    this._updateMovingPlatforms(dt);
    this._updateSquishHalls(dt);
    this._updateHazards(dt, prevLevelTimer);
    this._updateIceBuckets(dt, prevLevelTimer);
    this._updateTrampolines(dt);
    this._updatePlayer(dt, nowMs);
    this._updateBalloonAnchors(dt);
    this._updateFloatingBananas(dt);
    this._updateGemPods(dt);
    this._updateLasers(dt);
    this._updateEnemies(dt);
    this._updateEnemyProjectiles(dt);
    this._updatePickups(dt);
    this._updateParticles(dt);
    this._checkGoal();

    // Smooth lookahead camera
    const targetCam = this.player.x - this.width * 0.36 + this.player.facing * 55;
    const maxCam = Math.max(0, this.currentLevel.width - this.width);
    const clampedTarget = Math.max(0, Math.min(maxCam, targetCam));
    this.cameraX += (clampedTarget - this.cameraX) * Math.min(1, dt * 7.5);
  }

  _updateCollapsingPlatforms(dt) {
    this.platforms.forEach((p) => {
      if (!p.collapseAfterSec) return;

      if (p.collapseState === "SHAKING") {
        p.shakeTimer -= dt;
        const urgency = p.shakeTimer < 1.5 ? 4.5 : 2.5;
        p.shakeOffsetX = Math.sin(this.timeSec * 48) * urgency;

        if (Math.random() < 0.25) {
          this.particles.push({
            x: p.x + Math.random() * p.w,
            y: p.y + p.h,
            vx: (Math.random() - 0.5) * 25,
            vy: 45 + Math.random() * 55,
            life: 0.35,
            maxLife: 0.35,
            size: 2.5,
            color: "#f59e0b",
          });
        }

        if (p.shakeTimer <= 0) {
          p.collapseState = "FALLING";
          p.shakeOffsetX = 0;
          p.fallVy = 90;
          this.sound.playPlatformCollapse();
          this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#f59e0b", 14);
        }
      } else if (p.collapseState === "FALLING") {
        p.fallVy += 780 * dt;
        p.y += p.fallVy * dt;
        if (p.y > this.height + 90) {
          p.collapseState = "GONE";
          p.respawnTimer = 5.5;
        }
      } else if (p.collapseState === "GONE") {
        p.respawnTimer -= dt;
        if (p.respawnTimer <= 0) {
          p.y = p.baseY;
          p.fallVy = 0;
          p.collapseState = "IDLE";
          this._spawnBurst(p.x + p.w / 2, p.y + 10, "#fde047", 10);
        }
      }
    });
  }

  _updateMovingPlatforms(dt) {
    this.movingPlatforms.forEach((m) => {
      const prevX = m.x;
      const prevY = m.y;
      m.t += dt * m.speed;
      const alpha = 0.5 - 0.5 * Math.cos(m.t);
      m.x = m.startX + (m.endX - m.startX) * alpha;
      m.y = m.startY + (m.endY - m.startY) * alpha;
      m.dx = m.x - prevX;
      m.dy = m.y - prevY;
    });
  }

  _updateSquishHalls(dt) {
    const p = this.player;
    (this.squishHalls || []).forEach((sh) => {
      const roofBottomY = sh.roofY + sh.roofH;
      const minFloorY = roofBottomY + 10;

      sh.segments.forEach((seg) => {
        if (seg.slamFlashTimer > 0) {
          seg.slamFlashTimer = Math.max(0, seg.slamFlashTimer - dt);
        }
        const prevY = seg.y;
        const centerX = p.x + p.w * 0.5;
        const centerInSeg = centerX >= seg.x && centerX < seg.x + seg.w;
        const inZoneX = p.x + p.w - 8 > seg.x && p.x + 10 < seg.x + seg.w;
        const insideHallY = p.y + p.h > roofBottomY + 6 && p.y < seg.y + 8;

        if (seg.state === "IDLE") {
          if (centerInSeg && insideHallY && p.y + p.h >= seg.y - 26) {
            seg.state = "WARNING";
            seg.timer = sh.warningSec || 0.3;
          }
        } else if (seg.state === "WARNING") {
          seg.timer -= dt;
          if (seg.timer <= 0) {
            seg.state = "RISING";
            if (seg.x + seg.w > this.cameraX - 60 && seg.x < this.cameraX + this.width + 60) {
              this.sound.playPistonRise();
            }
          }
        } else if (seg.state === "RISING") {
          const riseSpeed = sh.riseSpeed || 480;
          seg.y = Math.max(minFloorY, seg.y - riseSpeed * dt);

          // Lift pilot upward if standing on this rising floor section!
          if (
            inZoneX &&
            p.y + p.h >= prevY - 10 &&
            p.y + p.h <= prevY + 14 &&
            p.y >= roofBottomY - 4
          ) {
            p.y = Math.max(roofBottomY, seg.y - p.h);
            p.onGround = true;
            if (p.vy > 0) p.vy = 0;
          }

          // Check if the rising floor squishes the pilot into the Hall Roof!
          if (inZoneX && p.y < seg.y && p.y >= roofBottomY - 6 && seg.y - roofBottomY <= p.h - 4) {
            this.squishCount = (this.squishCount || 0) + 1;
            seg.slamFlashTimer = 0.7;
            this._damagePlayer(1, false);
            this.sound.playSquishSlam();
            this._spawnBurst(p.x + p.w / 2, roofBottomY + 8, "#fde047", 18);
            this._spawnBurst(p.x + p.w / 2, roofBottomY + 14, "#fb7185", 12);
            this.ui.showToast(
              `💥 SQUISHED TO THE ROOF! Keep sprinting through the ${Math.round(sh.w)}m Hall!`,
              2200
            );
            seg.y = roofBottomY + p.h + 6;
            p.y = roofBottomY + 2;
            p.vy = 0;
            seg.state = "LOWERING";
          } else if (seg.y <= minFloorY + 0.5) {
            seg.y = minFloorY;
            seg.state = "TOP";
            seg.timer = 0.36;
            seg.slamFlashTimer = 0.45;
            if (seg.x + seg.w > this.cameraX - 60 && seg.x < this.cameraX + this.width + 60) {
              this.sound.playSquishSlam();
              this._spawnBurst(seg.x + seg.w / 2, roofBottomY + 6, "#facc15", 10);
            }
          }
        } else if (seg.state === "TOP") {
          seg.timer -= dt;
          if (seg.timer <= 0) {
            seg.state = "LOWERING";
          }
        } else if (seg.state === "LOWERING") {
          seg.y = Math.min(seg.baseY, seg.y + 260 * dt);
          if (seg.y >= seg.baseY - 0.5) {
            seg.y = seg.baseY;
            seg.state = "IDLE";
          }
        }

        seg.dy = seg.y - prevY;
      });
    });
  }

  _updateHazards(dt, prevTimer) {
    let anyJustBoomedOnScreen = false;
    let anySpikesPoppedOnScreen = false;
    let anyFirePoppedOnScreen = false;
    let anyLightningStruckOnScreen = false;

    this.hazards.forEach((h) => {
      if (h.kind === "tornado") {
        if (h.speed && h.patrolMinX !== undefined && h.patrolMaxX !== undefined) {
          h.x += (h.vx || h.speed) * dt;
          if (h.x <= h.patrolMinX) {
            h.x = h.patrolMinX;
            h.vx = Math.abs(h.speed);
          } else if (h.x + h.w >= h.patrolMaxX) {
            h.x = h.patrolMaxX - h.w;
            h.vx = -Math.abs(h.speed);
          }
        }
        return;
      }

      if (h.kind === "popup_spikes" || h.kind === "popup_fire") {
        const period = h.period || 5;
        const shift = h.phaseShift || 0;
        const prevCycle = (((prevTimer - shift) % period) + period) % period;
        const cycle = (((this.levelTimer - shift) % period) + period) % period;
        const activeDur = h.activeDuration || 1.4;
        const warnDur = h.warnDuration || 0.75;
        const retractDur = Math.min(0.24, activeDur * 0.2);
        const warnStart = period - activeDur - warnDur;
        const popStart = period - activeDur;
        const retractStart = period - retractDur;

        if (cycle < warnStart) {
          h.isWarning = false;
          h.isExtended = false;
          h.extendRatio = 0;
        } else if (cycle < popStart) {
          h.isWarning = true;
          h.isExtended = false;
          h.extendRatio = 0.22;
        } else {
          h.isWarning = false;
          h.isExtended = true;
          if (cycle < popStart + 0.14) {
            h.extendRatio = 0.22 + 0.78 * ((cycle - popStart) / 0.14);
          } else if (cycle < retractStart) {
            h.extendRatio = 1;
          } else {
            h.extendRatio = Math.max(0, 1 - (cycle - retractStart) / retractDur);
          }
          if (prevCycle < popStart && cycle >= popStart) {
            if (h.x + h.w > this.cameraX - 80 && h.x < this.cameraX + this.width + 80) {
              if (h.kind === "popup_fire") {
                anyFirePoppedOnScreen = true;
                this._spawnBurst(h.x + h.w / 2, h.y + h.h - 14, "#fb923c", 14);
              } else {
                anySpikesPoppedOnScreen = true;
                this._spawnBurst(h.x + h.w / 2, h.y + h.h - 10, "#38bdf8", 10);
              }
            }
          }
        }
        return;
      }

      if (h.kind === "storm_pit") {
        const period = h.strikePeriod || 5;
        const prevCycle = prevTimer % period;
        const cycle = this.levelTimer % period;
        const strikeDur = 0.85;
        const warnDur = 0.7;
        const strikeStart = period - strikeDur; // 4.15s..5.0s
        const warnStart = strikeStart - warnDur; // 3.45s..4.15s

        h.isRumbling = cycle >= warnStart && cycle < strikeStart;
        h.isErupting = cycle >= strikeStart;

        if (h.isErupting) {
          const progress = (cycle - strikeStart) / strikeDur;
          const arch = Math.sin(progress * Math.PI);
          const maxBoltH = h.w <= 145 ? 165 : 96;
          h.eruptHeight = maxBoltH * Math.min(1, arch * 1.45);

          if (prevCycle < strikeStart && cycle >= strikeStart) {
            h.strikeCount = (h.strikeCount || 0) + 1;
            this.lightningStrikeCount = (this.lightningStrikeCount || 0) + 1;
            if (h.x + h.w > this.cameraX - 80 && h.x < this.cameraX + this.width + 80) {
              anyLightningStruckOnScreen = true;
              this._spawnBurst(h.x + h.w / 2, h.y - 36, "#fef08a", 16);
              this._spawnBurst(h.x + h.w / 2, h.y - 16, "#38bdf8", 12);
            }
          }
        } else {
          h.eruptHeight = 0;
        }
        return;
      }

      if (h.kind === "wormhole" || h.kind === "hole" || !h.erupts) return;
      const period = h.eruptPeriod || 10;
      const prevCycle = prevTimer % period;
      const cycle = this.levelTimer % period;

      // Warning rumble from 7.6s..8.85s, BOOM eruption from 8.85s..10.0s!
      const boomStart = period - 1.15;
      const rumbleStart = period - 2.5;

      h.isRumbling = cycle >= rumbleStart && cycle < boomStart;
      h.isErupting = cycle >= boomStart;

      if (h.isErupting) {
        const progress = (cycle - boomStart) / 1.15; // 0..1
        const arch = Math.sin(progress * Math.PI);
        h.eruptHeight = 205 * Math.min(1, arch * 1.35);

        if (prevCycle < boomStart && cycle >= boomStart) {
          if (h.x + h.w > this.cameraX - 80 && h.x < this.cameraX + this.width + 80) {
            anyJustBoomedOnScreen = true;
            this._spawnBurst(h.x + h.w / 2, h.y - 40, "#f97316", 20);
          }
        }
      } else {
        h.eruptHeight = 0;
      }
    });

    if (anyJustBoomedOnScreen) {
      this.sound.playLavaBoom();
    }
    if (anySpikesPoppedOnScreen) {
      this.sound.playSpikesPop();
    }
    if (anyFirePoppedOnScreen) {
      this.sound.playFireWhoosh();
    }
    if (anyLightningStruckOnScreen) {
      this.sound.playLightningStrike();
    }
  }

  _updateIceBuckets(dt, prevTimer) {
    const p = this.player;
    this.iceBuckets.forEach((b) => {
      const period = b.period || 5;
      const shift = b.phaseShift || 0;
      const prevCycle = (((prevTimer - shift) % period) + period) % period;
      const cycle = (((this.levelTimer - shift) % period) + period) % period;
      const warnStart = period - 1.15;
      const tipStart = period - 0.55;
      const dumpMoment = period - 0.45;

      if (cycle < warnStart) {
        b.tipAngle = 0;
        b.isWarning = false;
        b.hasIceInside = true;
      } else if (cycle < tipStart) {
        b.tipAngle = Math.sin(this.timeSec * 38) * 0.11;
        b.isWarning = true;
        b.hasIceInside = true;
      } else {
        const u = Math.min(1, (cycle - tipStart) / 0.55);
        b.tipAngle = Math.sin(u * Math.PI) * 2.05;
        b.isWarning = false;
        b.hasIceInside = u < 0.24;

        if (prevCycle < dumpMoment && cycle >= dumpMoment) {
          const isLava = b.style === "lava";
          const isIceCream = b.style === "ice_cream";
          [-22, -13, -4, 5, 14, 23].forEach((ox, idx) => {
            this.fallingIce.push({
              kind: isLava ? "lava" : isIceCream ? "ice_cream" : "ice",
              flavorIdx: idx,
              x: b.x + ox,
              y: b.y + 18 + (idx % 2) * 5,
              vx: ox * 0.35,
              vy: 85 + idx * 14,
              size: isIceCream ? 17 : 16,
              rot: idx * 0.45,
              vrot: (idx % 2 === 0 ? 1 : -1) * 5.2,
            });
          });
          if (b.x > this.cameraX - 100 && b.x < this.cameraX + this.width + 100) {
            if (isLava) {
              this.sound.playFireWhoosh();
              this._spawnBurst(b.x, b.y + 14, "#fb923c", 14);
              this._spawnBurst(b.x, b.y + 14, "#fde047", 8);
            } else if (isIceCream) {
              this.sound.playIceCreamSplat();
              this._spawnBurst(b.x, b.y + 14, "#f472b6", 14);
              this._spawnBurst(b.x, b.y + 14, "#6ee7b7", 10);
            } else {
              this.sound.playIceBucketTip();
              this._spawnBurst(b.x, b.y + 14, "#bae6fd", 12);
            }
          }
        }
      }
    });

    const groundFloors = this.platforms.filter(
      (s) => s.h >= 60 && s.collapseState !== "FALLING" && s.collapseState !== "GONE"
    );

    for (let i = this.fallingIce.length - 1; i >= 0; i--) {
      const ic = this.fallingIce[i];
      ic.vy = Math.min(540, ic.vy + 560 * dt);
      ic.x += ic.vx * dt;
      ic.y += ic.vy * dt;
      ic.rot += ic.vrot * dt;

      if (
        rectsOverlap(
          p.x + 2,
          p.y + 2,
          p.w - 4,
          p.h - 4,
          ic.x - ic.size / 2,
          ic.y - ic.size / 2,
          ic.size,
          ic.size
        )
      ) {
        this.fallingIce.splice(i, 1);
        if (ic.kind === "lava") {
          this._spawnBurst(ic.x, ic.y, "#fb923c", 14);
          this._spawnBurst(ic.x, ic.y, "#fde047", 10);
          this.lavaBucketHits = (this.lavaBucketHits || 0) + 1;
          this._damagePlayer(1, false);
          this.ui.showToast("🌋 SIZZLE! Watch out for the Tipping Lava Bucket!", 1800);
        } else if (ic.kind === "ice_cream") {
          this._spawnBurst(ic.x, ic.y, "#f472b6", 12);
          this._spawnBurst(ic.x, ic.y, "#fef3c7", 8);
          if (p.frozenHitsLeft === 0 && p.freezeImmuneTimer <= 0) {
            p.frozenHitsLeft = 5;
            p.frozenStyle = "ice_cream";
            p.freezeShakeTimer = 0.25;
            p.vx = 0;
            p.jetting = false;
            this.iceCreamSplats = (this.iceCreamSplats || 0) + 1;
            this.sound.playIceCreamSplat();
            this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#f472b6", 18);
            this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#6ee7b7", 12);
            this.ui.showToast(
              "🍦 SPLATTED IN ICE CREAM! Tap SPACE 5 times to eat your way out!",
              2400
            );
          }
        } else {
          this._spawnBurst(ic.x, ic.y, "#67e8f9", 10);
          if (p.frozenHitsLeft === 0 && p.freezeImmuneTimer <= 0) {
            p.frozenHitsLeft = 5;
            p.frozenStyle = "ice";
            p.freezeShakeTimer = 0.25;
            p.vx = 0;
            p.jetting = false;
            this.sound.playIceFreeze();
            this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#bae6fd", 18);
            this.ui.showToast("🥶 FROZEN IN ICE! Hit SPACE 5 times to break free!", 2400);
          }
        }
        continue;
      }

      const hitMainGround = groundFloors.some((s) =>
        rectsOverlap(ic.x - ic.size / 2, ic.y - ic.size / 2, ic.size, ic.size, s.x, s.y, s.w, s.h)
      );
      if (hitMainGround || ic.y > this.height + 24) {
        this._spawnBurst(
          ic.x,
          ic.y,
          ic.kind === "lava" ? "#fb923c" : ic.kind === "ice_cream" ? "#f472b6" : "#e0f2fe",
          6
        );
        this.fallingIce.splice(i, 1);
      }
    }
  }

  _hitFrozenIceBlock() {
    const p = this.player;
    if (!p || p.frozenHitsLeft <= 0) return;
    p.frozenHitsLeft = Math.max(0, p.frozenHitsLeft - 1);
    p.freezeShakeTimer = 0.2;
    const isCream = p.frozenStyle === "ice_cream";
    if (isCream) {
      this.sound.playIceCreamSplat();
    } else {
      this.sound.playIceCrack(p.frozenHitsLeft);
    }
    this._spawnBurst(
      p.x + p.w / 2,
      p.y + p.h / 2,
      isCream ? "#f472b6" : "#bae6fd",
      p.frozenHitsLeft === 0 ? 24 : 9
    );
    if (p.frozenHitsLeft === 0) {
      p.freezeImmuneTimer = 1.6;
      p.vy = -175;
      p.onGround = false;
      this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, isCream ? "#fef3c7" : "#ffffff", 16);
      this.ui.showToast(
        isCream ? "😋 YUM! ICE CREAM EATEN! You're free!" : "💥 ICE SHATTERED! You're free!",
        1400
      );
      p.frozenStyle = null;
    }
  }

  _updateTrampolines(dt) {
    this.trampolines.forEach((t) => {
      if (t.boingTimer > 0) {
        t.boingTimer = Math.max(0, t.boingTimer - dt);
      }
    });
  }

  _updateBalloonAnchors(dt) {
    const p = this.player;
    (this.balloonAnchors || []).forEach((ba) => {
      const ropeLen = ba.ropeLen || 128;
      const maxAng = ba.maxAngle !== undefined ? ba.maxAngle : 0.62;
      const speed = ba.swingSpeed || 2.05;
      const phase = ba.phase || 0;
      ba.angle = Math.sin(this.levelTimer * speed + phase) * maxAng;
      ba.anchorX = ba.pivotX + Math.sin(ba.angle) * ropeLen;
      ba.anchorY = ba.pivotY + Math.cos(ba.angle) * ropeLen;

      if (
        p &&
        rectsOverlap(
          p.x + 3,
          p.y + 4,
          p.w - 6,
          p.h - 6,
          ba.anchorX - 18,
          ba.anchorY - 14,
          36,
          30
        )
      ) {
        const wasInvuln = p.invulnTimer > 0;
        this._damagePlayer(1, true);
        if (!wasInvuln) {
          this.anchorHits = (this.anchorHits || 0) + 1;
          this.sound.playAnchorClang();
          this._spawnBurst(ba.anchorX, ba.anchorY, "#fde047", 14);
          this._spawnBurst(ba.anchorX, ba.anchorY, "#94a3b8", 10);
          this.ui.showToast("⚓ CLANG! Watch out for the Balloon's Swinging Anchor!", 2100);
        }
      }
    });
  }

  _updateFloatingBananas(dt) {
    const p = this.player;
    (this.bananaZones || []).forEach((bz) => {
      bz.spawnTimer -= dt;
      if (bz.spawnTimer <= 0) {
        bz.spawnTimer = bz.spawnInterval || 1.45;
        bz.spawnCount = (bz.spawnCount || 0) + 1;
        const laneOffsets = [-28, 18, -8, 28, 0];
        const off = laneOffsets[bz.spawnCount % laneOffsets.length];
        const baseX = bz.x + bz.w / 2 + off;
        this.floatingBananas.push({
          id: `${bz.id}-b-${bz.spawnCount}`,
          zoneId: bz.id,
          label: "Floating Poison Banana",
          baseX,
          x: baseX - 16,
          y: bz.spawnY || 548,
          w: 32,
          h: 28,
          topY: bz.topY || 235,
          riseSpeed: bz.riseSpeed || 108,
          phase: bz.spawnCount * 1.45,
          rot: 0,
        });
      }
    });

    for (let i = this.floatingBananas.length - 1; i >= 0; i--) {
      const fb = this.floatingBananas[i];
      fb.y -= fb.riseSpeed * dt;
      fb.x = fb.baseX - fb.w / 2 + Math.sin(this.levelTimer * 3.4 + fb.phase) * 14;
      fb.rot = Math.sin(this.levelTimer * 3.4 + fb.phase) * 0.28;

      if (
        p &&
        rectsOverlap(
          p.x + 3,
          p.y + 4,
          p.w - 6,
          p.h - 6,
          fb.x + 3,
          fb.y + 3,
          fb.w - 6,
          fb.h - 6
        )
      ) {
        this.floatingBananas.splice(i, 1);
        this._spawnBurst(fb.x + fb.w / 2, fb.y + fb.h / 2, "#a3e635", 16);
        this._spawnBurst(fb.x + fb.w / 2, fb.y + fb.h / 2, "#c084fc", 10);
        const wasInvuln = p.invulnTimer > 0;
        p.poisonTimer = Math.max(p.poisonTimer || 0, 2.6);
        this.poisonBananaHits = (this.poisonBananaHits || 0) + 1;
        this.sound.playPoisonBanana();
        this._damagePlayer(1, true);
        if (!wasInvuln) {
          this.ui.showToast("🍌☠️ POISON BANANA! Ouch — You got poisoned!", 2200);
        }
        continue;
      }

      if (fb.y + fb.h < fb.topY) {
        this._spawnBurst(fb.x + fb.w / 2, fb.y + fb.h / 2, "#a3e635", 5);
        this.floatingBananas.splice(i, 1);
      }
    }
  }

  _updatePlayer(dt, nowMs) {
    const p = this.player;
    const moveSpeed = 248;
    const gravity = 820;
    const jetAccel = 1280;
    const maxFall = 480;
    const maxRise = -330;

    if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
    if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);
    if (p.poisonTimer > 0) p.poisonTimer = Math.max(0, p.poisonTimer - dt);
    if (p.freezeShakeTimer > 0) p.freezeShakeTimer = Math.max(0, p.freezeShakeTimer - dt);
    if (p.freezeImmuneTimer > 0) p.freezeImmuneTimer = Math.max(0, p.freezeImmuneTimer - dt);
    if (p.timeFreezeImmuneTimer > 0) {
      p.timeFreezeImmuneTimer = Math.max(0, p.timeFreezeImmuneTimer - dt);
    }

    if (p.timeFreezeTimer > 0) {
      p.timeFreezeTimer = Math.max(0, p.timeFreezeTimer - dt);
      p.vx = 0;
      p.vy = 0;
      p.catapultVx = 0;
      p.jetting = false;
      if (p.timeFreezeTimer <= 0) {
        p.timeFreezeImmuneTimer = 2.8;
        this.sound.playTimeResume();
        this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#22d3ee", 16);
        this.ui.showToast("⏰ TIME RESUMED! Move!", 1300);
      } else {
        return;
      }
    }

    if (p.frozenHitsLeft > 0) {
      p.vx = 0;
      p.catapultVx = 0;
      p.jetting = false;
      p.walkPhase = 0;
      if (
        this.input.wasPressed(
          "Space",
          "KeyZ",
          "KeyJ",
          "Enter",
          "ArrowUp",
          "KeyW",
          "ArrowLeft",
          "KeyA",
          "ArrowRight",
          "KeyD"
        )
      ) {
        this._hitFrozenIceBlock();
      }
      if (p.frozenHitsLeft > 0) {
        p.vy = Math.min(maxFall, p.vy + gravity * dt);
        p.y += p.vy * dt;
        p.onGround = false;
        const solidsWhileFrozen = this.getAllPlatforms();
        for (const s of solidsWhileFrozen) {
          if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h) && p.vy >= 0) {
            p.y = s.y - p.h;
            p.vy = 0;
            p.onGround = true;
          }
        }
        return;
      }
    }

    const slipperyFloor = p.onGround && this.isSlipperyFloorActive();
    const activeMoveSpeed = slipperyFloor ? 256 : moveSpeed;
    p.isSliding = false;
    if (this.input.moveLeft && !this.input.moveRight) {
      if (slipperyFloor && p.vx > 80 && Math.random() < 0.5) {
        this.particles.push({
          x: p.x + 6,
          y: p.y + p.h - 2,
          vx: 45 + Math.random() * 40,
          vy: -25 - Math.random() * 35,
          life: 0.22,
          maxLife: 0.22,
          size: 2.4,
          color: "#e0f2fe",
        });
      }
      p.vx = -activeMoveSpeed;
      p.facing = -1;
      if (p.onGround) p.walkPhase += dt * 14;
    } else if (this.input.moveRight && !this.input.moveLeft) {
      if (slipperyFloor && p.vx < -80 && Math.random() < 0.5) {
        this.particles.push({
          x: p.x + p.w - 6,
          y: p.y + p.h - 2,
          vx: -45 - Math.random() * 40,
          vy: -25 - Math.random() * 35,
          life: 0.22,
          maxLife: 0.22,
          size: 2.4,
          color: "#e0f2fe",
        });
      }
      p.vx = activeMoveSpeed;
      p.facing = 1;
      if (p.onGround) p.walkPhase += dt * 14;
    } else if (slipperyFloor) {
      p.vx *= Math.pow(0.2, dt);
      if (Math.abs(p.vx) > 22) {
        p.isSliding = true;
        this.slipperySlideTicks = (this.slipperySlideTicks || 0) + 1;
        this.sound.playIceSlide(nowMs);
        if (Math.random() < 0.35) {
          this.particles.push({
            x: p.x + (p.vx >= 0 ? 4 : p.w - 4),
            y: p.y + p.h - 2,
            vx: -Math.sign(p.vx) * (25 + Math.random() * 35),
            vy: -18 - Math.random() * 28,
            life: 0.24,
            maxLife: 0.24,
            size: 2.2 + Math.random() * 1.4,
            color: Math.random() < 0.5 ? "#ffffff" : "#67e8f9",
          });
        }
      }
      if (Math.abs(p.vx) < 6) p.vx = 0;
      p.walkPhase = 0;
    } else {
      p.vx *= Math.pow(0.001, dt);
      if (Math.abs(p.vx) < 6) p.vx = 0;
      p.walkPhase = 0;
    }

    p.jetting = false;
    if (this.isJetpackDisabled()) {
      p.fuel = 0;
      if ((this.input.jetpackJustTapped || this.input.jetpackUp) && p.onGround) {
        p.vy = -370;
        p.onGround = false;
        this.sound.playBootJump();
        for (let i = 0; i < 4; i++) {
          this.particles.push({
            x: p.x + 6 + Math.random() * (p.w - 12),
            y: p.y + p.h - 2,
            vx: (Math.random() - 0.5) * 65,
            vy: -20 - Math.random() * 40,
            life: 0.22,
            maxLife: 0.22,
            size: 2.5,
            color: i % 2 === 0 ? "#ffffff" : "#67e8f9",
          });
        }
      } else if (this.input.jetpackJustTapped && !p.onGround) {
        // Tiny harmless sputter sparks from the scorched backpack mount!
        for (let i = 0; i < 3; i++) {
          this.particles.push({
            x: p.x + (p.facing === 1 ? 2 : p.w - 2),
            y: p.y + 18,
            vx: -p.facing * (25 + Math.random() * 35),
            vy: (Math.random() - 0.5) * 45,
            life: 0.2,
            maxLife: 0.2,
            size: 2.2,
            color: i === 0 ? "#fde047" : "#94a3b8",
          });
        }
      }
    } else {
      if (this.input.jetpackJustTapped && p.onGround) {
        p.vy = -335;
        p.onGround = false;
      }

      if (this.input.jetpackUp && p.fuel > 0) {
        // Don't cap upward bounce speed if Super Trampoline launched pilot faster than maxRise!
        if (p.vy > maxRise) {
          p.vy = Math.max(maxRise, p.vy - jetAccel * dt);
        }
        p.fuel = Math.max(0, p.fuel - 25 * dt);
        p.jetting = true;
        p.onGround = false;
        this.sound.playJetThrust(nowMs);

        if (Math.random() < 0.75) {
          this.particles.push({
            x: p.x + (p.facing === 1 ? 4 : p.w - 4),
            y: p.y + p.h - 4,
            vx: -p.facing * (25 + Math.random() * 40) + (Math.random() - 0.5) * 30,
            vy: 90 + Math.random() * 90,
            life: 0.24 + Math.random() * 0.14,
            maxLife: 0.38,
            size: 3 + Math.random() * 3,
            color: Math.random() < 0.5 ? this.activePilot.jetOuter : this.activePilot.jetInner,
          });
        }
      }
    }

    if (p.catapultVx > 0) {
      if (this.input.moveLeft && !this.input.moveRight) {
        p.catapultVx = Math.max(0, p.catapultVx - 560 * dt);
      } else if (!p.onGround) {
        p.catapultVx = Math.max(0, p.catapultVx - 32 * dt);
      } else {
        p.catapultVx = 0;
      }
    } else if (p.catapultVx < 0) {
      if (this.input.moveRight && !this.input.moveLeft) {
        p.catapultVx = Math.min(0, p.catapultVx + 560 * dt);
      } else if (!p.onGround) {
        p.catapultVx = Math.min(0, p.catapultVx + 32 * dt);
      } else {
        p.catapultVx = 0;
      }
    }

    let inWindTunnel = false;
    for (const wt of this.windTunnels || []) {
      if (rectsOverlap(p.x + 2, p.y + 2, p.w - 4, p.h - 4, wt.x, wt.y, wt.w, wt.h)) {
        inWindTunnel = true;
        this.windTunnelUses = (this.windTunnelUses || 0) + 1;
        this.sound.playWindWhoosh(nowMs);
        if (wt.dir === "up") {
          p.vy = Math.min(p.vy, -(wt.boost || 330));
          p.onGround = false;
          if (!this.isJetpackDisabled()) {
            p.fuel = Math.min(p.maxFuel, p.fuel + 20 * dt);
          }
          if (Math.random() < 0.45) {
            this.particles.push({
              x: p.x + Math.random() * p.w,
              y: p.y + p.h,
              vx: (Math.random() - 0.5) * 30,
              vy: -150 - Math.random() * 90,
              life: 0.28,
              maxLife: 0.28,
              size: 2.8 + Math.random() * 2,
              color: Math.random() < 0.5 ? "#67e8f9" : "#fef08a",
            });
          }
        } else {
          const gSign = wt.dir === "left" ? -1 : 1;
          if (gSign > 0) {
            p.catapultVx = Math.max(p.catapultVx, wt.boost || 345);
            p.facing = 1;
          } else {
            p.vx = Math.min(p.vx, -(wt.boost || 320));
            p.facing = -1;
          }
          p.vy = Math.min(p.vy, p.y > wt.y + 10 ? -185 : -135);
          p.onGround = false;
          if (Math.random() < 0.5) {
            this.particles.push({
              x: p.x + (gSign > 0 ? 0 : p.w),
              y: p.y + 8 + Math.random() * (p.h - 16),
              vx: -gSign * (130 + Math.random() * 80),
              vy: (Math.random() - 0.5) * 24,
              life: 0.24,
              maxLife: 0.24,
              size: 2.8 + Math.random() * 2,
              color: Math.random() < 0.5 ? "#67e8f9" : "#fde047",
            });
          }
        }
      }
    }

    p.vy = Math.min(maxFall, p.vy + gravity * dt);

    const solids = this.getAllPlatforms();

    const minPlayerX =
      this.bossArenaLockX !== null && this.isBossAlive() ? this.bossArenaLockX : 0;
    const skyWindVx = !p.onGround && !inWindTunnel ? this.getCurrentWindVx() * 0.72 : 0;
    const baseMoveVx =
      p.catapultVx > 0
        ? Math.max(p.vx, p.catapultVx + (this.input.moveRight ? 42 : 0))
        : p.catapultVx < 0
          ? Math.min(p.vx, p.catapultVx - (this.input.moveLeft ? 42 : 0))
          : p.vx;
    const moveVx = baseMoveVx + skyWindVx;
    p.x += moveVx * dt;
    p.x = Math.max(minPlayerX, Math.min(this.currentLevel.width - p.w, p.x));
    if (minPlayerX > 0 && p.x <= minPlayerX) {
      p.x = minPlayerX;
      if (p.vx < 0) p.vx = 0;
      if (p.catapultVx < 0) p.catapultVx = 0;
    }
    for (const s of solids) {
      if (s.oneWay) continue;
      if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
        const stepUpDiff = p.y + p.h - s.y;
        const canStepUp =
          stepUpDiff > 0 &&
          stepUpDiff <= 14 &&
          !solids.some((other) => !other.oneWay && other !== s && rectsOverlap(p.x, s.y - p.h, p.w, p.h, other.x, other.y, other.w, other.h));
        if (canStepUp) {
          p.y = s.y - p.h;
          if (p.vy > 0) p.vy = 0;
        } else {
          if (moveVx > 0) p.x = s.x - p.w;
          else if (moveVx < 0) p.x = s.x + s.w;
          p.vx = 0;
          p.catapultVx = 0;
        }
      }
    }

    // Vertical move & collision
    const prevBottom = p.y + p.h;
    p.y += p.vy * dt;
    p.onGround = false;
    if (p.y < 8) {
      p.y = 8;
      if (p.vy < 0) p.vy = 0;
    }

    for (const s of solids) {
      if (s.oneWay) {
        if (p.vy >= 0 && prevBottom <= s.y + 12 && rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.catapultVx = 0;
          p.onGround = true;
        }
        continue;
      }
      if (rectsOverlap(p.x, p.y, p.w, p.h, s.x, s.y, s.w, s.h)) {
        if (p.vy >= 0) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.catapultVx = 0;
          p.onGround = true;
          if (s.dx) {
            p.x = Math.max(minPlayerX, Math.min(this.currentLevel.width - p.w, p.x + s.dx));
          }
          if (s.lockOnTouchUntilBossDefeated && this.bossArenaLockX === null && this.isBossAlive()) {
            this.bossArenaLockX = s.x;
            this.bossArenaLockedPlatformY = s.y;
            const activeBoss = this.getActiveBoss();
            const bossTitle = activeBoss ? activeBoss.label.toUpperCase() : "THE BOSS";
            this.sound.playUiConfirm();
            this._spawnBurst(s.x + 8, p.y + p.h / 2, "#fb7185", 20);
            this._spawnBurst(s.x + 8, s.y - 14, "#fde047", 16);
            this.ui.showToast(
              `🔒 ARENA LOCKED! Defeat Boss ${bossTitle} — no turning back!`,
              2800
            );
          }
          // Trigger shaking countdown on collapsible platforms!
          if (s.collapseAfterSec && s.collapseState === "IDLE") {
            s.collapseState = "SHAKING";
            s.shakeTimer = s.collapseAfterSec;
          }
        } else {
          p.y = s.y + s.h;
          p.vy = 0;
        }
      }
    }

    // Super Trampoline & Crater Catapult check!
    for (const t of this.trampolines) {
      if (p.vy >= -60 && rectsOverlap(p.x + 2, p.y + p.h - 16, p.w - 4, 18, t.x, t.y, t.w, t.h)) {
        p.y = t.y - p.h;
        p.vy = t.bounceVy || -660;
        p.onGround = false;
        if (this.bossArenaLockX === null && this.isBossAlive()) {
          const lockPlat = this.platforms.find(
            (s) => s.lockOnTouchUntilBossDefeated && t.x >= s.x && t.x + t.w <= s.x + s.w
          );
          if (lockPlat) {
            this.bossArenaLockX = lockPlat.x;
            this.bossArenaLockedPlatformY = lockPlat.y;
            const activeBoss = this.getActiveBoss();
            const bossTitle = activeBoss ? activeBoss.label.toUpperCase() : "THE BOSS";
            this.sound.playUiConfirm();
            this._spawnBurst(lockPlat.x + 8, p.y + p.h / 2, "#fb7185", 20);
            this._spawnBurst(lockPlat.x + 8, lockPlat.y - 14, "#fde047", 16);
            this.ui.showToast(
              `🔒 ARENA LOCKED! Defeat Boss ${bossTitle} — no turning back!`,
              2800
            );
          }
        }
        if (t.style === "slingshot") {
          p.catapultVx = t.bounceVx !== undefined ? t.bounceVx : 330;
          p.facing = p.catapultVx < 0 ? -1 : 1;
          t.boingTimer = 0.48;
          this.sound.playSlingshotTwang();
          this._spawnBurst(t.x + t.w / 2, t.y - 12, "#f43f5e", 16);
          this._spawnBurst(t.x + t.w / 2, t.y - 12, "#38bdf8", 12);
        } else if (t.style === "catapult") {
          p.catapultVx = t.bounceVx !== undefined ? t.bounceVx : 285;
          p.facing = p.catapultVx < 0 ? -1 : 1;
          t.boingTimer = 0.48;
          this.sound.playCatapultFling();
          this._spawnBurst(t.x + 26, t.y + 8, "#fde047", 18);
          this._spawnBurst(t.x + 36, t.y + 4, "#fb923c", 12);
        } else {
          t.boingTimer = 0.45;
          this.sound.playBoing();
          this._spawnBurst(t.x + t.w / 2, t.y, "#fde047", 16);
        }
      }
    }

    // Laser firing
    if (this.input.fireLaser && p.fireCooldown <= 0) {
      p.fireCooldown = 0.18;
      const boltX = p.facing === 1 ? p.x + p.w + 2 : p.x - 22;
      const boltY = p.y + 18;
      this.lasers.push({
        x: boltX,
        y: boltY,
        w: 22,
        h: 5,
        vx: p.facing * 690,
        color: this.activePilot.laserColor,
        core: this.activePilot.laserCore,
        life: 0.95,
      });
      this.sound.playLaser();
    }

    // Hazard pits, pop-up ground spikes/fire, mini tornadoes, storm pits, swirling wormholes & 10s erupting lava geysers!
    for (const h of this.hazards) {
      if (h.kind === "tornado") {
        if (
          rectsOverlap(
            p.x + 4,
            p.y + 4,
            p.w - 8,
            p.h - 4,
            h.x + 8,
            h.y + 6,
            Math.max(14, h.w - 16),
            Math.max(16, h.h - 6)
          )
        ) {
          p.catapultVx = 0;
          this.sound.playTornadoZap();
          this._damagePlayer(1, true);
          p.vy = -455;
          return;
        }
        continue;
      }

      if (h.kind === "storm_pit") {
        const boltStriking = h.isErupting && (h.eruptHeight || 0) > 8;
        const boltTopY = boltStriking ? h.y - h.eruptHeight : h.y + 8;
        const boltHitH = boltStriking ? h.h + h.eruptHeight : Math.max(12, h.h - 8);
        const padX = boltStriking ? 10 : 6;
        if (
          rectsOverlap(
            p.x + 4,
            p.y + 6,
            p.w - 8,
            p.h - 6,
            h.x + padX,
            boltTopY,
            Math.max(16, h.w - padX * 2),
            boltHitH
          )
        ) {
          p.catapultVx = 0;
          if (boltStriking) {
            this.sound.playLightningStrike();
          } else {
            this.sound.playTornadoZap();
          }
          this._damagePlayer(1, true);
          return;
        }
        continue;
      }

      if (h.kind === "popup_spikes" || h.kind === "popup_fire") {
        if ((h.extendRatio || 0) > 0.42) {
          const activeH = h.h * h.extendRatio;
          const spikeTopY = h.y + h.h - activeH;
          if (
            rectsOverlap(
              p.x + 4,
              p.y + 4,
              p.w - 8,
              p.h - 4,
              h.x + 6,
              spikeTopY + 4,
              Math.max(16, h.w - 12),
              Math.max(8, activeH - 4)
            )
          ) {
            p.catapultVx = 0;
            this._damagePlayer(1, true);
            return;
          }
        }
        continue;
      }

      if (h.kind === "hole") {
        continue;
      }

      if (h.kind === "wormhole") {
        if (
          rectsOverlap(
            p.x + 4,
            p.y + 6,
            p.w - 8,
            p.h - 6,
            h.x + 10,
            h.y + 16,
            Math.max(16, h.w - 20),
            Math.max(14, h.h - 16)
          )
        ) {
          this._triggerWormholeWarp(h);
          return;
        }
        continue;
      }

      const topY = h.isErupting ? h.y - h.eruptHeight : h.y;
      const hitH = h.isErupting ? h.h + h.eruptHeight : h.h;
      const padX = h.isErupting ? 8 : 0;
      if (rectsOverlap(p.x, p.y, p.w, p.h, h.x + padX, topY, Math.max(16, h.w - padX * 2), hitH)) {
        this._damagePlayer(1, true);
        return;
      }
    }
    if (p.y > this.height + 30) {
      this._damagePlayer(1, true);
    }
  }

  _triggerWormholeWarp(h) {
    const p = this.player;
    const destX = h.warpDestX !== undefined ? h.warpDestX : this.currentLevel.spawn.x;
    const destY = h.warpDestY !== undefined ? h.warpDestY : this.currentLevel.spawn.y;
    this.state = "WORMHOLE_WARP";
    this.wormholeWarpCount = (this.wormholeWarpCount || 0) + 1;
    this.wormholeWarp = {
      timer: 0,
      inDur: 0.28,
      totalDur: 0.58,
      fromX: p.x,
      fromY: p.y,
      holeCenterX: h.x + h.w / 2,
      holeCenterY: h.y + h.h / 2,
      destX,
      destY,
      pilotScale: 1,
      pilotSpin: 0,
      arrivedAtStart: false,
    };
    p.vx = 0;
    p.vy = 0;
    p.jetting = false;
    p.frozenHitsLeft = 0;
    p.timeFreezeTimer = 0;
    this.sound.playWormholeWarp();
    this._spawnBurst(h.x + h.w / 2, h.y + 14, "#22d3ee", 18);
    this._spawnBurst(h.x + h.w / 2, h.y + 20, "#a855f7", 16);
  }

  _updateWormholeWarp(dt) {
    const w = this.wormholeWarp;
    if (!w) {
      this.state = "PLAYING";
      return;
    }
    w.timer += dt;
    this._updateParticles(dt);

    if (w.timer < w.inDur) {
      const u = Math.min(1, w.timer / w.inDur);
      this.player.x = w.fromX + (w.holeCenterX - this.player.w / 2 - w.fromX) * u;
      this.player.y = w.fromY + (w.holeCenterY - this.player.h / 2 - w.fromY) * u;
      w.pilotScale = Math.max(0.14, 1 - u * 0.86);
      w.pilotSpin = u * Math.PI * 3;
      return;
    }

    if (!w.arrivedAtStart) {
      w.arrivedAtStart = true;
      // Reset relentless chaser aliens back behind start so they don't spawn-camp the warped pilot!
      this.enemies.forEach((e) => {
        if (this._isChaserType(e.type) && typeof e.origX === "number") {
          e.x = e.origX;
          e.y = e.origY;
          e.vx = e.speed;
          e.vy = 0;
        }
      });
      this.enemyProjectiles = this.enemyProjectiles.filter((ep) => ep.x > w.holeCenterX);
      // Reset any shaking/fallen platforms before the pit & restore jetpack fuel so start is fresh!
      this.platforms.forEach((plat) => {
        if (plat.collapseAfterSec && plat.x < w.holeCenterX) {
          plat.y = plat.baseY;
          plat.collapseState = "IDLE";
          plat.shakeTimer = 0;
          plat.shakeOffsetX = 0;
          plat.fallVy = 0;
        }
      });
      this.player.fuel = this.player.maxFuel;
      this.exitWormhole = {
        x: w.destX + this.player.w / 2 - 36,
        y: w.destY - 48,
        w: 72,
        h: 48,
        life: 0.55,
        maxLife: 0.55,
      };
      this._spawnBurst(w.destX + this.player.w / 2, w.destY - 18, "#22d3ee", 18);
      this._spawnBurst(w.destX + this.player.w / 2, w.destY - 12, "#f472b6", 14);
      this.ui.showToast("🌀 WORMHOLE! Warped back to the start!", 2400);
    }

    const u2 = Math.min(1, (w.timer - w.inDur) / (w.totalDur - w.inDur));
    const maxCam = Math.max(0, this.currentLevel.width - this.width);
    const destCam = Math.max(0, Math.min(maxCam, w.destX - this.width * 0.32));
    this.cameraX += (destCam - this.cameraX) * Math.min(1, dt * 12);
    if (u2 > 0.65) this.cameraX = destCam;

    this.player.x = w.destX;
    this.player.y = w.destY - 26 + 26 * u2 - Math.sin(u2 * Math.PI) * 14;
    this.player.facing = 1;
    w.pilotScale = 0.16 + 0.84 * u2;
    w.pilotSpin = (1 - u2) * Math.PI * 2.5;

    if (w.timer >= w.totalDur) {
      this.player.x = w.destX;
      this.player.y = w.destY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.onGround = true;
      this.player.jetting = false;
      this.player.invulnTimer = Math.max(this.player.invulnTimer, 0.85);
      this.cameraX = destCam;
      this.wormholeWarp = null;
      this.state = "PLAYING";
    }
  }

  _damagePlayer(amount, bounceUp = false) {
    const p = this.player;
    if (p.invulnTimer > 0) return;
    p.hp = Math.max(0, p.hp - amount);
    p.invulnTimer = 1.55;
    this.sound.playPlayerHurt();
    this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#fb7185", 14);

    if (bounceUp) {
      p.vy = -415;
      p.y = Math.min(p.y, this.height - 110);
    }

    if (p.hp <= 0) {
      this.state = "GAME_OVER";
    }
  }

  _updateLasers(dt) {
    for (let i = this.lasers.length - 1; i >= 0; i--) {
      const b = this.lasers[i];
      b.x += b.vx * dt;
      b.life -= dt;
      let hit = false;

      // Hit destructible barriers
      for (const d of this.destructibles) {
        if (d.hp > 0 && rectsOverlap(b.x, b.y, b.w, b.h, d.x, d.y, d.w, d.h)) {
          d.hp -= 1;
          hit = true;
          this.sound.playEnemyHit();
          this._spawnBurst(b.x, b.y, d.color, 10);
          if (d.hp <= 0) {
            this.score += 150;
            this._spawnBurst(d.x + d.w / 2, d.y + d.h / 2, "#fde047", 22);
          }
          break;
        }
      }

      // Hit enemies & Boss!
      if (!hit) {
        for (const e of this.enemies) {
          if (e.hp > 0 && rectsOverlap(b.x, b.y, b.w, b.h, e.x, e.y, e.w, e.h)) {
            hit = true;
            this.sound.playEnemyHit();

            if (this._isChaserType(e.type)) {
              // Knock back the relentless Chaser Alien to buy breathing room!
              e.x -= 58;
              e.hurtTimer = 0.18;
              this._spawnBurst(b.x, b.y, "#ec4899", 12);
            } else {
              e.hp -= 1;
              e.hurtTimer = 0.14;
              this._spawnBurst(b.x, b.y, "#38bdf8", 10);
              if (e.hp <= 0) {
                if (this._isBossType(e.type)) {
                  this.score += 1500;
                  if (this.bossArenaLockX !== null) {
                    this._spawnBurst(this.bossArenaLockX, 260, "#34d399", 24);
                    this._spawnBurst(this.bossArenaLockX, 380, "#fde047", 20);
                    this.bossArenaLockX = null;
                  }
                  this.enemyProjectiles = [];
                  this.sound.playPortalWin();
                  this._spawnBurst(e.x + e.w / 2, e.y + e.h / 2, "#fde047", 42);
                  this._spawnBurst(e.x + e.w / 2, e.y + e.h / 2, "#a855f7", 30);
                  this.ui.showToast(`🎉 ${e.label.toUpperCase()} DEFEATED! Escape Rocket Unlocked!`, 3600);
                } else {
                  this.score += 200;
                  this._spawnBurst(e.x + e.w / 2, e.y + e.h / 2, "#facc15", 24);
                }
              }
            }
            break;
          }
        }
      }

      // Zap floating Poison Bananas mid-air!
      if (!hit && this.floatingBananas && this.floatingBananas.length > 0) {
        for (let k = this.floatingBananas.length - 1; k >= 0; k--) {
          const fb = this.floatingBananas[k];
          if (rectsOverlap(b.x, b.y - 2, b.w, b.h + 4, fb.x, fb.y, fb.w, fb.h)) {
            this.floatingBananas.splice(k, 1);
            hit = true;
            this.score += 50;
            this._spawnBurst(fb.x + fb.w / 2, fb.y + fb.h / 2, "#a3e635", 12);
            break;
          }
        }
      }

      // Zap regular enemy plasma balls, Robot Cannonballs & 2-HP Storm Torpedoes mid-air (Kaligater's Time-Freeze Orb cannot be zapped!)
      if (!hit) {
        for (let j = this.enemyProjectiles.length - 1; j >= 0; j--) {
          const ep = this.enemyProjectiles[j];
          if (ep.kind === "time_freeze_orb") continue;
          const ew = ep.kind === "torpedo" ? 36 : ep.kind === "cannonball" ? 18 : 14;
          const eh = ep.kind === "torpedo" ? 18 : ep.kind === "cannonball" ? 18 : 14;
          if (rectsOverlap(b.x, b.y - 4, b.w, b.h + 8, ep.x - ew / 2, ep.y - eh / 2, ew, eh)) {
            if (ep.kind === "torpedo" && (ep.hp || 2) > 1) {
              ep.hp = (ep.hp || 2) - 1;
              hit = true;
              this._spawnBurst(b.x, ep.y, "#fde047", 7);
              break;
            }
            this.enemyProjectiles.splice(j, 1);
            hit = true;
            this._spawnBurst(ep.x, ep.y, ep.kind === "torpedo" ? "#fb923c" : "#c084fc", ep.kind === "torpedo" ? 14 : 8);
            break;
          }
        }
      }

      // Hit active walls (skip one-way jump-through arena ledges)
      if (!hit) {
        const activeWalls = [
          ...this.platforms.filter((p) => !p.oneWay && p.collapseState !== "FALLING" && p.collapseState !== "GONE"),
          ...this.movingPlatforms,
        ];
        for (const s of activeWalls) {
          if (rectsOverlap(b.x, b.y, b.w, b.h, s.x, s.y, s.w, s.h)) {
            hit = true;
            this._spawnBurst(b.x, b.y, b.color, 5);
            break;
          }
        }
      }

      if (hit || b.life <= 0 || b.x < -100 || b.x > this.currentLevel.width) {
        this.lasers.splice(i, 1);
      }
    }
  }

  _updateEnemies(dt) {
    const p = this.player;
    this.enemies.forEach((e) => {
      if (e.hp <= 0) return;
      if (e.hurtTimer > 0) e.hurtTimer = Math.max(0, e.hurtTimer - dt);

      if (this._isChaserType(e.type)) {
        // Relentlessly chases player from the start until Boss Arena or final vehicle depot!
        const hasBoss = this.enemies.some((x) => this._isBossType(x.type));
        const chaseStopX = hasBoss ? 2080 : this.currentLevel.goal.x - 160;
        if (this.levelTimer > 0.8 && p.x < chaseStopX) {
          const dx = p.x - (e.x + e.w / 2);
          const dy = p.y - 6 - (e.y + e.h / 2);
          const dist = Math.hypot(dx, dy) || 1;
          e.vx = (dx / dist) * e.speed;
          e.vy = (dy / dist) * (e.speed * 0.72);
          e.x += e.vx * dt;
          e.y += e.vy * dt;
        } else if (p.x >= chaseStopX && e.x > chaseStopX - 160) {
          e.x = chaseStopX - 160;
          e.vx = 0;
        }
      } else if (this._isBossType(e.type)) {
        const bossCenterX = e.x + e.w / 2;
        const playerCenterX = p.x + p.w / 2;
        const playerCenterY = p.y + p.h / 2;
        const dxToPlayer = playerCenterX - bossCenterX;
        const dist = Math.abs(dxToPlayer);
        if (e.dodgeCooldown > 0) e.dodgeCooldown = Math.max(0, e.dodgeCooldown - dt);
        if (e.aiCalloutTimer > 0) e.aiCalloutTimer = Math.max(0, e.aiCalloutTimer - dt);

        if (e.jumps) {
          // Smart Jumping Bosses: Snoolo, King Tornadex, Skytitan & Emperor Dooshadon!
          const arenaMinX = e.patrolMinX || 2090;
          const arenaTriggerX = arenaMinX - 5;
          if (p.x >= arenaTriggerX) e.arenaEngaged = true;
          const inArena = Boolean(e.arenaEngaged) || (p.x >= arenaTriggerX && dist < 860);
          const activeMinX = e.arenaEngaged ? arenaMinX : Math.max(arenaMinX, arenaMinX + 350);
          const rage = Math.max(0, Math.min(1, 1 - e.hp / (e.maxHp || 30)));
          const leadX = playerCenterX + p.vx * 0.2;
          const leadY = playerCenterY + p.vy * 0.14;
          e.aimAngle = Math.atan2(leadY - (e.y + 52), leadX - bossCenterX);

          if (e.type === "wind_boss" && inArena) {
            e.galeTimer -= dt;
            if (e.galeTimer <= 0) {
              e.galeTimer = Math.max(2.6, (e.galeInterval || 3.8) * (1 - rage * 0.18));
              e.galeDir = -(e.galeDir || -1);
              e.galeShifts = (e.galeShifts || 0) + 1;
              e.aiCallout = e.galeDir < 0 ? "🌪️ GALE WEST!" : "🌪️ GALE EAST!";
              e.aiCalloutTimer = 1.05;
              if (e.x + e.w > this.cameraX - 60 && e.x < this.cameraX + this.width + 60) {
                this.sound.playGaleShift();
                this._spawnBurst(bossCenterX, e.y + 64, "#38bdf8", 16);
                this._spawnBurst(bossCenterX, e.y + 84, "#fde047", 12);
              }
            }
          }

          if (e.type === "wind_boss" && inArena) {
            e.torpedoTimer = (e.torpedoTimer !== undefined ? e.torpedoTimer : 3.8) - dt;
            if (e.torpedoTimer <= 0 && dist < 980) {
              e.torpedoTimer = Math.max(2.95, (e.torpedoInterval || 3.8) * (1 - rage * 0.16));
              e.torpedoesFired = (e.torpedoesFired || 0) + 1;
              const torpDir = dxToPlayer < 0 ? -1 : 1;
              const torpX = bossCenterX + torpDir * 72;
              const torpY = e.groundY + e.h - 22;
              this.enemyProjectiles.push({
                kind: "torpedo",
                x: torpX,
                y: torpY,
                vx: torpDir * 255,
                vy: 0,
                hp: 2,
                color: "#22d3ee",
                life: 4.5,
              });
              e.aiCallout = "🚀 TORPEDO!";
              e.aiCalloutTimer = 0.95;
              if (e.x + e.w > this.cameraX - 80 && e.x < this.cameraX + this.width + 80) {
                this.sound.playTorpedoLaunch();
                this._spawnBurst(torpX, torpY, "#67e8f9", 12);
                this._spawnBurst(torpX, torpY, "#fde047", 8);
              }
            }
          }

          // Smart Laser-Sense Reflex: leaps right over incoming player laser bolts!
          const incomingLaser =
            e.smartBoss &&
            e.jumpState === "PATROL" &&
            e.dodgeCooldown <= 0 &&
            this.lasers.some(
              (b) =>
                b.y + b.h >= e.y + 20 &&
                b.y <= e.y + e.h - 8 &&
                ((b.vx > 0 && b.x < e.x && e.x - b.x < 185) ||
                  (b.vx < 0 && b.x > e.x + e.w && b.x - (e.x + e.w) < 185))
            );

          if (incomingLaser) {
            e.jumpState = "AIR";
            e.jumpCount = (e.jumpCount || 0) + 1;
            e.laserDodges = (e.laserDodges || 0) + 1;
            e.dodgeCooldown = 3.25;
            e.vy = e.type === "wind_boss" ? -375 : -480;
            e.vx = Math.max(-295, Math.min(295, dxToPlayer * 0.92));
            e.aiCallout = "🦘 LASER DODGE!";
            e.aiCalloutTimer = 0.85;
            this.sound.playBossJump();
            this._spawnBurst(e.x + e.w / 2, e.groundY + e.h - 6, "#fde047", 14);
          } else if (e.jumpState === "CROUCH") {
            e.crouchTimer -= dt;
            if (e.crouchTimer <= 0) {
              e.jumpState = "AIR";
              e.jumpCount = (e.jumpCount || 0) + 1;
              e.vy = e.type === "wind_boss" ? -390 : -535;
              const predictedDx = dxToPlayer + p.vx * 0.32;
              const aimVx = predictedDx / 0.92;
              e.vx = Math.max(-325, Math.min(325, aimVx));
              this.sound.playBossJump();
              this._spawnBurst(e.x + e.w / 2, e.groundY + e.h - 6, "#fb7185", 16);
            }
          } else if (e.jumpState === "AIR") {
            e.vy += 980 * dt;
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            if (e.x < activeMinX) {
              e.x = activeMinX;
              e.vx = Math.abs(e.vx) * 0.55;
            } else if (e.x + e.w > e.patrolMaxX) {
              e.x = e.patrolMaxX - e.w;
              e.vx = -Math.abs(e.vx) * 0.55;
            }
            if (e.y >= e.groundY) {
              e.y = e.groundY;
              e.vy = 0;
              e.jumpState = "PATROL";
              e.jumpTimer = Math.max(1.25, (e.jumpInterval || 1.9) * (1 - rage * 0.22));
              this.sound.playBossSlam();
              this._spawnBurst(e.x + 36, e.groundY + e.h - 4, "#fde047", 14);
              this._spawnBurst(e.x + e.w - 36, e.groundY + e.h - 4, "#fb7185", 14);
              // Smart Boss Slam Shockwave skimming left & right along the floor in final enraged phase!
              if (e.smartBoss && inArena && rage >= 0.68) {
                [-1, 1].forEach((sdir) => {
                  this.enemyProjectiles.push({
                    x: e.x + e.w / 2 + sdir * 68,
                    y: e.groundY + e.h - 14,
                    vx: sdir * 245,
                    vy: 0,
                    color: "#fde047",
                    life: 2.2,
                  });
                });
              }
            }
          } else {
            if (inArena) {
              e.aiTimer -= dt;
              if (e.aiTimer <= 0) {
                if (p.y + p.h < 385) {
                  e.aiMode = "AMBUSH";
                  e.aiTimer = 1.25;
                } else if (e.aiMode === "RUSH") {
                  e.aiMode = dist < 290 ? "FAKEOUT" : "STRAFE";
                  e.aiTimer = e.aiMode === "FAKEOUT" ? 0.44 : 1.1;
                } else {
                  e.aiMode = "RUSH";
                  e.aiTimer = 1.55;
                }
              }

              const chaseDir =
                dxToPlayer < -10 ? -1 : dxToPlayer > 10 ? 1 : e.vx >= 0 ? 1 : -1;
              const smartSpeed = Math.abs(e.speed) * (1.08 + rage * 0.24);
              if (e.aiMode === "FAKEOUT") {
                // Quick feint backward before pouncing right onto the pilot!
                e.vx = -chaseDir * smartSpeed * 0.92;
              } else if (e.aiMode === "STRAFE" && dist < 190) {
                e.vx = -chaseDir * smartSpeed * 0.75;
              } else {
                e.vx = chaseDir * smartSpeed;
              }

              e.jumpTimer -= dt;
              if ((e.jumpTimer <= 0 || (e.aiMode === "AMBUSH" && dist < 240 && e.jumpTimer < 0.9)) && dist < 760) {
                e.jumpState = "CROUCH";
                e.crouchTimer = 0.28;
                e.vx = 0;
              }
            }
            e.x += e.vx * dt;
            if (e.x <= activeMinX) {
              e.x = activeMinX;
              e.vx = Math.abs(e.speed);
            } else if (e.x + e.w >= e.patrolMaxX) {
              e.x = e.patrolMaxX - e.w;
              e.vx = -Math.abs(e.speed);
            }
          }

          // Smart 2D Predictive Aimed Plasma Volley ("aims for you!")
          if (inArena) e.fireTimer -= dt;
          if (inArena && e.fireTimer <= 0 && dist < 850) {
            e.fireTimer = Math.max(1.12, e.fireInterval * (1 - rage * 0.2));
            const originX = bossCenterX + Math.cos(e.aimAngle) * 52;
            const originY = e.y + 54 + Math.sin(e.aimAngle) * 18;
            const shotSpeed = 256;
            const spreads =
              rage >= 0.68 && e.type !== "sky_boss" && e.type !== "doosha_boss"
                ? [-0.21, 0, 0.21]
                : [-0.14, 0.14];
            spreads.forEach((spread) => {
              const ang = e.aimAngle + spread;
              this.enemyProjectiles.push({
                kind: "laser_beam",
                x: originX,
                y: originY,
                vx: Math.cos(ang) * shotSpeed,
                vy: Math.sin(ang) * shotSpeed,
                color:
                  e.type === "wind_boss"
                    ? spread === 0
                      ? "#fef08a"
                      : "#38bdf8"
                    : e.type === "doosha_boss"
                      ? spread === 0
                        ? "#fde047"
                        : spread < 0
                          ? "#ec4899"
                          : "#22d3ee"
                      : e.type === "sky_boss"
                      ? spread === 0
                        ? "#fde047"
                        : "#a855f7"
                      : spread === 0
                        ? "#fde047"
                        : "#fb7185",
                life: 2.9,
              });
            });
            e.aimShotsFired = (e.aimShotsFired || 0) + 1;
            if (e.aiCalloutTimer <= 0) {
              e.aiCallout = "🎯 LOCK-ON!";
              e.aiCalloutTimer = 0.65;
            }
            if (e.x + e.w > this.cameraX - 60 && e.x < this.cameraX + this.width + 60) {
              this.sound.playBossAimShot();
            }
          }
        } else {
          if (p.x >= 2085) e.arenaEngaged = true;
          const inArena = Boolean(e.arenaEngaged) || (p.x >= 2085 && dist < 860);
          const activeMinX = e.arenaEngaged ? e.patrolMinX : Math.max(e.patrolMinX, 2430);
          if (inArena) {
            e.aiTimer -= dt;
            if (e.aiTimer <= 0 && e.aiMode === "PURSUE") {
              e.aiMode = "FULL_SWEEP";
              e.aiTimer = 3.2;
              const sweepDir = dxToPlayer >= 0 ? 1 : -1;
              e.vx = sweepDir * Math.abs(e.speed) * 1.28;
            } else if (e.aiTimer <= 0 && e.aiMode === "FULL_SWEEP") {
              e.aiMode = "PURSUE";
              e.aiTimer = 2.8;
            }
            if (e.aiMode === "PURSUE") {
              const chaseDir =
                dxToPlayer < -8 ? -1 : dxToPlayer > 8 ? 1 : e.vx >= 0 ? 1 : -1;
              e.vx = chaseDir * Math.abs(e.speed) * 1.22;
            }
          }
          e.x += e.vx * dt;
          if (e.x <= activeMinX) {
            e.x = activeMinX;
            e.vx = Math.abs(e.speed) * 1.22;
            if (e.aiMode === "FULL_SWEEP") {
              e.aiMode = "PURSUE";
              e.aiTimer = 2.6;
            }
          } else if (e.x + e.w >= e.patrolMaxX) {
            e.x = e.patrolMaxX - e.w;
            e.vx = -Math.abs(e.speed) * 1.22;
            if (e.aiMode === "FULL_SWEEP") {
              e.aiMode = "PURSUE";
              e.aiTimer = 2.6;
            }
          }

          // Kaligater's Chrono Time-Freeze Orb Attack!
          if (inArena && e.timeFreezeInterval) {
            e.timeFreezeShotTimer -= dt;
            if (e.timeFreezeShotTimer <= 0 && dist < 840) {
              e.timeFreezeShotTimer = e.timeFreezeInterval;
              const originX = bossCenterX;
              const originY = e.y + 34;
              const tdx = playerCenterX - originX;
              const tdy = playerCenterY - originY;
              const tlen = Math.hypot(tdx, tdy) || 1;
              const orbSpeed = 248;
              this.enemyProjectiles.push({
                kind: "time_freeze_orb",
                x: originX,
                y: originY,
                vx: (tdx / tlen) * orbSpeed,
                vy: (tdy / tlen) * orbSpeed,
                color: "#22d3ee",
                life: 3.4,
              });
              this._spawnBurst(originX, originY, "#22d3ee", 12);
            }
          }

          if (inArena) e.fireTimer -= dt;
          if (inArena && e.fireTimer <= 0 && dist < 820) {
            e.fireTimer = e.fireInterval;
            const dir = p.x < e.x + e.w / 2 ? -1 : 1;
            const originX = e.x + e.w / 2 + dir * 48;
            const originY = e.y + 42;
            const aimAng = Math.atan2(playerCenterY - originY, playerCenterX - originX);
            [-0.18, 0.18].forEach((off) => {
              this.enemyProjectiles.push({
                x: originX,
                y: originY,
                vx: Math.cos(aimAng + off) * 242,
                vy: Math.sin(aimAng + off) * 242,
                color: "#a855f7",
                life: 2.8,
              });
            });
          }
        }

        e.minXReached = Math.min(e.minXReached, e.x);
        e.maxXReached = Math.max(e.maxXReached, e.x + e.w);
      } else if (this._isShooterType(e.type)) {
        const outsideLockedBossArena =
          this.bossArenaLockX !== null &&
          this.isBossAlive() &&
          p.x >= this.bossArenaLockX &&
          e.x + e.w <= this.bossArenaLockX;
        if (e.type === "flying_robot_guard" || e.type === "storm_hawk") {
          e.x += e.vx * dt;
          if (e.patrolMinX !== undefined && e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed || 80);
          } else if (e.patrolMaxX !== undefined && e.x + e.w >= e.patrolMaxX) {
            e.x = e.patrolMaxX - e.w;
            e.vx = -Math.abs(e.speed || 80);
          }
          e.y = e.origY + Math.sin(this.levelTimer * 3.6 + e.origX * 0.02) * 7;

          e.fireTimer -= dt;
          const cx = e.x + e.w / 2;
          const cy = e.type === "storm_hawk" ? e.y + 34 : e.y + 40;
          const dx = p.x + p.w / 2 - cx;
          const dy = p.y + p.h / 2 - cy;
          const dist = Math.abs(dx);
          if (!outsideLockedBossArena && e.fireTimer <= 0 && dist < 560) {
            e.fireTimer = e.fireInterval || 2.5;
            const len = Math.hypot(dx, dy) || 1;
            const speed = 242;
            const ux = dx / len;
            const uy = dy / len;
            this.enemyProjectiles.push({
              kind: "laser_beam",
              x: cx + ux * 18,
              y: cy + uy * 18,
              vx: ux * speed,
              vy: uy * speed,
              color: e.type === "storm_hawk" ? "#38bdf8" : "#f43f5e",
              life: 2.6,
            });
            if (e.x + e.w > this.cameraX - 40 && e.x < this.cameraX + this.width + 40) {
              this.sound.playRobotLaser();
            }
          }
        } else if (e.type === "frost_bellows") {
          e.x += e.vx * dt;
          if (e.patrolMinX !== undefined && e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed || 76);
          } else if (e.patrolMaxX !== undefined && e.x + e.w >= e.patrolMaxX) {
            e.x = e.patrolMaxX - e.w;
            e.vx = -Math.abs(e.speed || 76);
          }
          e.fireTimer -= dt;
          const dist = Math.abs(p.x + p.w / 2 - (e.x + e.w / 2));
          if (!outsideLockedBossArena && e.fireTimer <= 0 && dist < 490) {
            e.fireTimer = e.fireInterval || 2.95;
            const dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
            const spawnX = dir < 0 ? e.x - 6 : e.x + e.w + 6;
            const spawnY = e.y + 30;
            this.enemyProjectiles.push({
              kind: "frost_ring",
              x: spawnX,
              y: spawnY,
              vx: dir * 216,
              vy: 0,
              color: "#67e8f9",
              life: 2.35,
            });
            this.frostRingsFired = (this.frostRingsFired || 0) + 1;
            if (e.x + e.w > this.cameraX - 40 && e.x < this.cameraX + this.width + 40) {
              this.sound.playFrostPuff();
              this._spawnBurst(spawnX, spawnY, "#e0f2fe", 6);
            }
          }
        } else if (
          e.type === "sky_bean_blaster" ||
          e.type === "sky_horn_maw" ||
          e.type === "magma_wing"
        ) {
          e.x += e.vx * dt;
          if (e.patrolMinX !== undefined && e.x <= e.patrolMinX) {
            e.x = e.patrolMinX;
            e.vx = Math.abs(e.speed || 76);
          } else if (e.patrolMaxX !== undefined && e.x + e.w >= e.patrolMaxX) {
            e.x = e.patrolMaxX - e.w;
            e.vx = -Math.abs(e.speed || 76);
          }
          if (e.type === "magma_wing" || (e.type === "sky_horn_maw" && !e.fireInterval)) {
            e.y = e.origY + Math.sin(this.levelTimer * 4.2 + e.origX * 0.03) * 8;
          }
          if (e.fireInterval) {
            e.fireTimer -= dt;
            const dist = Math.abs(p.x + p.w / 2 - (e.x + e.w / 2));
            if (!outsideLockedBossArena && e.fireTimer <= 0 && dist < 500) {
              e.fireTimer = e.fireInterval;
              const dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
              const spawnX = dir < 0 ? e.x - 4 : e.x + e.w + 4;
              const spawnY = e.type === "sky_bean_blaster" ? e.y + 16 : e.y + 28;
              this.enemyProjectiles.push({
                kind: e.type === "magma_wing" ? "plasma" : "laser_beam",
                x: spawnX,
                y: spawnY,
                vx: dir * (e.type === "magma_wing" ? 225 : 232),
                vy: 0,
                color:
                  e.type === "magma_wing"
                    ? "#fb923c"
                    : e.type === "sky_bean_blaster"
                      ? "#facc15"
                      : "#ec4899",
                life: 2.4,
              });
              if (e.x + e.w > this.cameraX - 40 && e.x < this.cameraX + this.width + 40) {
                this.sound.playRobotLaser();
              }
            }
          }
        } else if (e.type === "robot_cannon") {
          if (e.recoilTimer > 0) {
            e.recoilTimer = Math.max(0, e.recoilTimer - dt);
          }
          e.fireTimer -= dt;
          const dist = Math.abs(p.x + p.w / 2 - (e.x + e.w / 2));
          if (!outsideLockedBossArena && e.fireTimer <= 0 && dist < 560) {
            e.fireTimer = e.fireInterval || 2.35;
            e.recoilTimer = 0.24;
            const dir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
            const spawnX = dir < 0 ? e.x - 4 : e.x + e.w + 4;
            const spawnY = e.y + 21;
            this.enemyProjectiles.push({
              kind: "cannonball",
              x: spawnX,
              y: spawnY,
              vx: dir * 238,
              vy: 0,
              color: "#f97316",
              life: 2.5,
            });
            this.cannonballsFired = (this.cannonballsFired || 0) + 1;
            if (e.x + e.w > this.cameraX - 40 && e.x < this.cameraX + this.width + 40) {
              this.sound.playCannonBoom();
              this._spawnBurst(spawnX, spawnY, "#fde047", 8);
              this._spawnBurst(spawnX, spawnY, "#cbd5e1", 6);
            }
          }
        } else {
          e.fireTimer -= dt;
          const dist = Math.abs(p.x - e.x);
          if (e.fireTimer <= 0 && dist < 540) {
            e.fireTimer = e.fireInterval;
            const dir = p.x < e.x ? -1 : 1;
            const shotColor = e.type === "squid_floater" ? "#22d3ee" : "#fb923c";
            this.enemyProjectiles.push({
              x: dir < 0 ? e.x - 4 : e.x + e.w + 4,
              y: e.y + e.h * 0.55,
              vx: dir * 240,
              vy: 0,
              color: shotColor,
              life: 2.4,
            });
          }
        }
      } else {
        e.x += e.vx * dt;
        if (e.x <= e.patrolMinX) {
          e.x = e.patrolMinX;
          e.vx = Math.abs(e.speed);
        } else if (e.x + e.w >= e.patrolMaxX) {
          e.x = e.patrolMaxX - e.w;
          e.vx = -Math.abs(e.speed);
        }
        if (
          e.type === "aero_spinner" ||
          e.type === "xwing_tripod" ||
          e.type === "cross_dart" ||
          e.type === "sky_tri_prism"
        ) {
          e.y = e.origY + Math.sin(this.levelTimer * 4.4 + e.origX * 0.03) * 8;
        }
      }

      const inset = this._isBossType(e.type) ? 18 : 4;
      if (
        rectsOverlap(
          p.x + 3,
          p.y + 3,
          p.w - 6,
          p.h - 6,
          e.x + inset,
          e.y + inset,
          e.w - inset * 2,
          e.h - inset * 2
        )
      ) {
        const wasInvuln = p.invulnTimer > 0;
        this._damagePlayer(1, false);
        if (!wasInvuln && this._isBossType(e.type)) {
          if (p.timeFreezeTimer > 0) {
            p.timeFreezeTimer = 0;
            p.timeFreezeImmuneTimer = 2.6;
          }
          const pushDir = p.x + p.w / 2 < e.x + e.w / 2 ? -1 : 1;
          p.vx = pushDir * 240;
          p.vy = -195;
          const minKnockbackX =
            this.bossArenaLockX !== null && this.isBossAlive() ? this.bossArenaLockX : 0;
          p.x = Math.max(minKnockbackX, Math.min(this.currentLevel.width - p.w, p.x + pushDir * 18));
        }
      }
    });
  }

  _updateEnemyProjectiles(dt) {
    const p = this.player;
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx * dt;
      ep.y += (ep.vy || 0) * dt;
      ep.life -= dt;

      const hitRadius = ep.kind === "time_freeze_orb" ? 10 : ep.kind === "torpedo" ? 9 : 6;
      if (
        rectsOverlap(
          p.x + 3,
          p.y + 3,
          p.w - 6,
          p.h - 6,
          ep.x - hitRadius,
          ep.y - hitRadius,
          hitRadius * 2,
          hitRadius * 2
        )
      ) {
        this.enemyProjectiles.splice(i, 1);
        if (ep.kind === "time_freeze_orb") {
          if (p.timeFreezeTimer <= 0 && p.timeFreezeImmuneTimer <= 0) {
            p.timeFreezeTimer = 1.85;
            p.vx = 0;
            p.vy = 0;
            p.catapultVx = 0;
            p.jetting = false;
            this.timeFreezeCount = (this.timeFreezeCount || 0) + 1;
            this.sound.playTimeFreeze();
            this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#22d3ee", 20);
            this._spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#a855f7", 14);
            this.ui.showToast("⏰ KALIGATER FROZE YOU IN TIME!", 1800);
          }
        } else {
          this._damagePlayer(1, false);
        }
        continue;
      }

      const blocked = this.platforms.some(
        (s) =>
          s.h >= 40 &&
          s.collapseState !== "FALLING" &&
          s.collapseState !== "GONE" &&
          rectsOverlap(ep.x - 5, ep.y - 5, 10, 10, s.x, s.y, s.w, s.h)
      );
      if (blocked || ep.life <= 0) {
        this.enemyProjectiles.splice(i, 1);
      }
    }
  }

  _updateGemPods(dt) {
    const p = this.player;
    (this.gemPods || []).forEach((gp) => {
      if (!gp.isOpened) {
        const plat = gp.platformId
          ? this.platforms.find((s) => s.id === gp.platformId)
          : null;
        const onPodPlatform = plat
          ? p.x + p.w > plat.x + 2 &&
            p.x < plat.x + plat.w - 2 &&
            Math.abs(p.y + p.h - plat.y) <= 10 &&
            p.vy >= -20
          : rectsOverlap(p.x, p.y, p.w, p.h, gp.x - 14, gp.y - 10, gp.w + 28, gp.h + 18);
        if (onPodPlatform) {
          gp.isOpened = true;
          this.sound.playPodOpen();
          this._spawnBurst(gp.x + gp.w / 2, gp.y + 14, "#fde047", 20);
          this._spawnBurst(gp.x + gp.w / 2, gp.y + 14, "#38bdf8", 14);
        }
      }
      if (gp.isOpened) {
        gp.openProgress = Math.min(1, (gp.openProgress || 0) + dt * 3.8);
        if (gp.openProgress >= 0.42 && !gp.gemSpawned) {
          gp.gemSpawned = true;
          this.pickups.push({
            id: `${gp.id}-gem`,
            kind: "jetpack_gem",
            label: "Extra-Jetpack Power Gem",
            x: gp.x + gp.w / 2 - 16,
            y: gp.y - 34,
            w: 32,
            h: 32,
            collected: false,
            respawnTimer: 0,
          });
          this._spawnBurst(gp.x + gp.w / 2, gp.y - 18, "#fde047", 18);
        }
      }
    });
  }

  _updatePickups(dt) {
    const p = this.player;
    this.pickups.forEach((c) => {
      if (c.collected) {
        if (c.kind === "fuel" && c.respawnSec) {
          c.respawnTimer -= dt;
          if (c.respawnTimer <= 0) {
            c.collected = false;
            this._spawnBurst(c.x + 14, c.y + 14, "#38bdf8", 10);
          }
        }
        return;
      }
      if (rectsOverlap(p.x, p.y, p.w, p.h, c.x, c.y, c.w, c.h)) {
        c.collected = true;
        if (c.kind === "jetpack_gem") {
          this.extraJetpackUnlocked = true;
          if (this.isExtraJetpackActive()) {
            p.maxFuel = 70;
            p.fuel = 70;
          }
          this.score += 500;
          this.sound.playPowerGem();
          this._spawnBurst(c.x + 16, c.y + 16, "#fde047", 24);
          this._spawnBurst(c.x + 16, c.y + 16, "#ec4899", 18);
          this.ui.showToast(
            "💎⚡ EXTRA JETPACK GEM UNLOCKED! 2X Super Jetpack ready on Planet Skyshymy!",
            3200
          );
        } else if (c.kind === "crystal") {
          this.score += 100;
          this.sound.playCrystal();
          this._spawnBurst(c.x + 13, c.y + 13, "#fde047", 14);
        } else if (c.kind === "fuel") {
          p.fuel = p.maxFuel;
          c.respawnTimer = c.respawnSec || 7;
          this.score += 50;
          this.sound.playFuel();
          this._spawnBurst(c.x + 14, c.y + 14, "#34d399", 14);
        }
      }
    });
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  _spawnBurst(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 50 + Math.random() * 140;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0.25 + Math.random() * 0.22,
        maxLife: 0.47,
        size: 2.5 + Math.random() * 3,
        color,
      });
    }
  }

  _updatePlanetIntro(dt) {
    this.planetIntroTimer = (this.planetIntroTimer || 0) + dt;
    this._updateParticles(dt);

    if (this.planetIntroTimer >= 1.25 && !this.planetIntroZapPlayed) {
      this.planetIntroZapPlayed = true;
      if (this.planetIntroKind === "earth_meteor") {
        this.sound.playEarthExplosion();
        this._spawnBurst(255, 205, "#fde047", 30);
        this._spawnBurst(255, 205, "#fb923c", 24);
        this._spawnBurst(255, 205, "#22c55e", 18);
        this._spawnBurst(255, 205, "#38bdf8", 16);
      } else {
        this.sound.playJetpackDestroyed();
        this.sound.playRocketCrash();
        this._spawnBurst(268, 258, "#fde047", 28);
        this._spawnBurst(268, 258, "#fb923c", 22);
        this._spawnBurst(268, 258, "#f43f5e", 18);
        this._spawnBurst(268, 258, "#38bdf8", 14);
      }
    }

    if (
      (this.planetIntroTimer > 0.35 && this.input.wasPressed("Enter", "Space")) ||
      this.planetIntroTimer >= (this.planetIntroDur || 4.2)
    ) {
      this.beginLevelWithRoverArrival(this.currentLevelIndex);
    }
  }

  _updateRoverArrival(dt) {
    this.roverArrivalTimer += dt;
    this._updateParticles(dt);

    const r = this.arrivalRover;
    if (!r) {
      this.state = "PLAYING";
      return;
    }

    const driveDur = 0.85;
    const totalDur = 1.35;

    if (this.roverArrivalTimer < driveDur) {
      const u = Math.min(1, this.roverArrivalTimer / driveDur);
      const eased = 1 - Math.pow(1 - u, 2.5);
      r.x = r.startX + (r.parkedX - r.startX) * eased;
      if (r.startY !== undefined && r.parkedY !== undefined) {
        r.y = r.startY + (r.parkedY - r.startY) * eased;
      }
      r.wheelSpin = r.x - r.startX;
      r.pilotInside = true;
      r.isDriving = true;

      if (r.vehicle === "sky_fall") {
        this.particles.push({
          x: r.x + 56 + (Math.random() - 0.5) * 16,
          y: r.y + 18,
          vx: (Math.random() - 0.5) * 35,
          vy: -55 - Math.random() * 55,
          life: 0.34,
          maxLife: 0.34,
          size: 4 + Math.random() * 3.5,
          color: Math.random() < 0.5 ? "#fde047" : "#38bdf8",
        });
        if (u >= 0.84 && !r.crashPlayed) {
          r.crashPlayed = true;
          this.sound.playRocketCrash();
          this._spawnBurst(r.parkedX + 58, (r.parkedY ?? r.y) + r.h - 4, "#38bdf8", 22);
          this._spawnBurst(r.parkedX + 58, (r.parkedY ?? r.y) + r.h - 4, "#fde047", 16);
        }
      } else if (r.vehicle === "crash_rocket") {
        this.particles.push({
          x: r.x + 22 + (Math.random() - 0.5) * 12,
          y: r.y + 26 + (Math.random() - 0.5) * 10,
          vx: -55 - Math.random() * 65,
          vy: -35 - Math.random() * 45,
          life: 0.44,
          maxLife: 0.44,
          size: 5 + Math.random() * 4.5,
          color: Math.random() < 0.55 ? "#94a3b8" : Math.random() < 0.5 ? "#fb923c" : "#fde047",
        });
        if (u >= 0.84 && !r.crashPlayed) {
          r.crashPlayed = true;
          this.sound.playRocketCrash();
          this._spawnBurst(r.parkedX + 58, (r.parkedY ?? r.y) + r.h - 8, "#fb923c", 22);
          this._spawnBurst(r.parkedX + 58, (r.parkedY ?? r.y) + r.h - 8, "#fde047", 14);
        }
      } else if (r.x + 24 > -8) {
        this.particles.push({
          x: r.x + 18 + (Math.random() - 0.5) * 10,
          y: r.y + r.h - 4 - Math.random() * 8,
          vx: -35 - Math.random() * 65,
          vy: -10 - Math.random() * 28,
          life: 0.42,
          maxLife: 0.42,
          size: 4.5 + Math.random() * 4,
          color: Math.random() < 0.7 ? "#cbd5e1" : "#fde047",
        });
      }
      return;
    }

    // Vehicle / Crashed Rocket has landed; Pilot hops out onto the course!
    r.x = r.parkedX;
    if (r.parkedY !== undefined) {
      r.y = r.parkedY;
    }
    r.wheelSpin = r.parkedX - r.startX;
    r.pilotInside = false;
    r.isDriving = false;

    if (!r.hopTriggered) {
      r.hopTriggered = true;
      this.sound.playRoverHopOut();
      this._spawnBurst(r.parkedX + 74, r.y + 28, "#fde047", 14);
    }

    const fromX = r.parkedX + 64;
    const fromY = r.y + 16;
    const toX = this.currentLevel.spawn.x;
    const toY = r.y + r.h - this.player.h;
    const hopU = Math.min(1, (this.roverArrivalTimer - driveDur) / (totalDur - driveDur));

    this.player.x = fromX + (toX - fromX) * hopU;
    this.player.y = fromY + (toY - fromY) * hopU - Math.sin(hopU * Math.PI) * 34;
    this.player.facing = 1;
    this.player.jetting = hopU < 0.65;

    if (this.roverArrivalTimer >= totalDur) {
      this.player.x = toX;
      this.player.y = toY;
      this.player.vx = 0;
      this.player.vy = 0;
      this.player.onGround = true;
      this.player.jetting = false;
      this.state = "PLAYING";
    }
  }

  _checkGoal() {
    if (this.isBossAlive()) return;
    const g = this.currentLevel.goal;
    const p = this.player;
    if (g && rectsOverlap(p.x, p.y, p.w, p.h, g.x, g.y, g.w, g.h)) {
      this.state = "ROCKET_LIFTOFF";
      this.rocketLaunchTimer = 0;
      this.rocketLaunchOffsetY = 0;
      this.roverDriveOffsetX = 0;
      this.score += 500;
      if (
        g.vehicle === "mars_rover" ||
        g.vehicle === "mars_bike" ||
        g.vehicle === "wind_skimmer" ||
        g.vehicle === "sky_taxi" ||
        g.vehicle === "doosha_cruiser"
      ) {
        this.sound.playRoverDrive();
      } else {
        this.sound.playRocketLaunch();
      }
      this._spawnBurst(g.x + g.w / 2, g.y + g.h - 20, "#fde047", 24);
    }
  }

  _updateRocketLiftoff(dt) {
    this.rocketLaunchTimer += dt;
    this._updateParticles(dt);

    const g = this.currentLevel.goal;
    const isMarsRover = Boolean(
      g &&
        (g.vehicle === "mars_rover" ||
          g.vehicle === "mars_bike" ||
          g.vehicle === "wind_skimmer" ||
          g.vehicle === "sky_taxi" ||
          g.vehicle === "doosha_cruiser")
    );

    if (g && isMarsRover) {
      const maxCam = Math.max(0, this.currentLevel.width - this.width);
      const targetCam = Math.max(0, Math.min(maxCam, g.x - this.width * 0.62));
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 6);

      // 0.0s..0.55s: Pilot hops inside cab & waves while Rover revs; 0.55s+: DRIVE OFF to the right!
      if (this.rocketLaunchTimer > 0.55) {
        const t = this.rocketLaunchTimer - 0.55;
        this.roverDriveOffsetX = 115 * t + 260 * t * t;
      }

      const rearWheelX = g.x + this.roverDriveOffsetX + 16;
      const groundY = g.y + g.h - 4;
      if (rearWheelX < this.cameraX + this.width + 60) {
        for (let i = 0; i < 2; i++) {
          const isDust = i === 0 || this.rocketLaunchTimer <= 0.55;
          this.particles.push({
            x: rearWheelX + (Math.random() - 0.5) * 14,
            y: groundY - Math.random() * 10,
            vx: -45 - Math.random() * 95,
            vy: -12 - Math.random() * 38,
            life: isDust ? 0.48 : 0.28,
            maxLife: isDust ? 0.48 : 0.28,
            size: isDust ? 5 + Math.random() * 4.5 : 3 + Math.random() * 2.5,
            color: isDust ? "#cbd5e1" : Math.random() < 0.5 ? "#f97316" : "#fde047",
          });
        }
      }

      if (this.rocketLaunchTimer >= 2.55) {
        this.state = "LEVEL_COMPLETE";
        this.sound.playPortalWin();
      }
      return;
    }

    if (g) {
      // Smoothly frame the Escape Rocket so players clearly see themselves waving out the window!
      const maxCam = Math.max(0, this.currentLevel.width - this.width);
      const targetCam = Math.max(0, Math.min(maxCam, g.x - this.width * 0.62));
      this.cameraX += (targetCam - this.cameraX) * Math.min(1, dt * 6);

      // 0.0s..0.65s: Pilot climbs in & waves from window while engine ignites; 0.65s+: BLAST OFF into the sky!
      if (this.rocketLaunchTimer > 0.65) {
        const t = this.rocketLaunchTimer - 0.65;
        this.rocketLaunchOffsetY = 95 * t + 280 * t * t;
      }

      const nozzleX = g.x + g.w / 2;
      const nozzleY = g.y + g.h - 6 - this.rocketLaunchOffsetY;
      if (nozzleY > -60) {
        for (let i = 0; i < 3; i++) {
          const isSmoke = i === 0;
          this.particles.push({
            x: nozzleX + (Math.random() - 0.5) * 24,
            y: Math.min(g.y + g.h - 4, nozzleY + 6),
            vx: (Math.random() - 0.5) * (isSmoke ? 95 : 55),
            vy: isSmoke ? 35 + Math.random() * 55 : 130 + Math.random() * 110,
            life: isSmoke ? 0.55 : 0.32,
            maxLife: isSmoke ? 0.55 : 0.32,
            size: isSmoke ? 6 + Math.random() * 5 : 3.5 + Math.random() * 3.5,
            color: isSmoke ? "#e2e8f0" : Math.random() < 0.5 ? "#f97316" : "#fde047",
          });
        }
      }
    }

    if (this.rocketLaunchTimer >= 2.75) {
      this.state = "LEVEL_COMPLETE";
      this.sound.playPortalWin();
    }
  }

  renderSceneOnly(ctx) {
    if (this.state === "SELECT_PILOT") {
      this._renderPilotSelect(ctx);
      return;
    }

    if (this.state === "PLANET_INTRO") {
      this._renderPlanetIntro(ctx);
      return;
    }

    this._renderBackdrop(ctx);
    ctx.save();
    ctx.translate(-this.cameraX, 0);

    this._renderSigns(ctx);
    this._renderSquishHallBackdrops(ctx);
    this._renderPitHazards(ctx);
    this._renderPlatforms(ctx);
    this._renderWindTunnels(ctx);
    this._renderSquishHallForegrounds(ctx);
    this._renderSurfaceHazards(ctx);
    this._renderBossArenaLock(ctx);
    this._renderTrampolines(ctx);
    this._renderDestructibles(ctx);
    this._renderIceBuckets(ctx);
    this._renderBalloonAnchors(ctx);
    this._renderFloatingBananas(ctx);
    this._renderArrivalRover(ctx);
    this._renderExitWormhole(ctx);
    this._renderGoalPortal(ctx);
    this._renderPickups(ctx);
    this._renderEnemies(ctx);
    this._renderLasers(ctx);
    this._renderParticles(ctx);

    // Draw Pilot on ground/air (hidden while inside Arrival Mars Rover or Escape Vehicle!)
    const hiddenInArrivalRover =
      this.state === "ROVER_ARRIVAL" && this.arrivalRover && this.arrivalRover.pilotInside;
    if (
      !hiddenInArrivalRover &&
      this.state !== "ROCKET_LIFTOFF" &&
      this.state !== "LEVEL_COMPLETE"
    ) {
      const hurtFlash = this.player.invulnTimer > 0 && Math.floor(this.timeSec * 16) % 2 === 0;
      if (this.state === "WORMHOLE_WARP" && this.wormholeWarp) {
        const sc = this.wormholeWarp.pilotScale || 1;
        const pcx = this.player.x + this.player.w / 2;
        const pcy = this.player.y + this.player.h / 2;
        ctx.save();
        ctx.translate(pcx, pcy);
        ctx.rotate(this.wormholeWarp.pilotSpin || 0);
        drawPilotSprite(ctx, {
          x: -(this.player.w * sc) / 2,
          y: -(this.player.h * sc) / 2,
          w: this.player.w,
          h: this.player.h,
          facing: this.player.facing,
          pilot: this.activePilot,
          jetting: false,
          walkPhase: 0,
          hurtFlash: false,
          scale: sc,
        });
        ctx.restore();
      } else {
        if (this.isSlipperyFloorActive() && this.player.onGround && Math.abs(this.player.vx) > 26) {
          drawPilotIceSlideTrail(ctx, {
            x: this.player.x,
            y: this.player.y,
            w: this.player.w,
            h: this.player.h,
            vx: this.player.vx,
            isCoasting: Boolean(this.player.isSliding),
            timeSec: this.timeSec,
          });
        }
        drawPilotSprite(ctx, {
          x: this.player.x,
          y: this.player.y,
          w: this.player.w,
          h: this.player.h,
          facing: this.player.facing,
          pilot: this.activePilot,
          jetting: this.player.jetting,
          jetpackDestroyed: this.isJetpackDisabled(),
          extraJetpack: this.isExtraJetpackActive(),
          walkPhase: this.player.walkPhase,
          hurtFlash,
        });
        if (this.player.frozenHitsLeft > 0) {
          if (this.player.frozenStyle === "ice_cream") {
            drawIceCreamMound(ctx, {
              x: this.player.x,
              y: this.player.y,
              w: this.player.w,
              h: this.player.h,
              hitsLeft: this.player.frozenHitsLeft,
              shakeTimer: this.player.freezeShakeTimer,
              timeSec: this.timeSec,
            });
          } else {
            drawFrozenIceBlock(ctx, {
              x: this.player.x,
              y: this.player.y,
              w: this.player.w,
              h: this.player.h,
              hitsLeft: this.player.frozenHitsLeft,
              shakeTimer: this.player.freezeShakeTimer,
              timeSec: this.timeSec,
            });
          }
        }
        if (this.player.timeFreezeTimer > 0) {
          drawTimeFreezeBubble(ctx, {
            x: this.player.x,
            y: this.player.y,
            w: this.player.w,
            h: this.player.h,
            timeLeft: this.player.timeFreezeTimer,
            timeSec: this.timeSec,
          });
        }
        if ((this.player.poisonTimer || 0) > 0) {
          drawPilotPoisonAura(ctx, {
            x: this.player.x,
            y: this.player.y,
            w: this.player.w,
            h: this.player.h,
            timeSec: this.timeSec,
          });
        }
      }
    }

    ctx.restore();

    this._renderHud(ctx);

    if (this.state === "LEVEL_COMPLETE") {
      this._renderEndBanner(ctx, true);
    } else if (this.state === "GAME_OVER") {
      this._renderEndBanner(ctx, false);
    }
  }

  render() {
    this.renderSceneOnly(this.ctx);
  }

  _renderPlanetIntro(ctx) {
    const t = this.planetIntroTimer || 0;
    const p = this.activePilot;

    if (this.planetIntroKind === "earth_meteor") {
      drawEarthMeteorIntro(ctx, {
        width: this.width,
        height: this.height,
        t,
        pilot: p,
        stars: this.stars,
        timeSec: this.timeSec,
      });
      this._renderParticles(ctx);
      return;
    }

    // 1. Stormy Planet Micross Sky & Wind Ribbons
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, "#05192d");
    grad.addColorStop(0.6, "#0c4a6e");
    grad.addColorStop(1, "#0284c7");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
    this.stars.forEach((s) => {
      ctx.fillRect(s.x % this.width, s.y * 0.75, s.size, s.size);
    });

    ctx.save();
    ctx.strokeStyle = "rgba(186, 230, 253, 0.34)";
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 10; i++) {
      const rx = ((i * 130 - t * 240) % (this.width + 180) + (this.width + 180)) % (this.width + 180) - 90;
      const ry = 85 + (i * 34) % 280;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.quadraticCurveTo(rx + 32, ry - 6, rx + 64, ry + 1);
      ctx.stroke();
    }
    ctx.restore();

    // Frost-glazed Skyport landing deck at bottom
    const deckY = 432;
    ctx.fillStyle = "#0f2942";
    ctx.fillRect(0, deckY, this.width, this.height - deckY);
    drawSlipperyIceSheen(ctx, { x: 0, y: deckY, w: this.width, h: 40, timeSec: this.timeSec });

    let pilotX = 270;
    let pilotY = 232;
    let bossX = 565;
    let bossY = 128;
    const zapped = t >= 1.25;

    if (t < 1.25) {
      // Act 1: Pilot flies in inside their Escape Rocket while 7-Eyed Big Boss swoops in!
      const u = t / 1.25;
      const ease = 1 - Math.pow(1 - u, 2.2);
      pilotX = 70 + ease * 200;
      pilotY = 236 + Math.sin(t * 7) * 9;
      bossX = 885 - ease * 320;
      bossY = 124 + Math.cos(t * 5) * 8;
    } else if (t < 2.35) {
      // Act 2: KABOOM!! Big Boss blasts BOTH the Escape Rocket AND the Pilot's Jetpack!
      const u = (t - 1.25) / 1.1;
      pilotX = 270 - Math.sin(u * Math.PI) * 14;
      pilotY = 236 + u * 116;
      bossX = 565 + Math.sin(t * 18) * 4;
      bossY = 124;
    } else {
      // Act 3: Pilot lands safely on icy Skyport WITHOUT jetpack while Rocket crash-lands & Big Boss retreats!
      const u = Math.min(1, (t - 2.35) / 1.55);
      pilotX = 270;
      pilotY = Math.min(deckY - 79, 352 + u * 40);
      bossX = 565 + u * 430;
      bossY = 124 - u * 48;
    }

    if (bossX < this.width + 60) {
      const aimToPack = Math.atan2(pilotY + 26 - (bossY + 86), pilotX + 8 - (bossX + 93));
      drawTornadexBoss(ctx, {
        x: bossX,
        y: bossY,
        w: 186,
        h: 172,
        facing: -1,
        aimAngle: aimToPack,
        galeDir: -1,
        aiCallout: !zapped ? "👁️ TARGET: ROCKET & PACK!" : "😈 NO ROCKET OR JETPACK!",
        timeSec: this.timeSec,
        hurtFlash: false,
        jumpState: "PATROL",
      });
    }

    // Draw Escape Rocket: intact with Pilot inside in Act 1, then smoking & crash-diving after Big Boss zaps it!
    if (!zapped) {
      drawCrashedRocket(ctx, {
        x: pilotX - 44,
        y: pilotY - 12,
        w: 108,
        h: 76,
        pilotInside: p,
        intactFlight: true,
        isDriving: true,
        tiltRad: Math.PI * 0.48,
        timeSec: this.timeSec,
      });
    } else {
      const crashU = Math.min(1, (t - 1.25) / 1.35);
      const crashedParked = crashU >= 1;
      const rx = 226 - crashU * 168;
      const ry = 224 + crashU * (deckY - 76 - 224);
      drawCrashedRocket(ctx, {
        x: rx,
        y: ry,
        w: 108,
        h: 76,
        pilotInside: null,
        intactFlight: false,
        isDriving: !crashedParked,
        tiltRad: crashedParked ? Math.PI * 0.63 : Math.PI * 0.62 + Math.sin(t * 24) * 0.08,
        timeSec: this.timeSec,
      });
    }

    // Act 2 Lightning Zap Beam from Big Boss's front eye straight into Pilot's Rocket & Jetpack!
    if (t >= 1.2 && t <= 1.85) {
      const beamStartX = bossX + 34;
      const beamStartY = bossY + 92;
      const beamEndX = pilotX + 6;
      const beamEndY = pilotY + 30;
      ctx.save();
      [
        ["#0f172a", 13],
        ["#a855f7", 9],
        ["#fde047", 5],
        ["#ffffff", 2.2],
      ].forEach(([col, lw]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        const steps = 6;
        for (let s = 0; s <= steps; s++) {
          const su = s / steps;
          const bx = beamStartX + (beamEndX - beamStartX) * su;
          const by =
            beamStartY +
            (beamEndY - beamStartY) * su +
            (s === 0 || s === steps ? 0 : (s % 2 === 0 ? -13 : 13));
          if (s === 0) ctx.moveTo(bx, by);
          else ctx.lineTo(bx, by);
        }
        ctx.stroke();
      });

      // Comic KABOOM starburst on Rocket & Jetpack!
      ctx.fillStyle = "#fde047";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let k = 0; k < 14; k++) {
        const ang = (k * Math.PI) / 7 + t * 8;
        const r = k % 2 === 0 ? 38 : 17;
        const sx = beamEndX + Math.cos(ang) * r;
        const sy = beamEndY + Math.sin(ang) * r;
        if (k === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.font = "900 18px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeText("💥 KABOOM!", beamEndX, beamEndY - 40);
      ctx.fillText("💥 KABOOM!", beamEndX, beamEndY - 40);
      ctx.restore();
    }

    // Tumbling broken Twin-Cylinder Jetpack pieces + ejected Pilot after Rocket & Jetpack are blasted!
    if (zapped) {
      const flyT = t - 1.25;
      [-1, 1].forEach((side, idx) => {
        const cx = 266 - flyT * (125 + idx * 42);
        const cy = 266 - flyT * (65 - idx * 25) + flyT * flyT * 185;
        if (cx > -40 && cy < this.height + 40) {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(flyT * (side * 8.5));
          ctx.fillStyle = "#cbd5e1";
          ctx.strokeStyle = "#0f172a";
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-6, -15, 12, 30, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = p.visorColor;
          ctx.fillRect(-3.5, -6, 7, 12);
          ctx.restore();
        }
      });

      drawPilotSprite(ctx, {
        x: pilotX,
        y: pilotY,
        facing: 1,
        pilot: p,
        jetting: false,
        jetpackDestroyed: true,
        walkPhase: t >= 2.35 ? t * 7 : 0,
        hurtFlash: t >= 1.25 && t <= 1.75 && Math.floor(t * 20) % 2 === 0,
        scale: 1.8,
      });
    }

    this._renderParticles(ctx);

    // Top Story Header Banner
    ctx.save();
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeStyle = zapped ? "#fb7185" : "#38bdf8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(85, 18, this.width - 170, 86, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = zapped ? "#fde047" : "#67e8f9";
    ctx.font = "900 22px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      zapped
        ? "💥 OH NO! BIG BOSS DESTROYED YOUR ROCKET & JETPACK!"
        : `🚀 ${p.name.toUpperCase()}'S ROCKET APPROACHING PLANET MICROSS...`,
      this.width / 2,
      52
    );

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 14.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      zapped
        ? "Crash landing incoming! Beat Planet Micross WITHOUT a Jetpack — Ride Updrafts & Gale Tubes!"
        : "Watch out! The 7-Eyed Storm Boss is aiming right at your Rocket & Jetpack...",
      this.width / 2,
      82
    );

    // Skip / Start prompt pill on the bottom icy deck
    ctx.fillStyle = "rgba(8, 47, 73, 0.92)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.width / 2 - 175, 476, 350, 36, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.font = "800 14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("Press SPACE or ENTER to Start!  (⬆️ = Boots Jump)", this.width / 2, 499);
    ctx.restore();
  }

  _renderPilotSelect(ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, "#070c1f");
    grad.addColorStop(1, "#162447");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    this.stars.forEach((s, idx) => {
      const alpha = 0.4 + 0.5 * Math.sin(this.timeSec * 2.5 + idx);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fillRect((s.x + this.timeSec * 12 * s.parallax) % this.width, s.y, s.size, s.size);
    });

    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "900 54px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#facc15";
    ctx.shadowColor = "rgba(56, 189, 248, 0.7)";
    ctx.shadowBlur = 18;
    ctx.fillText("⚡ JET LASER ⚡", this.width / 2, 102);
    ctx.shadowBlur = 0;

    ctx.font = "600 20px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText("Choose Your Pilot & Launch!", this.width / 2, 148);

    const cards = this._getPilotCardRects();
    cards.forEach((card, idx) => {
      const selected = idx === this.selectedPilotIndex;
      const p = card.pilot;
      const hoverBob = selected ? Math.sin(this.timeSec * 5) * 6 : 0;

      ctx.save();
      ctx.fillStyle = selected ? "rgba(30, 41, 59, 0.95)" : "rgba(15, 23, 42, 0.78)";
      ctx.strokeStyle = selected ? p.suitPrimary : "#334155";
      ctx.lineWidth = selected ? 4 : 2;
      if (selected) {
        ctx.shadowColor = p.cardGlow;
        ctx.shadowBlur = 24;
      }
      ctx.beginPath();
      ctx.roundRect(card.x, card.y, card.w, card.h, 18);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;

      drawPilotSprite(ctx, {
        x: card.x + card.w / 2 - 28,
        y: card.y + 34 + hoverBob,
        facing: 1,
        pilot: p,
        jetting: selected,
        walkPhase: selected ? this.timeSec * 6 : 0,
        scale: 1.7,
      });

      ctx.fillStyle = selected ? "#ffffff" : "#cbd5e1";
      ctx.font = "800 18.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(p.name.toUpperCase(), card.x + card.w / 2, card.y + 174, card.w - 22);

      ctx.fillStyle = p.visorColor;
      ctx.font = "600 13.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(p.tagline, card.x + card.w / 2, card.y + 198);

      if (selected) {
        ctx.fillStyle = "#facc15";
        ctx.font = "bold 12.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillText("★ SELECTED ★", card.x + card.w / 2, card.y + 219);
      }
      ctx.restore();
    });

    // Planet Selector Pills (Zoola | Shelin | Micross | Skyshymy ✨)
    const planetTabs = this._getPlanetTabRects();
    planetTabs.forEach((ptab) => {
      const active = ptab.planet.id === this.selectedPlanetId;
      ctx.save();
      ctx.fillStyle = active
        ? ptab.planet.id === "doosha"
          ? "rgba(168, 85, 247, 0.34)"
          : ptab.planet.id === "skyshymy"
            ? "rgba(250, 204, 21, 0.28)"
            : ptab.planet.id === "micross"
              ? "rgba(34, 211, 238, 0.28)"
              : ptab.planet.id === "shelin"
                ? "rgba(244, 114, 182, 0.28)"
                : "rgba(56, 189, 248, 0.25)"
        : "rgba(15, 23, 42, 0.85)";
      ctx.strokeStyle = active ? "#facc15" : "#475569";
      ctx.lineWidth = active ? 2.6 : 1.5;
      ctx.beginPath();
      ctx.roundRect(ptab.x, ptab.y, ptab.w, ptab.h, 17);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? "#fde047" : "#cbd5e1";
      ctx.font = "800 12.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(ptab.planet.badge, ptab.x + ptab.w / 2, ptab.y + 22);
      ctx.restore();
    });

    // 5-Level Selector Row for Active Planet
    const levelTabs = this._getLevelTabRects();
    levelTabs.forEach((tab) => {
      const active = tab.globalIndex === this.currentLevelIndex;
      ctx.save();
      ctx.fillStyle = active ? "rgba(56, 189, 248, 0.25)" : "rgba(15, 23, 42, 0.82)";
      ctx.strokeStyle = active ? "#facc15" : "#334155";
      ctx.lineWidth = active ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.roundRect(tab.x, tab.y, tab.w, tab.h, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? "#fde047" : "#cbd5e1";
      ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      const shortTitle = tab.lvl.name.replace(/^(Zoola|Shelin|Micross|Skyshymy|Doosha)\s+\d+:\s*/, "");
      ctx.fillText(`${tab.localIdx + 1}. ${shortTitle}`, tab.x + tab.w / 2, tab.y + 23);
      ctx.restore();
    });

    ctx.fillStyle = "#bae6fd";
    ctx.font = "bold 14.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      `◀ / ▶  Choose Pilot   ·   SPACE / ENTER  Launch 25-Level Campaign!`,
      this.width / 2,
      452
    );

    ctx.fillStyle = "#94a3b8";
    ctx.font = "12.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(
      "25-Level Galactic Campaign: Planet Zoola → Shelin → Micross → Skyshymy → 10X Planet Doosha!",
      this.width / 2,
      486
    );
    ctx.restore();
  }

  _renderBackdrop(ctx) {
    const lvl = this.currentLevel;
    const planetId = this.getPlanetIdForLevel(lvl);
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, lvl.skyTop);
    grad.addColorStop(1, lvl.skyBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    this.stars.forEach((s) => {
      const sx = ((s.x - this.cameraX * s.parallax) % this.width + this.width) % this.width;
      ctx.fillRect(sx, s.y, s.size, s.size);
    });

    if (planetId === "doosha") {
      drawDooshaBackdrop(ctx, {
        width: this.width,
        height: this.height,
        cameraX: this.cameraX,
        timeSec: this.timeSec,
      });
      return;
    }

    if (planetId === "skyshymy") {
      drawSkyCityBackdrop(ctx, {
        width: this.width,
        height: this.height,
        cameraX: this.cameraX,
        timeSec: this.timeSec,
      });
      return;
    }

    if (planetId === "micross") {
      const windVx = this.getCurrentWindVx();
      ctx.save();
      ctx.strokeStyle = "rgba(186, 230, 253, 0.28)";
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      for (let i = 0; i < 11; i++) {
        const speed = windVx >= 0 ? 115 + (i % 4) * 28 : -115 - (i % 4) * 28;
        const rx =
          (((i * 137 + this.timeSec * speed - this.cameraX * 0.35) % (this.width + 180)) +
            (this.width + 180)) %
            (this.width + 180) -
          90;
        const ry = 76 + ((i * 39) % 290);
        const rLen = 46 + (i % 3) * 18;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.quadraticCurveTo(rx + rLen * 0.5, ry - 5, rx + rLen, ry + 1);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.fillStyle = "rgba(15, 23, 42, 0.6)";
    for (let i = 0; i < 16; i++) {
      const bx = ((i * 210 - this.cameraX * 0.25) % (this.width + 260) + (this.width + 260)) % (this.width + 260) - 130;
      const bh = 90 + ((i * 53) % 130);
      ctx.fillRect(bx, this.height - bh, 110, bh);
    }
  }

  _renderSigns(ctx) {
    const signs = this.currentLevel.signs || [];
    const minX = this.cameraX - 520;
    const maxX = this.cameraX + this.width + 120;
    ctx.save();
    ctx.font = "600 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "left";
    signs.forEach((s) => {
      if (s.x < minX || s.x > maxX) return;
      const tw = ctx.measureText(s.text).width + 20;
      ctx.fillStyle = "rgba(15, 23, 42, 0.78)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(s.x, s.y - 24, tw, 28, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e0f2fe";
      ctx.fillText(s.text, s.x + 10, s.y - 6);
    });
    ctx.restore();
  }

  _renderPlatforms(ctx) {
    const minX = this.cameraX - 180;
    const maxX = this.cameraX + this.width + 180;
    const visibleStatic = this.platforms.filter(
      (p) => p.collapseState !== "GONE" && p.x + p.w >= minX && p.x <= maxX
    );
    const all = [
      ...visibleStatic,
      ...this.movingPlatforms.filter((m) => m.x + m.w >= minX && m.x <= maxX),
    ];
    const slipperySheen = this.isSlipperyFloorActive();

    all.forEach((p) => {
      if (p.style === "storm_cloud") {
        drawCloudPlatform(ctx, {
          x: p.x,
          y: p.y,
          w: p.w,
          h: p.h,
          dx: p.dx || 0,
          timeSec: this.timeSec,
        });
        if (slipperySheen) {
          drawSlipperyIceSheen(ctx, {
            x: p.x + 8,
            y: p.y + 1,
            w: Math.max(24, p.w - 16),
            h: 12,
            timeSec: this.timeSec,
          });
        }
        return;
      }
      if (p.style === "big_meteor") {
        drawMovingMeteorPlatform(ctx, {
          x: p.x,
          y: p.y,
          w: p.w,
          h: p.h,
          dx: p.dx || 0,
          timeSec: this.timeSec,
        });
        return;
      }

      const drawX = p.x + (p.shakeOffsetX || 0);
      ctx.save();

      ctx.fillStyle = p.color || "#1e293b";
      ctx.fillRect(drawX, p.y, p.w, p.h);

      ctx.fillStyle = p.collapseState === "SHAKING" ? "#ef4444" : p.topColor || "#38bdf8";
      ctx.fillRect(drawX, p.y, p.w, 5);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 1;
      for (let gx = drawX + 32; gx < drawX + p.w; gx += 32) {
        ctx.beginPath();
        ctx.moveTo(gx, p.y + 5);
        ctx.lineTo(gx, p.y + p.h);
        ctx.stroke();
      }

      if (slipperySheen && p.collapseState !== "SHAKING") {
        drawSlipperyIceSheen(ctx, {
          x: drawX,
          y: p.y,
          w: p.w,
          h: p.h,
          timeSec: this.timeSec,
        });
      }

      // Shaking cracks & countdown badge!
      if (p.collapseState === "SHAKING") {
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(drawX + p.w * 0.3, p.y + 4);
        ctx.lineTo(drawX + p.w * 0.36, p.y + p.h * 0.6);
        ctx.lineTo(drawX + p.w * 0.32, p.y + p.h);
        ctx.moveTo(drawX + p.w * 0.68, p.y + 4);
        ctx.lineTo(drawX + p.w * 0.62, p.y + p.h * 0.7);
        ctx.stroke();

        const secsLeft = Math.max(1, Math.ceil(p.shakeTimer));
        ctx.fillStyle = "rgba(127, 29, 29, 0.92)";
        ctx.strokeStyle = "#fde047";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(drawX + p.w / 2 - 28, p.y + 6, 56, 18, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 11px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`⚠️ ${secsLeft}s!`, drawX + p.w / 2, p.y + 19);
      }

      ctx.restore();
    });
  }

  _renderWindTunnels(ctx) {
    (this.windTunnels || []).forEach((wt) => {
      drawWindTunnel(ctx, {
        x: wt.x,
        y: wt.y,
        w: wt.w,
        h: wt.h,
        dir: wt.dir || "up",
        timeSec: this.timeSec,
      });
    });
  }

  _renderTrampolines(ctx) {
    this.trampolines.forEach((t) => {
      if (t.style === "slingshot") {
        drawSlingshot(ctx, {
          x: t.x,
          y: t.y,
          w: t.w,
          h: t.h,
          boingTimer: t.boingTimer,
          flipLeft: (t.bounceVx || 0) < 0,
          timeSec: this.timeSec,
        });
      } else if (t.style === "catapult") {
        drawCatapult(ctx, {
          x: t.x,
          y: t.y,
          w: t.w,
          h: t.h,
          boingTimer: t.boingTimer,
          flipLeft: (t.bounceVx || 0) < 0,
          timeSec: this.timeSec,
        });
      } else {
        drawTrampoline(ctx, { x: t.x, y: t.y, w: t.w, h: t.h, boingTimer: t.boingTimer });
      }
    });
  }

  _renderSurfaceHazards(ctx) {
    this.hazards.forEach((h) => {
      if (h.kind === "tornado") {
        drawMiniTornado(ctx, {
          x: h.x,
          y: h.y,
          w: h.w,
          h: h.h,
          timeSec: this.timeSec,
        });
      } else if (h.kind === "popup_spikes") {
        drawPopupSpikes(ctx, {
          x: h.x,
          y: h.y,
          w: h.w,
          h: h.h,
          extendRatio: h.extendRatio || 0,
          isWarning: Boolean(h.isWarning),
          timeSec: this.timeSec,
        });
      } else if (h.kind === "popup_fire") {
        drawPopupFireJet(ctx, {
          x: h.x,
          y: h.y,
          w: h.w,
          h: h.h,
          extendRatio: h.extendRatio || 0,
          isWarning: Boolean(h.isWarning),
          timeSec: this.timeSec,
        });
      }
    });
  }

  _renderBossArenaLock(ctx) {
    if (this.bossArenaLockX === null || !this.isBossAlive()) return;
    drawBossArenaLockBarrier(ctx, {
      x: this.bossArenaLockX,
      bottomY: this.bossArenaLockedPlatformY || 440,
      timeSec: this.timeSec,
    });
  }

  _renderPitHazards(ctx) {
    this.hazards.forEach((h) => {
      if (h.kind === "popup_spikes" || h.kind === "popup_fire" || h.kind === "tornado") {
        return;
      }

      if (h.kind === "storm_pit") {
        drawStormCloudPit(ctx, {
          x: h.x,
          y: h.y,
          w: h.w,
          h: h.h,
          isRumbling: Boolean(h.isRumbling),
          isErupting: Boolean(h.isErupting),
          eruptHeight: h.eruptHeight || 0,
          timeSec: this.timeSec,
        });
        return;
      }

      if (h.kind === "hole") {
        ctx.save();
        const abyssGrad = ctx.createLinearGradient(0, h.y - 36, 0, h.y + h.h);
        abyssGrad.addColorStop(0, "rgba(2, 6, 23, 0)");
        abyssGrad.addColorStop(0.55, "rgba(2, 6, 23, 0.72)");
        abyssGrad.addColorStop(1, "rgba(2, 6, 23, 0.96)");
        ctx.fillStyle = abyssGrad;
        ctx.fillRect(h.x, h.y - 36, h.w, h.h + 36);
        ctx.restore();
        return;
      }

      if (h.kind === "wormhole") {
        drawWormhole(ctx, {
          x: h.x,
          y: h.y,
          w: h.w,
          h: h.h,
          timeSec: this.timeSec,
          isExit: false,
        });
        return;
      }

      ctx.save();

      // 10-Second Explosive Lava Geyser Column!
      if (h.isErupting && h.eruptHeight > 4) {
        const topY = h.y - h.eruptHeight;
        const grad = ctx.createLinearGradient(0, topY, 0, h.y + h.h);
        grad.addColorStop(0, "#fef08a");
        grad.addColorStop(0.4, "#f97316");
        grad.addColorStop(1, "#e11d48");

        ctx.fillStyle = grad;
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(h.x + 6, topY, Math.max(20, h.w - 12), h.eruptHeight + 8, [18, 18, 0, 0]);
        ctx.fill();
        ctx.stroke();

        // Inner bright magma core
        ctx.fillStyle = "rgba(254, 249, 195, 0.7)";
        ctx.beginPath();
        ctx.roundRect(h.x + h.w * 0.28, topY + 12, h.w * 0.44, h.eruptHeight - 8, 10);
        ctx.fill();

        // Cartoon BOOM callout!
        ctx.fillStyle = "#fde047";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 3;
        ctx.font = "900 16px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.strokeText("💥 BOOM!", h.x + h.w / 2, topY - 10);
        ctx.fillText("💥 BOOM!", h.x + h.w / 2, topY - 10);
      } else if (h.isRumbling) {
        // Pre-eruption warning bubbles & rumble alert!
        const jitter = Math.sin(this.timeSec * 40) * 3;
        ctx.fillStyle = "#fef08a";
        ctx.font = "bold 12px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("🌋 LAVA RUMBLING!", h.x + h.w / 2 + jitter, h.y - 10);
      }

      // Base bubbling cartoon lava pool
      const pulse = 0.8 + 0.2 * Math.sin(this.timeSec * 9);
      ctx.fillStyle = h.isRumbling ? "#fb923c" : `rgba(239, 68, 68, ${pulse})`;
      ctx.fillRect(h.x, h.y, h.w, h.h);

      // Cartoon molten waves / flames along top of lava
      ctx.fillStyle = "#fde047";
      for (let sx = h.x + 6; sx < h.x + h.w - 10; sx += 18) {
        const wave = Math.sin(this.timeSec * 10 + sx * 0.1) * 3;
        ctx.beginPath();
        ctx.arc(sx + 6, h.y + 4 + wave, 6, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  _renderDestructibles(ctx) {
    (this.gemPods || []).forEach((gp) => {
      drawPowerGemPod(ctx, {
        x: gp.x,
        y: gp.y,
        w: gp.w,
        h: gp.h,
        openProgress: gp.openProgress || 0,
        isOpened: Boolean(gp.isOpened),
        timeSec: this.timeSec,
      });
    });

    this.destructibles.forEach((d) => {
      if (d.hp <= 0) return;
      if (d.style === "diamond_wall") {
        drawDiamondWall(ctx, {
          x: d.x,
          y: d.y,
          w: d.w,
          h: d.h,
          hp: d.hp,
          maxHp: d.maxHp,
          timeSec: this.timeSec,
        });
      } else if (d.style === "brick_wall") {
        drawBrickWall(ctx, {
          x: d.x,
          y: d.y,
          w: d.w,
          h: d.h,
          hp: d.hp,
          maxHp: d.maxHp,
        });
      } else {
        drawMazeBarrier(ctx, {
          x: d.x,
          y: d.y,
          w: d.w,
          h: d.h,
          hp: d.hp,
          maxHp: d.maxHp,
          timeSec: this.timeSec,
        });
      }
    });
  }

  _renderSquishHallBackdrops(ctx) {
    (this.squishHalls || []).forEach((sh) => {
      drawSquishHallBackdrop(ctx, sh, this.timeSec);
    });
  }

  _renderSquishHallForegrounds(ctx) {
    (this.squishHalls || []).forEach((sh) => {
      drawSquishHallForeground(ctx, sh, this.timeSec);
    });
  }

  _renderBalloonAnchors(ctx) {
    (this.balloonAnchors || []).forEach((ba) => {
      drawBalloonAnchor(ctx, {
        pivotX: ba.pivotX,
        pivotY: ba.pivotY,
        ropeLen: ba.ropeLen || 128,
        angle: ba.angle || 0,
        timeSec: this.timeSec,
      });
    });
  }

  _renderFloatingBananas(ctx) {
    (this.floatingBananas || []).forEach((fb) => {
      drawPoisonBanana(ctx, {
        x: fb.x,
        y: fb.y,
        w: fb.w,
        h: fb.h,
        rot: fb.rot || 0,
        timeSec: this.timeSec,
      });
    });
  }

  _renderIceBuckets(ctx) {
    this.fallingIce.forEach((ic) => {
      if (ic.kind === "lava") {
        drawFallingLavaGlob(ctx, { x: ic.x, y: ic.y, size: ic.size, rot: ic.rot });
      } else if (ic.kind === "ice_cream") {
        drawFallingIceCreamScoop(ctx, {
          x: ic.x,
          y: ic.y,
          size: ic.size,
          rot: ic.rot,
          flavorIdx: ic.flavorIdx || 0,
        });
      } else {
        drawFallingIceCube(ctx, { x: ic.x, y: ic.y, size: ic.size, rot: ic.rot });
      }
    });
    this.iceBuckets.forEach((b) => {
      if (b.style === "lava") {
        drawLavaBucket(ctx, {
          x: b.x,
          y: b.y,
          tipAngle: b.tipAngle,
          isWarning: b.isWarning,
          hasLavaInside: b.hasIceInside,
          timeSec: this.timeSec,
        });
      } else if (b.style === "ice_cream") {
        drawIceCreamDunker(ctx, {
          x: b.x,
          y: b.y,
          tipAngle: b.tipAngle,
          isWarning: b.isWarning,
          hasScoopsInside: b.hasIceInside,
          timeSec: this.timeSec,
        });
      } else {
        drawIceBucket(ctx, {
          x: b.x,
          y: b.y,
          tipAngle: b.tipAngle,
          isWarning: b.isWarning,
          hasIceInside: b.hasIceInside,
          timeSec: this.timeSec,
        });
      }
    });
  }

  _renderExitWormhole(ctx) {
    const ew = this.exitWormhole;
    if (!ew) return;
    const scale =
      this.state === "WORMHOLE_WARP"
        ? 1
        : Math.max(0, Math.min(1, ew.life / (ew.maxLife || 0.55)));
    drawWormhole(ctx, {
      x: ew.x,
      y: ew.y,
      w: ew.w,
      h: ew.h,
      timeSec: this.timeSec,
      isExit: true,
      scale,
    });
  }

  _renderArrivalRover(ctx) {
    const r = this.arrivalRover;
    if (!r) return;
    const isSkyFall = r.vehicle === "sky_fall";
    const isCrashRocket = r.vehicle === "crash_rocket";
    const isDooshaCruiser = r.vehicle === "doosha_cruiser";
    const isSkyTaxi = r.vehicle === "sky_taxi";
    const isSkimmer = r.vehicle === "wind_skimmer";
    const isBike = r.vehicle === "mars_bike";
    const pilotUpper = this.activePilot.name.toUpperCase();
    const bannerText =
      this.state === "ROVER_ARRIVAL"
        ? r.pilotInside
          ? isSkyFall
            ? `☄️ FALLING FROM THE SKY, ${pilotUpper}!`
            : isCrashRocket
              ? `💥 CRASH LANDING, ${pilotUpper}!`
              : isDooshaCruiser
                ? `🌌 DOOSHA CRUISER, ${pilotUpper}!`
                : isSkyTaxi
                  ? `🚕 SKY TAXI, ${pilotUpper}!`
                  : isSkimmer
                    ? `🛸 WIND SKIMMER, ${pilotUpper}!`
                    : isBike
                      ? `🏍️ MARS BIKE, ${pilotUpper}!`
                      : `🚙 ARRIVING, ${pilotUpper}!`
          : isSkyFall
            ? `🪐 LANDED ON ZOOLA, ${pilotUpper}!`
            : isCrashRocket
              ? `🚀 SAFE LANDING, ${pilotUpper}!`
              : isDooshaCruiser
                ? `🌌 10X DOOSHA RUN, ${pilotUpper}!`
                : isSkyTaxi
                  ? `🚕 SKY CITY, ${pilotUpper}!`
                  : isSkimmer
                    ? `🛸 SURF THE WIND, ${pilotUpper}!`
                    : isBike
                      ? `🏍️ LET'S RIDE, ${pilotUpper}!`
                      : `🚙 LET'S GO, ${pilotUpper}!`
        : null;

    if (isSkyFall) {
      drawSkyFallArrival(ctx, {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        groundY: r.groundY || 460,
        pilotInside: r.pilotInside ? this.activePilot : null,
        bannerText,
        timeSec: this.timeSec,
      });
      return;
    }

    if (isDooshaCruiser) {
      drawDooshaCruiser(ctx, {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        pilotInside: r.pilotInside ? this.activePilot : null,
        driveOffsetX: 0,
        isDriving: r.isDriving,
        bannerText,
        timeSec: this.timeSec,
      });
      return;
    }

    if (isCrashRocket) {
      drawCrashedRocket(ctx, {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        pilotInside: r.pilotInside ? this.activePilot : null,
        isDriving: r.isDriving,
        intactFlight: false,
        bannerText,
        timeSec: this.timeSec,
      });
      return;
    }

    if (isSkyTaxi) {
      drawSkyTaxi(ctx, {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        pilotInside: r.pilotInside ? this.activePilot : null,
        driveOffsetX: 0,
        isDriving: r.isDriving,
        showParkingPad: false,
        bannerText,
        timeSec: this.timeSec,
      });
      return;
    }

    if (isSkimmer) {
      drawWindSkimmer(ctx, {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        pilotInside: r.pilotInside ? this.activePilot : null,
        driveOffsetX: 0,
        wheelSpinOffset: r.wheelSpin,
        isDriving: r.isDriving,
        showParkingPad: false,
        bannerText,
        timeSec: this.timeSec,
      });
      return;
    }

    if (isBike) {
      drawMarsBike(ctx, {
        x: r.x,
        y: r.y,
        w: r.w,
        h: r.h,
        pilotInside: r.pilotInside ? this.activePilot : null,
        driveOffsetX: 0,
        wheelSpinOffset: r.wheelSpin,
        isDriving: r.isDriving,
        showParkingPad: false,
        bannerText,
        timeSec: this.timeSec,
      });
      return;
    }

    drawMarsRover(ctx, {
      x: r.x,
      y: r.y,
      w: r.w,
      h: r.h,
      pilotInside: r.pilotInside ? this.activePilot : null,
      driveOffsetX: 0,
      wheelSpinOffset: r.wheelSpin,
      isDriving: r.isDriving,
      showParkingPad: false,
      bannerText,
      timeSec: this.timeSec,
    });
  }

  _renderGoalPortal(ctx) {
    const g = this.currentLevel.goal;
    if (!g) return;
    const boarded = this.state === "ROCKET_LIFTOFF" || this.state === "LEVEL_COMPLETE";
    if (g.vehicle === "doosha_cruiser") {
      drawDooshaCruiser(ctx, {
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        pilotInside: boarded ? this.activePilot : null,
        driveOffsetX: boarded ? this.roverDriveOffsetX : 0,
        isDriving: this.state === "ROCKET_LIFTOFF",
        timeSec: this.timeSec,
      });
      return;
    }
    if (g.vehicle === "sky_taxi") {
      drawSkyTaxi(ctx, {
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        pilotInside: boarded ? this.activePilot : null,
        driveOffsetX: boarded ? this.roverDriveOffsetX : 0,
        isDriving: this.state === "ROCKET_LIFTOFF",
        timeSec: this.timeSec,
      });
      return;
    }
    if (g.vehicle === "wind_skimmer") {
      drawWindSkimmer(ctx, {
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        pilotInside: boarded ? this.activePilot : null,
        driveOffsetX: boarded ? this.roverDriveOffsetX : 0,
        isDriving: this.state === "ROCKET_LIFTOFF",
        timeSec: this.timeSec,
      });
      return;
    }
    if (g.vehicle === "mars_bike") {
      drawMarsBike(ctx, {
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        pilotInside: boarded ? this.activePilot : null,
        driveOffsetX: boarded ? this.roverDriveOffsetX : 0,
        isDriving: this.state === "ROCKET_LIFTOFF",
        timeSec: this.timeSec,
      });
      return;
    }
    if (g.vehicle === "mars_rover") {
      drawMarsRover(ctx, {
        x: g.x,
        y: g.y,
        w: g.w,
        h: g.h,
        pilotInside: boarded ? this.activePilot : null,
        driveOffsetX: boarded ? this.roverDriveOffsetX : 0,
        isDriving: this.state === "ROCKET_LIFTOFF",
        timeSec: this.timeSec,
      });
      return;
    }
    const boss = this.getActiveBoss();
    drawEscapeRocket(ctx, {
      x: g.x,
      y: g.y,
      w: g.w,
      h: g.h,
      locked: Boolean(boss),
      bossName: boss ? boss.label : "BOSS",
      pilotInside: boarded ? this.activePilot : null,
      launchOffsetY: boarded ? this.rocketLaunchOffsetY : 0,
      isLaunching: this.state === "ROCKET_LIFTOFF",
      timeSec: this.timeSec,
    });
  }

  _renderPickups(ctx) {
    const planetId = this.getPlanetIdForLevel(this.currentLevel);
    const minX = this.cameraX - 120;
    const maxX = this.cameraX + this.width + 120;
    this.pickups.forEach((c) => {
      if (c.x + c.w < minX || c.x > maxX) return;
      if (c.collected) {
        if (c.kind === "fuel" && c.respawnSec) {
          drawTwinJetBooster(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec, recharging: true });
        }
        return;
      }
      if (c.kind === "jetpack_gem") {
        drawJetpackPowerGem(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      } else if (c.kind === "fuel") {
        drawTwinJetBooster(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      } else if (planetId === "doosha") {
        drawDooshaStarOrb(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      } else if (planetId === "skyshymy") {
        drawSkyCityGem(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      } else if (planetId === "micross") {
        drawGaleCrystal(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      } else if (planetId === "shelin") {
        drawMeteorPickup(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      } else {
        drawSkyStar(ctx, { x: c.x, y: c.y, w: c.w, h: c.h, timeSec: this.timeSec });
      }
    });
  }

  _renderEnemies(ctx) {
    const minX = this.cameraX - 240;
    const maxX = this.cameraX + this.width + 240;
    this.enemies.forEach((e) => {
      if (e.hp <= 0 || e.x + e.w < minX || e.x > maxX) return;
      const facing = e.vx !== 0 ? (e.vx >= 0 ? 1 : -1) : this.player.x < e.x ? -1 : 1;

      if (e.type === "moon_chomper") {
        drawMoonChomper(ctx, { x: e.x, y: e.y, w: e.w, h: e.h, facing, timeSec: this.timeSec });
      } else if (e.type === "spiky_chomper" || e.type === "chaser_chomper") {
        drawSpikyChomper(ctx, { x: e.x, y: e.y, w: e.w, h: e.h, facing, timeSec: this.timeSec });
      } else if (e.type === "sun_wobbler") {
        drawSolarWobbler(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "kite_biter" || e.type === "chaser_kite") {
        drawDiamondFang(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
          isChaser: e.type === "chaser_kite",
        });
      } else if (e.type === "petal_urchin") {
        drawPetalUrchin(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "squid_floater") {
        drawTentacleJelly(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "flying_robot_guard") {
        const aimAngle = Math.atan2(
          this.player.y + this.player.h / 2 - (e.y + 40),
          this.player.x + this.player.w / 2 - (e.x + e.w / 2)
        );
        drawFlyingRobotGuard(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1,
          aimAngle,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "gust_puff") {
        drawGustPuffAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "aero_spinner") {
        drawAeroSpinnerAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "storm_hawk") {
        drawThunderGliderAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "frost_bellows") {
        drawFrostBellowsAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "quill_dome") {
        drawQuillDomeAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "xwing_tripod") {
        drawXWingTripodAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "flask_chomp") {
        drawFlaskChompAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "cross_dart") {
        drawCrossDartAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "sky_horn_maw") {
        drawSkyHornMawAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: e.fireInterval ? (this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1) : facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "sky_tri_prism") {
        drawSkyTriPrismAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "sky_bean_blaster") {
        drawSkyBeanBlasterAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "sky_micro_mite") {
        drawSkyMicroMiteAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "magma_wing") {
        drawMagmaWingAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: e.fireInterval ? (this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1) : facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "robot_cannon") {
        const recoil = e.recoilTimer ? Math.min(1, e.recoilTimer / 0.24) : 0;
        drawRobotCannon(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x + this.player.w / 2 < e.x + e.w / 2 ? -1 : 1,
          recoil,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "doosha_boss") {
        drawDooshadonBoss(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x < e.x + e.w / 2 ? -1 : 1,
          aiCallout: e.aiCalloutTimer > 0 ? e.aiCallout : null,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
          jumpState: e.jumpState || "PATROL",
        });
      } else if (e.type === "sky_boss") {
        drawSkytitanBoss(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x < e.x + e.w / 2 ? -1 : 1,
          aimAngle: e.aimAngle,
          aiCallout: e.aiCalloutTimer > 0 ? e.aiCallout : null,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
          jumpState: e.jumpState || "PATROL",
        });
      } else if (e.type === "wind_boss") {
        drawTornadexBoss(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x < e.x + e.w / 2 ? -1 : 1,
          aimAngle: e.aimAngle,
          galeDir: e.galeDir || -1,
          aiCallout: e.aiCalloutTimer > 0 ? e.aiCallout : null,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
          jumpState: e.jumpState || "PATROL",
        });
      } else if (e.type === "snoolo_boss") {
        drawSnooloBoss(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x < e.x + e.w / 2 ? -1 : 1,
          aimAngle: e.aimAngle,
          aiCallout: e.aiCalloutTimer > 0 ? e.aiCallout : null,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
          jumpState: e.jumpState || "PATROL",
        });
      } else if (e.type === "giant_stalk_boss") {
        drawStalkAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing: this.player.x < e.x + e.w / 2 ? -1 : 1,
          timeSec: this.timeSec,
          isBoss: true,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "stalk_alien") {
        drawStalkAlien(ctx, {
          x: e.x,
          y: e.y,
          w: e.w,
          h: e.h,
          facing,
          timeSec: this.timeSec,
          hurtFlash: e.hurtTimer > 0,
        });
      } else if (e.type === "triangle_ufo" || e.type === "turret") {
        drawTriangleUfo(ctx, { x: e.x, y: e.y, w: e.w, h: e.h, facing, timeSec: this.timeSec });
      } else {
        drawStalkAlien(ctx, { x: e.x, y: e.y, w: e.w, h: e.h, facing, timeSec: this.timeSec });
      }
    });

    this.enemyProjectiles.forEach((ep) => {
      if (ep.kind === "torpedo") {
        drawStormTorpedo(ctx, { x: ep.x, y: ep.y, vx: ep.vx, timeSec: this.timeSec });
        return;
      }
      if (ep.kind === "cannonball") {
        drawRobotCannonball(ctx, { x: ep.x, y: ep.y, vx: ep.vx, timeSec: this.timeSec });
        return;
      }
      if (ep.kind === "time_freeze_orb") {
        drawTimeFreezeOrb(ctx, { x: ep.x, y: ep.y, timeSec: this.timeSec });
        return;
      }
      if (ep.kind === "frost_ring") {
        drawFrostRingProjectile(ctx, { x: ep.x, y: ep.y, vx: ep.vx, timeSec: this.timeSec });
        return;
      }
      if (ep.kind === "laser_beam") {
        const angle = Math.atan2(ep.vy || 0, ep.vx);
        ctx.save();
        ctx.translate(ep.x, ep.y);
        ctx.rotate(angle);
        ctx.shadowColor = ep.color || "#f43f5e";
        ctx.shadowBlur = 10;
        ctx.fillStyle = ep.color || "#f43f5e";
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(-12, -3.5, 24, 7, 3.5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(-8, -1.5, 16, 3, 1.5);
        ctx.fill();
        ctx.restore();
        return;
      }

      ctx.fillStyle = ep.color || "#fb923c";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(ep.x - 1.5, ep.y - 1.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  _renderLasers(ctx) {
    this.lasers.forEach((b) => {
      ctx.save();
      ctx.shadowColor = b.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = b.color;
      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 3);
      ctx.fill();

      ctx.fillStyle = b.core;
      ctx.fillRect(b.x + 3, b.y + 1.5, b.w - 6, 2);
      ctx.restore();
    });
  }

  _renderParticles(ctx) {
    this.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  _renderHud(ctx) {
    ctx.save();

    // Left Status Panel
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(16, 14, 255, 58, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillStyle = "#e2e8f0";
    ctx.textAlign = "left";
    ctx.fillText("SHIELD", 28, 34);
    for (let i = 0; i < this.player.maxHp; i++) {
      const active = i < this.player.hp;
      ctx.fillStyle = active ? this.activePilot.suitPrimary : "#334155";
      ctx.strokeStyle = active ? "rgba(255, 255, 255, 0.55)" : "rgba(148, 163, 184, 0.25)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(88 + i * 30, 21, 24, 15, 4);
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 11px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(`${this.player.hp}/${this.player.maxHp}`, 88 + this.player.maxHp * 30 + 6, 33);

    if (this.isJetpackDisabled()) {
      ctx.fillStyle = "#fda4af";
      ctx.fillText("JETPACK", 28, 58);
      ctx.fillStyle = "rgba(127, 29, 29, 0.92)";
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(96, 44, 162, 18, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fde047";
      ctx.font = "800 10px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("💥 DESTROYED! (⬆️ JUMP)", 177, 56.5);
    } else {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillText("JET FUEL", 28, 58);
      const fuelBarX = 96;
      const fuelBarW = 104;
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(fuelBarX, 47, fuelBarW, 13, 6);
      ctx.fill();
      ctx.stroke();

      const fuelRatio = this.player.fuel / this.player.maxFuel;
      ctx.fillStyle = fuelRatio > 0.3 ? "#38bdf8" : "#f43f5e";
      if (fuelRatio > 0) {
        ctx.beginPath();
        ctx.roundRect(fuelBarX, 47, Math.max(6, fuelBarW * fuelRatio), 13, 6);
        ctx.fill();
        // 4 micro-tank cell divider ticks
        ctx.strokeStyle = "rgba(15, 23, 42, 0.72)";
        ctx.lineWidth = 1.4;
        for (let cell = 1; cell < 4; cell++) {
          const tx = fuelBarX + (fuelBarW * cell) / 4;
          ctx.beginPath();
          ctx.moveTo(tx, 47);
          ctx.lineTo(tx, 60);
          ctx.stroke();
        }
        ctx.fillStyle = "#94a3b8";
        ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "left";
        ctx.fillText(`${Math.ceil(this.player.fuel)}/${this.player.maxFuel}`, fuelBarX + fuelBarW + 7, 57.5);
      } else {
        ctx.fillStyle = Math.floor(this.timeSec * 6) % 2 === 0 ? "#fde047" : "#fda4af";
        ctx.font = "800 9px -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("EMPTY! TANK!", fuelBarX + fuelBarW / 2, 56.5);
        ctx.fillStyle = "#f43f5e";
        ctx.textAlign = "left";
        ctx.fillText(`0/${this.player.maxFuel}`, fuelBarX + fuelBarW + 7, 57.5);
      }
    }

    // Center Boss Health Bar (when approaching or fighting the Giant Stalk-Eye Boss!)
    const boss = this.getActiveBoss();
    if (boss && this.cameraX > 1580) {
      const bx = 305;
      const bw = 350;
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.strokeStyle = "#c084fc";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx, 14, bw, 54, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f5d0fe";
      ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`👑 ${boss.label.toUpperCase()} (${boss.hp}/${boss.maxHp})`, bx + bw / 2, 32);

      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.roundRect(bx + 18, 42, bw - 36, 14, 7);
      ctx.fill();

      const bossRatio = Math.max(0, boss.hp / boss.maxHp);
      ctx.fillStyle =
        boss.type === "wind_boss"
          ? "#22d3ee"
          : boss.type === "sky_boss"
            ? "#facc15"
            : "#a855f7";
      ctx.beginPath();
      ctx.roundRect(bx + 18, 42, Math.max(10, (bw - 36) * bossRatio), 14, 7);
      ctx.fill();
    } else if (this.getPlanetIdForLevel(this.currentLevel) === "skyshymy") {
      const wx = 355;
      const ww = 250;
      ctx.fillStyle = "rgba(30, 27, 75, 0.9)";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(wx, 14, ww, 46, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("🏙️ CITY IN THE SKY", wx + ww / 2, 32);

      ctx.fillStyle = "#bae6fd";
      ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText(
        this.isExtraJetpackActive()
          ? "💎 EXTRA JETPACK (70/70) · 🚕 SKY TAXI"
          : "🚀 JETPACK RESTORED · 🚕 SKY TAXI",
        wx + ww / 2,
        49
      );
    } else if (this.getPlanetIdForLevel(this.currentLevel) === "micross") {
      // Planet Micross Top-Center Live Wind Gust + Slippery Ice Indicator!
      const windVx = this.getCurrentWindVx();
      const windLabel =
        windVx > 16
          ? "💨 TAILWIND >>"
          : windVx < -16
            ? "💨 << HEADWIND"
            : "🌬️ STEADY BREEZE";
      const wx = 365;
      const ww = 230;
      ctx.fillStyle = "rgba(8, 47, 73, 0.9)";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(wx, 14, ww, 46, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#fef08a";
      ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(windLabel, wx + ww / 2, 32);

      ctx.fillStyle = "#bae6fd";
      ctx.font = "700 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.fillText("❄️ SLIPPY ICE · 🥾 NO JETPACK", wx + ww / 2, 49);
    }

    // Top-Right Score & Sky Stars Panel
    ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
    ctx.strokeStyle = "rgba(56, 189, 248, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(this.width - 296, 14, 280, 58, 10);
    ctx.fill();
    ctx.stroke();

    const totalStars = this.pickups.filter((c) => c.kind === "crystal").length;
    const gotStars = this.pickups.filter((c) => c.kind === "crystal" && c.collected).length;
    const hudPlanetId = this.getPlanetIdForLevel(this.currentLevel);
    const pickupIcon =
      hudPlanetId === "skyshymy"
        ? "💎"
        : hudPlanetId === "micross"
          ? "🌪️"
          : hudPlanetId === "shelin"
            ? "☄️"
            : "⭐";

    ctx.fillStyle = "#facc15";
    ctx.font = "bold 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(this.currentLevel.name, this.width - 282, 34);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "600 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText(`${pickupIcon} ${gotStars}/${totalStars}   ·   Score: ${this.score}`, this.width - 282, 57);

    ctx.restore();
  }

  _renderEndBanner(ctx, won) {
    ctx.save();
    ctx.fillStyle = "rgba(7, 11, 25, 0.72)";
    ctx.fillRect(0, 0, this.width, this.height);

    const isPlanetFinale = this.currentLevel.number === 5;
    const isCampaignFinale = this.currentLevelIndex >= this.levels.length - 1;
    const nextLvl = !isCampaignFinale ? this.levels[this.currentLevelIndex + 1] : null;
    const planetUpper = (this.currentLevel.planet || "Planet Zoola").toUpperCase();

    const bw = 560;
    const bh = 220;
    const bx = (this.width - bw) / 2;
    const by = (this.height - bh) / 2;

    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    ctx.strokeStyle = won ? (isPlanetFinale ? "#facc15" : "#34d399") : "#fb7185";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 18);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = won ? (isPlanetFinale ? "#fde047" : "#34d399") : "#fb7185";
    ctx.font = "900 28px -apple-system, BlinkMacSystemFont, sans-serif";
    const goalVeh = this.currentLevel.goal ? this.currentLevel.goal.vehicle : null;
    const isSkyTaxi = goalVeh === "sky_taxi";
    const isWindSkimmer = goalVeh === "wind_skimmer";
    const isMarsBike = goalVeh === "mars_bike";
    const vehicleIcon = isSkyTaxi ? "🚕" : isWindSkimmer ? "🛸" : isMarsBike ? "🏍️" : "🚙";
    const vehicleName = isSkyTaxi
      ? "Sky Taxi"
      : isWindSkimmer
        ? "Wind Skimmer"
        : isMarsBike
          ? "Mars Bike"
          : "Mars Rover";
    const headline = !won
      ? "JET SUIT DOWN!"
      : isPlanetFinale
        ? `🏆 ${planetUpper} SAVED!`
        : `${vehicleIcon} LEVEL ${this.currentLevel.number} COMPLETE!`;
    ctx.fillText(headline, this.width / 2, by + 54);

    ctx.fillStyle = "#f8fafc";
    ctx.font = "600 16px -apple-system, BlinkMacSystemFont, sans-serif";
    const subline = !won
      ? `${this.currentLevel.name}   ·   Score: ${this.score}`
      : isCampaignFinale
        ? `SKYTITAN Defeated! Zoola, Shelin, Micross & Skyshymy All Saved! · Score: ${this.score}`
        : isPlanetFinale
          ? `Escape Rocket En Route to ${nextLvl.planet}!  ·  Score: ${this.score}`
          : `${vehicleName} En Route -> ${nextLvl.name}   ·   Score: ${this.score}`;
    ctx.fillText(subline, this.width / 2, by + 94);

    ctx.fillStyle = "#fde047";
    ctx.font = "bold 15px -apple-system, BlinkMacSystemFont, sans-serif";
    const actionVerb = isSkyTaxi ? "Fly" : isWindSkimmer ? "Skim" : isMarsBike ? "Ride" : "Drive";
    const actionPrompt = !won
      ? "Press SPACE or ENTER to Try Again   ·   Press O to Switch Pilot"
      : isCampaignFinale
        ? "Press SPACE / ENTER to Play Again   ·   O : Switch Pilot"
        : isPlanetFinale
          ? `Press SPACE or ENTER to Fly to ${nextLvl.planet}!   ·   R : Replay`
          : `Press SPACE or ENTER to ${actionVerb} to Level ${this.currentLevel.number + 1}!   ·   R : Replay`;
    ctx.fillText(actionPrompt, this.width / 2, by + 142);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("R : Replay Current Level   ·   O : Switch Pilot   ·   M : Mute Sound", this.width / 2, by + 182);
    ctx.restore();
  }
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

const canvas = document.getElementById("game-canvas");
const game = new JetLaserGame(canvas);

let lastTime = performance.now();
let accumulator = 0;
const FIXED_DT = 1 / 60;

function frame(now) {
  if (game.autotestFrozen) {
    game.render();
    requestAnimationFrame(frame);
    return;
  }
  const frameDt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;
  accumulator += frameDt;

  while (accumulator >= FIXED_DT) {
    game.update(FIXED_DT, now);
    game.input.endFrame();
    accumulator -= FIXED_DT;
  }

  game.render();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
