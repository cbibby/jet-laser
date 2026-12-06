// Each of the 5 Doosha levels is ~24,000–25,000 px long (10x normal ~2,400 px levels!) and packs
// 10 distinct 2,350px Mega-Sectors combining EVERY mechanic, launcher, hazard, bucket & alien from Planets 1–4!

const TOP_COLORS = [
  "#38bdf8",
  "#fde047",
  "#f472b6",
  "#2dd4bf",
  "#a855f7",
  "#fb923c",
  "#34d399",
  "#22d3ee",
];

const GROUND_PATROLLERS = [
  "stalk_alien",
  "moon_chomper",
  "spiky_chomper",
  "sun_wobbler",
  "kite_biter",
  "petal_urchin",
  "gust_puff",
  "quill_dome",
  "flask_chomp",
  "sky_micro_mite",
];

const GROUND_SHOOTERS = [
  "frost_bellows",
  "sky_bean_blaster",
  "robot_cannon",
];

const SKY_FLIERS = [
  "magma_wing",
  "triangle_ufo",
  "squid_floater",
  "flying_robot_guard",
  "aero_spinner",
  "storm_hawk",
  "xwing_tripod",
  "cross_dart",
  "sky_horn_maw",
  "sky_tri_prism",
];

function groundEnemyHeight(type) {
  if (type === "kite_biter") return 54;
  if (type === "spiky_chomper" || type === "flask_chomp") return 52;
  if (type === "frost_bellows") return 50;
  if (
    type === "stalk_alien" ||
    type === "sun_wobbler" ||
    type === "quill_dome" ||
    type === "sky_bean_blaster" ||
    type === "robot_cannon"
  ) {
    return 48;
  }
  if (type === "gust_puff") return 46;
  if (type === "sky_micro_mite") return 30;
  return 44;
}

function buildDooshaLevel({
  number,
  id,
  name,
  subtitle,
  skyTop,
  skyBottom,
  seedOffset = 0,
  isFinale = false,
}) {
  const sectorCount = 10;
  const startEnd = 650;
  // 650 + 10 * 2410 = 24,750 -> + final dock (550 => 25,300) or Finale Boss Arena (1,550 => 26,300)!
  const zoneW = 2410;
  const width = isFinale ? 26300 : 25300;

  const platforms = [
    {
      id: `${id}-start`,
      label: `Doosha ${number} Launch Plaza`,
      x: 0,
      y: 460,
      w: startEnd,
      h: 80,
      color: "#1e1b4b",
      topColor: "#fde047",
    },
    {
      id: `${id}-start-step`,
      label: "Doosha Welcome Balcony",
      x: 340,
      y: 355,
      w: 165,
      h: 20,
      color: "#1e293b",
      topColor: "#38bdf8",
    },
  ];

  const windTunnels = [
    {
      id: `${id}-start-updraft`,
      label: "Launch Sky-Lift Vent",
      x: 545,
      y: 255,
      w: 76,
      h: 205,
      dir: "up",
      boost: 345,
    },
  ];

  const trampolines = [];
  const movingPlatforms = [];
  const hazards = [];
  const iceBuckets = [];
  const balloonAnchors = [];
  const bananaZones = [];
  const squishHalls = [];
  const gemPods = [];
  const destructibles = [];
  const enemies = [];
  const pickups = [
    {
      id: `${id}-fuel-start`,
      kind: "fuel",
      label: "Launch Fuel Tank",
      x: 495,
      y: 420,
      respawnSec: 6,
    },
  ];
  const signs = [
    {
      x: 18,
      y: 325,
      text: `PLANET DOOSHA ${number} (24,000m 10X MEGA-LEVEL!): Everything We've Built So Far!`,
    },
  ];

  for (let s = 0; s < sectorCount; s++) {
    const base = startEnd + s * zoneW;
    const themeIdx = (s + seedOffset) % 5;
    const topA = TOP_COLORS[(s * 2 + seedOffset) % TOP_COLORS.length];
    const topB = TOP_COLORS[(s * 2 + 1 + seedOffset) % TOP_COLORS.length];

    // Gap 1 (base .. base + 120): crossed from previous deck's Slingshot / Gale Tube / Updraft!
    if (s % 3 === 0) {
      hazards.push({
        id: `${id}-s${s + 1}-pit-1`,
        label: `Sector ${s + 1} Erupting Lava Pit (10s)`,
        x: base,
        y: 518,
        w: 120,
        h: 22,
        erupts: true,
        eruptPeriod: 10,
      });
    } else if (s % 3 === 1) {
      hazards.push({
        id: `${id}-s${s + 1}-pit-1`,
        kind: "storm_pit",
        label: `Sector ${s + 1} Thundercloud Pit (5s Lightning!)`,
        x: base,
        y: 498,
        w: 120,
        h: 42,
      });
    } else {
      hazards.push({
        id: `${id}-s${s + 1}-pit-1`,
        kind: "wormhole",
        label: `Sector ${s + 1} Swirling Wormhole`,
        x: base,
        y: 486,
        w: 120,
        h: 50,
        warpDestX: Math.max(138, base - 950),
        warpDestY: 391,
      });
    }

    // Deck A: base + 120 .. base + 980 (w = 860, y = 440)
    const deckAX = base + 120;
    const deckAY = 440;
    platforms.push({
      id: `${id}-s${s + 1}-deck-a`,
      label: `Sector ${s + 1} West Promenade`,
      x: deckAX,
      y: deckAY,
      w: 860,
      h: 100,
      color: "#1e293b",
      topColor: topA,
    });

    // Collectible Doosha Super-Star on Deck A (1 per sector = 10 total!)
    pickups.push({
      id: `${id}-star-${s + 1}`,
      kind: "crystal",
      label: `Doosha Super-Star #${s + 1}`,
      x: deckAX + 280,
      y: 355,
    });

    // Overhead Bucket on Deck A: rotates Ice Bucket -> Lava Bucket -> Sticky Ice Cream Dunker!
    const bucketStyle = s % 3 === 0 ? "lava" : s % 3 === 1 ? "ice_cream" : undefined;
    iceBuckets.push({
      id: `${id}-s${s + 1}-bucket`,
      ...(bucketStyle ? { style: bucketStyle } : {}),
      label:
        bucketStyle === "lava"
          ? `Sector ${s + 1} Tipping Lava Bucket (5s)`
          : bucketStyle === "ice_cream"
            ? `Sector ${s + 1} Sticky Ice Cream Dunker (5s)`
            : `Sector ${s + 1} Hailstorm Ice Bucket (5s)`,
      x: deckAX + 430,
      y: 172,
      period: 5,
      phaseShift: ((s * 1.35) % 4.2),
    });

    // Squish Hall on Sectors 2 & 7 along middle of Deck A (clear of ground enemies just like Shelin 4!)
    if (s === 2 || s === 7) {
      squishHalls.push({
        id: `${id}-s${s + 1}-squish`,
        label: `Sector ${s + 1} Piston Squish Hall`,
        x: deckAX + 180,
        w: 440,
        roofY: 168,
        roofH: 30,
        baseY: deckAY,
        bottomY: 540,
        segmentCount: 3,
        warningSec: 0.72,
        riseSpeed: 330,
      });
    } else {
      // 1. Optional Destructible Wall at `deckAX + 520` (`hp: 1` so incoming laser shatters it cleanly!), else Ground Enemy at `deckAX + 555..635`!
      if (s % 4 === 1) {
        const wallStyles = ["brick_wall", "maze", "diamond_wall"];
        const wStyle = wallStyles[(s + seedOffset) % wallStyles.length];
        destructibles.push({
          id: `${id}-s${s + 1}-wall`,
          style: wStyle,
          label: `Sector ${s + 1} Laser Barrier (Shoot!)`,
          x: deckAX + 520,
          y: deckAY - 88,
          w: 42,
          h: 88,
          hp: 1,
          color: wStyle === "diamond_wall" ? "#22d3ee" : wStyle === "maze" ? "#f43f5e" : "#ea580c",
        });
      } else if (s === 3 || s === 6 || s === 8) {
        const sType = GROUND_SHOOTERS[(Math.floor(s / 3) + seedOffset) % GROUND_SHOOTERS.length];
        const eh = groundEnemyHeight(sType);
        enemies.push({
          id: `${id}-s${s + 1}-shooter`,
          type: sType,
          label: `Sector ${s + 1} ${sType === "robot_cannon" ? "Robot Cannon" : "Guard"}`,
          x: deckAX + 650,
          y: deckAY - eh,
          ...(sType === "robot_cannon"
            ? { speed: 0, fireInterval: 4.2, hp: 1 }
            : {
                patrolMinX: deckAX + 625,
                patrolMaxX: deckAX + 680,
                speed: 58,
                fireInterval: 4.2,
                hp: 1,
              }),
        });
      } else {
        const pType = GROUND_PATROLLERS[(s + seedOffset * 2) % GROUND_PATROLLERS.length];
        const eh = groundEnemyHeight(pType);
        enemies.push({
          id: `${id}-s${s + 1}-patrol`,
          type: pType,
          label: `Sector ${s + 1} Alien Scout`,
          x: deckAX + 600,
          y: deckAY - eh,
          patrolMinX: deckAX + 565,
          patrolMaxX: deckAX + 655,
          speed: 66,
          hp: 1,
        });
      }
    }

    // Launcher at East Lip of Deck A (flush with lip so runners ALWAYS catch the launch across Gap 2!)
    const gap2X = base + 980;
    if (s % 3 === 0) {
      // Giant Sky Slingshot + Floating Poison Bananas rising in Gap 2!
      trampolines.push({
        id: `${id}-s${s + 1}-sling`,
        style: "slingshot",
        label: `Sector ${s + 1} Skybridge Slingshot`,
        x: gap2X - 92,
        y: deckAY - 36,
        w: 90,
        h: 36,
        bounceVy: -585,
        bounceVx: 350,
      });
      bananaZones.push({
        id: `${id}-s${s + 1}-bananas`,
        label: `Sector ${s + 1} Floating Poison Bananas`,
        x: gap2X + 52,
        w: 104,
        spawnY: 548,
        topY: 292,
        riseSpeed: 102,
        spawnInterval: 1.65,
      });
      hazards.push({
        id: `${id}-s${s + 1}-gap2`,
        kind: "hole",
        label: `Sector ${s + 1} Poison Banana Chasm`,
        x: gap2X,
        y: 505,
        w: 210,
        h: 35,
      });
    } else if (s % 3 === 1) {
      // Crater Catapult + Gale Boost Tube + Moving Cloud / Big Meteor Ferry over Gap 2!
      trampolines.push({
        id: `${id}-s${s + 1}-catapult`,
        style: "catapult",
        label: `Sector ${s + 1} Crater Catapult`,
        x: gap2X - 108,
        y: deckAY - 30,
        w: 106,
        h: 30,
        bounceVy: -590,
        bounceVx: 335,
      });
      windTunnels.push({
        id: `${id}-s${s + 1}-gale-bridge`,
        label: `Sector ${s + 1} Storm-Bridge Gale Tube`,
        x: gap2X - 24,
        y: 342,
        w: 255,
        h: 88,
        dir: "right",
        boost: 375,
      });
      movingPlatforms.push({
        id: `${id}-s${s + 1}-ferry`,
        style: s % 2 === 1 ? "big_meteor" : "storm_cloud",
        label: s % 2 === 1 ? `Sector ${s + 1} Big Moving Meteor` : `Sector ${s + 1} Cloud Ferry`,
        x: gap2X + 25,
        y: 265,
        w: 135,
        h: 28,
        endX: gap2X + 55,
        endY: 235,
        speed: 1.15,
        color: "#0f766e",
        topColor: "#2dd4bf",
      });
      hazards.push({
        id: `${id}-s${s + 1}-gap2`,
        kind: "storm_pit",
        label: `Sector ${s + 1} Storm Chasm`,
        x: gap2X,
        y: 498,
        w: 210,
        h: 42,
      });
    } else {
      // Bonus Sky-Shelf Super Trampoline + East-Lip Slingshot into Horizontal Gale Boost Tube!
      if (s === 2) {
        trampolines.push({
          id: `${id}-s${s + 1}-tramp`,
          label: `Sector ${s + 1} Sky-Shelf Trampoline`,
          x: base + 1190 + 588,
          y: 322,
          w: 88,
          h: 20,
          bounceVy: -525,
        });
      }
      trampolines.push({
        id: `${id}-s${s + 1}-gale-sling`,
        style: "slingshot",
        label: `Sector ${s + 1} Gale-Tube Slingshot`,
        x: gap2X - 92,
        y: deckAY - 36,
        w: 90,
        h: 36,
        bounceVy: -520,
        bounceVx: 335,
      });
      windTunnels.push({
        id: `${id}-s${s + 1}-gale`,
        label: `Sector ${s + 1} Gale Boost Tube`,
        x: gap2X - 25,
        y: 245,
        w: 270,
        h: 110,
        dir: "right",
        boost: 375,
      });
      hazards.push({
        id: `${id}-s${s + 1}-gap2`,
        label: `Sector ${s + 1} Lava Canyon`,
        x: gap2X,
        y: 518,
        w: 210,
        h: 22,
        erupts: false,
      });
    }

    // Balloon-Hanging Swinging Anchor above West Deck B on odd sectors (clear of spikes jump arc!)
    if (s % 2 === 1) {
      balloonAnchors.push({
        id: `${id}-s${s + 1}-anchor`,
        label: `Sector ${s + 1} Balloon Swinging Anchor`,
        pivotX: base + 1315,
        pivotY: 74,
        ropeLen: 86,
        maxAngle: 0.56,
        swingSpeed: 1.95,
        phase: s * 1.2,
      });
    }

    // Deck B: base + 1190 .. base + 2410 (w = 1220, y = 435)
    const deckBX = base + 1190;
    const deckBY = 435;
    platforms.push({
      id: `${id}-s${s + 1}-deck-b`,
      label: `Sector ${s + 1} East Skyway`,
      x: deckBX,
      y: deckBY,
      w: 1220,
      h: 105,
      color: "#1e293b",
      topColor: topB,
    });

    // Fuel Tank #1 & Pre-Launch Fuel Tank on Deck A so pilots always have fuel across 24,000m!
    pickups.push(
      {
        id: `${id}-s${s + 1}-fuel-1`,
        kind: "fuel",
        label: `Sector ${s + 1} Fuel Tank #1`,
        x: deckAX + 75,
        y: deckAY - 38,
        respawnSec: 5.5,
      },
      {
        id: `${id}-s${s + 1}-fuel-1b`,
        kind: "fuel",
        label: `Sector ${s + 1} Launch Fuel Tank`,
        x: deckAX + 715,
        y: deckAY - 38,
        respawnSec: 5.5,
      }
    );

    // Optional Shaking Bonus Shelf above Mid-Deck B (on even sectors) + High Shrine Gem Pod on sector 4!
    if (s % 2 === 0) {
      const shelfId = `${id}-s${s + 1}-shake`;
      platforms.push({
        id: shelfId,
        label: `Sector ${s + 1} Shaking Sky Shelf`,
        x: deckBX + 545,
        y: 342,
        w: 175,
        h: 20,
        oneWay: true,
        color: "#1e293b",
        topColor: "#f59e0b",
        collapseAfterSec: 7,
      });
      if (s === 4) {
        const shrineId = `${id}-s5-gem-shrine`;
        platforms.push({
          id: shrineId,
          label: "Doosha Golden Gem Balcony",
          x: deckBX + 545,
          y: 225,
          w: 175,
          h: 20,
          oneWay: true,
          color: "#1e1b4b",
          topColor: "#fde047",
        });
        gemPods.push({
          id: `${id}-gem-pod-1`,
          platformId: shrineId,
          label: "Doosha Power-Gem Shrine Pod",
          x: deckBX + 605,
          y: 191,
          w: 56,
          h: 34,
        });
      }
    }

    // Fuel Tanks #2, #2b & #3 on Deck B so jetpack stays topped up!
    pickups.push(
      {
        id: `${id}-s${s + 1}-fuel-2`,
        kind: "fuel",
        label: `Sector ${s + 1} Fuel Tank #2`,
        x: deckBX + 295,
        y: deckBY - 38,
        respawnSec: 5.5,
      },
      {
        id: `${id}-s${s + 1}-fuel-2b`,
        kind: "fuel",
        label: `Sector ${s + 1} Mid-Deck Fuel Tank`,
        x: deckBX + 675,
        y: deckBY - 38,
        respawnSec: 5.5,
      },
      {
        id: `${id}-s${s + 1}-fuel-3`,
        kind: "fuel",
        label: `Sector ${s + 1} Fuel Tank #3`,
        x: deckBX + 1025,
        y: deckBY - 38,
        respawnSec: 5.5,
      }
    );

    // 1. Surface Hazard at `deckBX + 410` (well past Gap 2 landing, with 300px flat landing runway BEFORE East Guard!)
    if (s % 3 === 0) {
      hazards.push({
        id: `${id}-s${s + 1}-spikes`,
        kind: "popup_spikes",
        label: `Sector ${s + 1} Pop-Up Spikes (5s)`,
        x: deckBX + 410,
        y: deckBY - 36,
        w: 62,
        h: 36,
        period: 5,
        phaseShift: (s * 0.9) % 4.5,
      });
    } else if (s % 3 === 1) {
      hazards.push({
        id: `${id}-s${s + 1}-fire`,
        kind: "popup_fire",
        label: `Sector ${s + 1} Pop-Up Fire Jet (5s)`,
        x: deckBX + 410,
        y: deckBY - 36,
        w: 58,
        h: 36,
        period: 5,
        phaseShift: (s * 1.1) % 4.5,
      });
    } else {
      platforms.push({
        id: `${id}-s${s + 1}-tornado-pad`,
        label: `Sector ${s + 1} Cyclone Balcony`,
        x: deckBX + 375,
        y: 122,
        w: 165,
        h: 18,
        oneWay: true,
        color: "#1e293b",
        topColor: "#38bdf8",
      });
      hazards.push({
        id: `${id}-s${s + 1}-tornado`,
        kind: "tornado",
        label: `Sector ${s + 1} Spinning Mini Tornado`,
        x: deckBX + 430,
        y: 64,
        w: 52,
        h: 58,
      });
    }

    // 2. Ground Patroller on flat East Runway (`deckBX + 855..975` — 350px past spikes/fire!)
    const pType2 = GROUND_PATROLLERS[(s + 5 + seedOffset) % GROUND_PATROLLERS.length];
    const eh2 = groundEnemyHeight(pType2);
    enemies.push({
      id: `${id}-s${s + 1}-patrol-b`,
      type: pType2,
      label: `Sector ${s + 1} East Guard`,
      x: deckBX + 915,
      y: deckBY - eh2,
      patrolMinX: deckBX + 855,
      patrolMaxX: deckBX + 975,
      speed: 66,
      hp: 1,
    });

    // 3. Sky Flier high above Deck B (rotates ALL 10 aerial alien types across the 10 sectors!)
    const fType = SKY_FLIERS[(s + seedOffset) % SKY_FLIERS.length];
    const isStationaryFlier = fType === "triangle_ufo" || fType === "squid_floater";
    enemies.push({
      id: `${id}-s${s + 1}-flier`,
      type: fType,
      label: `Sector ${s + 1} Sky Patrol`,
      x: deckBX + 680,
      y: fType === "squid_floater" ? 68 : 96,
      ...(isStationaryFlier
        ? { speed: 0, fireInterval: 5.2, hp: 2 }
        : {
            patrolMinX: deckBX + 580,
            patrolMaxX: deckBX + 810,
            speed: 78,
            hp: 2,
          }),
    });

    // Launcher at East Lip of Deck B (flush with lip!) to leap cleanly over the next Sector's Gap 1 (120px)!
    trampolines.push({
      id: `${id}-s${s + 1}-exit-sling`,
      style: s % 2 === 0 ? "slingshot" : "catapult",
      label: s % 2 === 0 ? `Sector ${s + 1} Exit Slingshot` : `Sector ${s + 1} Exit Catapult`,
      x: s % 2 === 0 ? deckBX + 1128 : deckBX + 1114,
      y: s % 2 === 0 ? deckBY - 36 : deckBY - 30,
      w: s % 2 === 0 ? 90 : 104,
      h: s % 2 === 0 ? 36 : 30,
      bounceVy: -455,
      bounceVx: 270,
    });

    // Milestone Signs every 2 sectors so kids see their distance across the 24,000m mega-course!
    if (s === 2 || s === 4 || s === 7 || s === 9) {
      signs.push({
        x: deckAX + 24,
        y: deckAY - 48,
        text:
          s === 4
            ? `🌟 HALFWAY ACROSS ${name.toUpperCase()}! (12,000m / 24,000m) — Keep Going!`
            : s === 9
              ? isFinale
                ? "👑 FINAL STRETCH (22,000m)! EMPEROR DOOSHADON'S ARENA AHEAD! ->"
                : "🌌 FINAL STRETCH (22,000m)! Board the Doosha Super-Cruiser ahead! ->"
              : `🚀 DOOSHA SECTOR ${s + 1}/10 (${Math.round(deckAX)}m) — Everything Mashup!`,
      });
    }
  }

  const afterSectorsX = startEnd + sectorCount * zoneW; // 23,450

  if (!isFinale) {
    // Final Dock Platform: 23,550 .. 24,000
    hazards.push({
      id: `${id}-final-gap`,
      kind: "hole",
      label: "Cruiser Dock Gap",
      x: afterSectorsX,
      y: 505,
      w: 100,
      h: 35,
    });
    platforms.push({
      id: `${id}-dock`,
      label: `Doosha Cruiser Dock #${number}`,
      x: afterSectorsX + 100,
      y: 435,
      w: width - (afterSectorsX + 100),
      h: 105,
      color: "#1e1b4b",
      topColor: "#fde047",
    });
    pickups.push({
      id: `${id}-dock-fuel`,
      kind: "fuel",
      label: "Cruiser Dock Fuel Tank",
      x: afterSectorsX + 145,
      y: 397,
      respawnSec: 6,
    });

    return {
      id,
      planetId: "doosha",
      number,
      planet: "Planet Doosha",
      name,
      subtitle,
      width,
      height: 540,
      skyTop,
      skyBottom,
      spawn: { x: 138, y: 416 },
      platforms,
      windTunnels,
      trampolines,
      movingPlatforms,
      iceBuckets,
      balloonAnchors,
      bananaZones,
      squishHalls,
      gemPods,
      hazards,
      destructibles,
      enemies,
      pickups,
      signs,
      goal: {
        id: "goal-portal",
        vehicle: "doosha_cruiser",
        label: "Doosha Warp Cruiser",
        x: width - 165,
        y: 367,
        w: 112,
        h: 68,
      },
    };
  }

  // ============================================================================
  // DOOSHA 5 GRAND 5-PLANET FINALE ARENA (x = 24,190 .. 25,000 — +22,100 from 2,090!)
  // ============================================================================
  const arenaX = afterSectorsX + 740; // 24,750 + 740 = 25,490 (810px Boss Arena => 26,300!)
  const off = arenaX - 2090;

  hazards.push({
    id: `${id}-pre-arena-gap`,
    kind: "hole",
    label: "Bridge Approach Gap",
    x: afterSectorsX,
    y: 505,
    w: 100,
    h: 35,
  });
  platforms.push(
    {
      id: `${id}-pre-arena-bridge`,
      label: "Emperor's Causeway",
      x: afterSectorsX + 100,
      y: 390,
      w: 550,
      h: 150,
      color: "#1e1b4b",
      topColor: "#f472b6",
    },
    {
      id: `${id}-pre-arena-crown`,
      label: "Emperor's Crown Balcony",
      x: afterSectorsX + 190,
      y: 235,
      w: 195,
      h: 20,
      oneWay: true,
      color: "#1e1b4b",
      topColor: "#fde047",
    }
  );
  gemPods.push({
    id: `${id}-finale-gem-pod`,
    platformId: `${id}-pre-arena-crown`,
    label: "Emperor's Super-Jetpack Gem Pod",
    x: afterSectorsX + 260,
    y: 201,
    w: 56,
    h: 34,
  });
  pickups.push({
    id: `${id}-gate-fuel`,
    kind: "fuel",
    label: "Citadel Gate Fuel Tank",
    x: afterSectorsX + 585,
    y: 352,
    respawnSec: 5,
  });
  hazards.push({
    id: `${id}-arena-moat`,
    kind: "wormhole",
    label: "Emperor's Moat Wormhole",
    x: afterSectorsX + 650,
    y: 486,
    w: 90,
    h: 50,
    warpDestX: afterSectorsX + 140,
    warpDestY: 391,
  });

  platforms.push(
    {
      id: "d5-final",
      label: "Emperor Dooshadon's Grand Finale Arena",
      x: arenaX,
      y: 440,
      w: 810,
      h: 100,
      color: "#1e1b38",
      topColor: "#fde047",
      lockOnTouchUntilBossDefeated: true,
    },
    {
      id: "d5-boss-ledge-1",
      label: "Doosha West Sky Ledge",
      x: 2140 + off,
      y: 332,
      w: 135,
      h: 20,
      oneWay: true,
      color: "#1e1b38",
      topColor: "#38bdf8",
    },
    {
      id: "d5-boss-sky-pad",
      label: "Doosha High Vault Pad",
      x: 2390 + off,
      y: 222,
      w: 120,
      h: 18,
      oneWay: true,
      color: "#1e1b38",
      topColor: "#facc15",
    },
    {
      id: "d5-boss-ledge-2",
      label: "Doosha East Sky Ledge",
      x: 2565 + off,
      y: 328,
      w: 130,
      h: 20,
      oneWay: true,
      color: "#1e1b38",
      topColor: "#38bdf8",
    }
  );

  pickups.push(
    { id: "d5-fuel-west", kind: "fuel", label: "Arena West Fuel Tank", x: 2115 + off, y: 402, respawnSec: 1.8 },
    { id: "d5-fuel-wledge", kind: "fuel", label: "West Ledge Fuel Tank", x: 2195 + off, y: 294, respawnSec: 1.8 },
    { id: "d5-fuel-vault", kind: "fuel", label: "High Vault Fuel Tank", x: 2436 + off, y: 184, respawnSec: 1.8 },
    { id: "d5-fuel-eledge", kind: "fuel", label: "East Ledge Fuel Tank", x: 2650 + off, y: 290, respawnSec: 1.8 },
    { id: "d5-fuel-east", kind: "fuel", label: "Arena East Fuel Tank", x: 2740 + off, y: 402, respawnSec: 1.8 }
  );

  signs.push({
    x: arenaX + 15,
    y: 396,
    text: "🔒 25,000m ULTIMATE BOSS! Defeat EMPEROR DOOSHADON to win Planet Doosha!",
  });

  enemies.push({
    id: "boss-dooshadon",
    type: "doosha_boss",
    label: "Dooshadon",
    x: 2505 + off,
    y: 274,
    patrolMinX: arenaX,
    patrolMaxX: width,
    jumps: true,
    smartBoss: true,
    jumpInterval: 2.05,
    speed: 146,
    fireInterval: 1.82,
    hp: 30,
  });

  return {
    id,
    planetId: "doosha",
    number,
    planet: "Planet Doosha",
    name,
    subtitle,
    width,
    height: 540,
    skyTop,
    skyBottom,
    spawn: { x: 138, y: 416 },
    platforms,
    windTunnels,
    trampolines,
    movingPlatforms,
    iceBuckets,
    balloonAnchors,
    bananaZones,
    squishHalls,
    gemPods,
    hazards,
    destructibles,
    enemies,
    pickups,
    signs,
    goal: {
      id: "goal-portal",
      vehicle: "escape_rocket",
      label: "Ultimate Escape Rocket",
      x: 2810 + off,
      y: 332,
      w: 68,
      h: 108,
    },
  };
}

export const DOOSHA_LEVELS = [
  buildDooshaLevel({
    number: 1,
    id: "doosha1",
    name: "Doosha 1: Everything Megaway",
    subtitle: "24,000m 10X Mega-Odyssey! Slingshots, Bananas, Anchors, Buckets & All 4 Planets' Aliens!",
    skyTop: "#1e1b4b",
    skyBottom: "#0f766e",
    seedOffset: 0,
  }),
  buildDooshaLevel({
    number: 2,
    id: "doosha2",
    name: "Doosha 2: Sundae & Lava Superhighway",
    subtitle: "24,000m Marathon! Ice Cream Dunkers, Lava Buckets, Squish Halls, Gale Tubes & Robot Cannons!",
    skyTop: "#311042",
    skyBottom: "#0369a1",
    seedOffset: 2,
  }),
  buildDooshaLevel({
    number: 3,
    id: "doosha3",
    name: "Doosha 3: Cyclone & Banana Odyssey",
    subtitle: "24,000m Sky-Run! Swinging Balloon Anchors, Floating Poison Bananas, Moving Meteors & Tornadoes!",
    skyTop: "#0f172a",
    skyBottom: "#7e22ce",
    seedOffset: 4,
  }),
  buildDooshaLevel({
    number: 4,
    id: "doosha4",
    name: "Doosha 4: Galactic Everything Gauntlet",
    subtitle: "24,000m All-Star Challenge! Every Trap, Launcher, Power-Gem Pod & Alien Family United!",
    skyTop: "#2a0a2e",
    skyBottom: "#b45309",
    seedOffset: 6,
  }),
  buildDooshaLevel({
    number: 5,
    id: "doosha5",
    name: "Doosha 5: Emperor Dooshadon's Citadel",
    subtitle: "25,000m 5-Planet Grand Finale! Conquer 10 Everything-Sectors & defeat EMPEROR DOOSHADON!",
    skyTop: "#090d24",
    skyBottom: "#be185d",
    seedOffset: 8,
    isFinale: true,
  }),
];
