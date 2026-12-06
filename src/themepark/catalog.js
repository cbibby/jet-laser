// Grid unit: 1 voxel cell = 2.0 world units (GRID_SIZE = 2).

export const GRID_SIZE = 2;

export const CATEGORIES = [
  { id: "tracks", label: "🎢 Track Pieces", short: "Tracks", accent: "#ef4444" },
  { id: "bricks", label: "🧱 Bricks & Shapes", short: "Bricks", accent: "#facc15" },
  { id: "on_track", label: "🏎️ On the Track", short: "Karts & Tunnels", accent: "#38bdf8" },
  { id: "statues", label: "🦖 Statues", short: "Statues", accent: "#22c55e" },
  { id: "items", label: "💡 Park Items", short: "Items", accent: "#94a3b8" },
  { id: "huts", label: "🏠 Huts", short: "Huts", accent: "#f472b6" },
];

export const CATALOG = [
  // =========================================================================
  // =========================================================================
  { id: "track_straight", name: "Straight Track", category: "tracks", icon: "➖", color: "#ef4444", superSpeed: false, trackKind: "straight" },
  { id: "track_straight_super", name: "Super Speed Straight", category: "tracks", icon: "⚡", color: "#06b6d4", superSpeed: true, trackKind: "straight" },
  { id: "track_speed_up", name: "Speed Up Booster", category: "tracks", icon: "🚀", color: "#facc15", superSpeed: true, boostMult: 2.2, trackKind: "speed_up" },
  { id: "track_up", name: "Up Track", category: "tracks", icon: "📈", color: "#f97316", superSpeed: false, trackKind: "up" },
  { id: "track_up_super", name: "Super Speed Up Track", category: "tracks", icon: "⚡📈", color: "#22d3ee", superSpeed: true, trackKind: "up" },
  { id: "track_down", name: "Down Track", category: "tracks", icon: "📉", color: "#fb7185", superSpeed: false, trackKind: "down" },
  { id: "track_down_super", name: "Super Speed Down Track", category: "tracks", icon: "⚡📉", color: "#38bdf8", superSpeed: true, trackKind: "down" },
  { id: "track_turn_left", name: "Turn Left", category: "tracks", icon: "↰", color: "#ef4444", superSpeed: false, trackKind: "turn_left" },
  { id: "track_turn_left_super", name: "Super Speed Turn Left", category: "tracks", icon: "⚡↰", color: "#06b6d4", superSpeed: true, trackKind: "turn_left" },
  { id: "track_turn_right", name: "Turn Right", category: "tracks", icon: "↱", color: "#ef4444", superSpeed: false, trackKind: "turn_right" },
  { id: "track_turn_right_super", name: "Super Speed Turn Right", category: "tracks", icon: "⚡↱", color: "#06b6d4", superSpeed: true, trackKind: "turn_right" },
  { id: "track_turn_back", name: "Turn Back (U-Turn)", category: "tracks", icon: "↩️", color: "#a855f7", superSpeed: false, trackKind: "turn_back" },
  { id: "track_turn_back_super", name: "Super Speed Turn Back", category: "tracks", icon: "⚡↩️", color: "#c084fc", superSpeed: true, trackKind: "turn_back" },
  { id: "track_up_down", name: "Up Then Down Hill", category: "tracks", icon: "⛰️", color: "#f59e0b", superSpeed: false, trackKind: "up_down" },
  { id: "track_up_down_super", name: "Super Speed Up-Down", category: "tracks", icon: "⚡⛰️", color: "#fde047", superSpeed: true, trackKind: "up_down" },
  { id: "track_down_up", name: "Down Then Up Dip", category: "tracks", icon: "🌊", color: "#3b82f6", superSpeed: false, trackKind: "down_up" },
  { id: "track_down_up_super", name: "Super Speed Down-Up", category: "tracks", icon: "⚡🌊", color: "#60a5fa", superSpeed: true, trackKind: "down_up" },
  { id: "track_loop", name: "Loop the Loop", category: "tracks", icon: "➰", color: "#ec4899", superSpeed: false, trackKind: "loop" },
  { id: "track_loop_super", name: "Super Speed Loop", category: "tracks", icon: "⚡➰", color: "#f472b6", superSpeed: true, trackKind: "loop" },
  { id: "track_corkscrew", name: "Corkscrew", category: "tracks", icon: "🌀", color: "#8b5cf6", superSpeed: false, trackKind: "corkscrew" },
  { id: "track_corkscrew_super", name: "Super Speed Corkscrew", category: "tracks", icon: "⚡🌀", color: "#22d3ee", superSpeed: true, trackKind: "corkscrew" },
  { id: "track_spiral_up", name: "Spiral Up", category: "tracks", icon: "🔼", color: "#10b981", superSpeed: false, trackKind: "spiral_up" },
  { id: "track_spiral_up_super", name: "Super Speed Spiral Up", category: "tracks", icon: "⚡🔼", color: "#34d399", superSpeed: true, trackKind: "spiral_up" },
  { id: "track_spiral_down", name: "Spiral Down", category: "tracks", icon: "🔽", color: "#14b8a6", superSpeed: false, trackKind: "spiral_down" },
  { id: "track_spiral_down_super", name: "Super Speed Spiral Down", category: "tracks", icon: "⚡🔽", color: "#2dd4bf", superSpeed: true, trackKind: "spiral_down" },

  // =========================================================================
  // 2. THINGS THAT GO ON THE TRACK (Tunnels + 4 Rideable Coaster Karts!)
  // =========================================================================
  { id: "track_tunnel", name: "Coaster Tunnel", category: "on_track", icon: "🚇", color: "#6366f1", isTunnel: true },
  { id: "kart_space", name: "Space Kart", category: "on_track", icon: "🛸", color: "#38bdf8", isKart: true, kartStyle: "space" },
  { id: "kart_dino", name: "Dino Kart", category: "on_track", icon: "🦖", color: "#22c55e", isKart: true, kartStyle: "dino" },
  { id: "kart_jet", name: "Jet Kart", category: "on_track", icon: "🚀", color: "#f97316", isKart: true, kartStyle: "jet" },
  { id: "kart_adventure", name: "Adventure Kart", category: "on_track", icon: "🧭", color: "#eab308", isKart: true, kartStyle: "adventure" },

  // =========================================================================
  // =========================================================================
  { id: "statue_trex", name: "T-Rex", category: "statues", icon: "🦖", color: "#16a34a" },
  { id: "statue_ghost", name: "Ghost", category: "statues", icon: "👻", color: "#e0f2fe" },
  { id: "statue_tiger", name: "Tiger", category: "statues", icon: "🐯", color: "#f97316" },
  { id: "statue_giraffe", name: "Giraffe", category: "statues", icon: "🦒", color: "#facc15" },
  { id: "statue_elephant", name: "Elephant", category: "statues", icon: "🐘", color: "#94a3b8" },
  { id: "statue_crocodile", name: "Crocodile", category: "statues", icon: "🐊", color: "#15803d" },
  { id: "statue_owl", name: "Owl", category: "statues", icon: "🦉", color: "#92400e" },
  { id: "statue_robin", name: "Robin", category: "statues", icon: "🐦", color: "#dc2626" },
  { id: "statue_danger_sign", name: "Danger Sign", category: "statues", icon: "⚠️", color: "#facc15" },
  { id: "statue_keep_away_sign", name: "Keep Away Sign", category: "statues", icon: "🚫", color: "#ef4444" },
  { id: "statue_tnt", name: "TNT", category: "statues", icon: "🧨", color: "#dc2626" },
  { id: "statue_screaming", name: "People Screaming", category: "statues", icon: "😱", color: "#fb7185" },
  { id: "statue_flowers", name: "Flowers", category: "statues", icon: "🌸", color: "#ec4899" },
  { id: "statue_cars", name: "Cars", category: "statues", icon: "🚗", color: "#ef4444" },
  { id: "statue_xwing", name: "X-Wing", category: "statues", icon: "✈️", color: "#e2e8f0" },
  { id: "statue_falcon", name: "Millennium Falcon", category: "statues", icon: "🛸", color: "#cbd5e1" },
  { id: "statue_vader", name: "Darth Vader", category: "statues", icon: "⚔️", color: "#1e293b" },
  { id: "statue_butterflies", name: "Butterflies", category: "statues", icon: "🦋", color: "#c084fc" },
  { id: "statue_snowflakes", name: "Snowflakes", category: "statues", icon: "❄️", color: "#7dd3fc" },

  // =========================================================================
  // 4. PARK ITEMS (Lights & Scaffolding)
  // =========================================================================
  { id: "item_lights", name: "Park Lights", category: "items", icon: "💡", color: "#fef08a", isLight: true },
  { id: "item_scaffolding", name: "Scaffolding", category: "items", icon: "🏗️", color: "#94a3b8" },

  // =========================================================================
  // =========================================================================
  { id: "brick_red", name: "Red Brick", category: "bricks", icon: "🟥", color: "#ef4444", isBrick: true },
  { id: "brick_orange", name: "Orange Brick", category: "bricks", icon: "🟧", color: "#f97316", isBrick: true },
  { id: "brick_yellow", name: "Yellow Brick", category: "bricks", icon: "🟨", color: "#facc15", isBrick: true },
  { id: "brick_green", name: "Green Brick", category: "bricks", icon: "🟩", color: "#22c55e", isBrick: true },
  { id: "brick_blue", name: "Blue Brick", category: "bricks", icon: "🟦", color: "#3b82f6", isBrick: true },
  { id: "brick_purple", name: "Purple Brick", category: "bricks", icon: "🟪", color: "#9333ea", isBrick: true },
  { id: "brick_pink", name: "Pink Brick", category: "bricks", icon: "🩷", color: "#ec4899", isBrick: true },
  { id: "brick_white", name: "White Brick", category: "bricks", icon: "⬜", color: "#f1f5f9", isBrick: true },
  { id: "brick_gray", name: "Gray Brick", category: "bricks", icon: "🪨", color: "#64748b", isBrick: true },
  { id: "brick_brown", name: "Brown Brick", category: "bricks", icon: "🟫", color: "#92400e", isBrick: true },
  { id: "brick_black", name: "Black Brick", category: "bricks", icon: "⬛", color: "#1e293b", isBrick: true },
  { id: "brick_gold", name: "Gold Brick", category: "bricks", icon: "🪙", color: "#fbbf24", isBrick: true, metallic: true },
  { id: "brick_rainbow", name: "Rainbow Brick", category: "bricks", icon: "🌈", color: "#f472b6", isBrick: true, rainbow: true },

  // Cool Buildable Shapes (Stairs, Sloped Roofs, Castle Walls, Fences, Pillars, Arches & Glass!)
  { id: "brick_stairs_red", name: "Red Brick Stairs", category: "bricks", icon: "🪜", color: "#ef4444", brickShape: "stairs" },
  { id: "brick_stairs_gray", name: "Castle Stone Stairs", category: "bricks", icon: "🏰", color: "#64748b", brickShape: "stairs" },
  { id: "brick_stairs_gold", name: "Gold Palace Stairs", category: "bricks", icon: "👑", color: "#fbbf24", brickShape: "stairs", metallic: true },
  { id: "brick_roof_red", name: "Red Sloped Roof", category: "bricks", icon: "🔺", color: "#dc2626", brickShape: "roof" },
  { id: "brick_roof_blue", name: "Blue Sloped Roof", category: "bricks", icon: "🔷", color: "#2563eb", brickShape: "roof" },
  { id: "brick_roof_purple", name: "Magic Castle Roof", category: "bricks", icon: "🔮", color: "#9333ea", brickShape: "roof" },
  { id: "brick_wall_stone", name: "Castle Battlement Wall", category: "bricks", icon: "🧱", color: "#64748b", brickShape: "battlement" },
  { id: "brick_wall_fence", name: "Park Railing Fence", category: "bricks", icon: "🚧", color: "#f8fafc", brickShape: "fence" },
  { id: "brick_pillar_white", name: "Marble Pillar", category: "bricks", icon: "🏛️", color: "#f1f5f9", brickShape: "pillar" },
  { id: "brick_arch_rainbow", name: "Rainbow Archway", category: "bricks", icon: "🌈", color: "#ec4899", brickShape: "arch", rainbow: true },
  { id: "brick_glass_clear", name: "Sky Glass Block", category: "bricks", icon: "🪟", color: "#bae6fd", brickShape: "glass" },
  { id: "brick_glass_neon", name: "Neon Cyber Glass", category: "bricks", icon: "✨", color: "#22d3ee", brickShape: "neon_glass" },

  // =========================================================================
  // 5. HUTS (Ticket Hut, Gift Shop, House Hut!)
  // =========================================================================
  { id: "hut_ticket", name: "Ticket Hut", category: "huts", icon: "🎟️", color: "#ef4444" },
  { id: "hut_gift", name: "Gift Shop", category: "huts", icon: "🎁", color: "#a855f7" },
  { id: "hut_house", name: "House Hut", category: "huts", icon: "🏡", color: "#38bdf8" },
];

export const CATALOG_BY_ID = new Map(CATALOG.map((item) => [item.id, item]));

export const DEFAULT_HOTBAR = [
  "track_straight",
  "track_up",
  "track_down",
  "track_turn_left",
  "track_turn_right",
  "track_loop",
  "track_corkscrew_super",
  "kart_jet",
  "statue_trex",
];

// ============================================================================
// Exact Track Curve & Grid-Snap Math (Entry at local (0, 0.32, -1) heading +Z!)
// ============================================================================
export const DIR_VECTORS = [
  { dx: 0, dz: 1 },  // rot 0: +Z
  { dx: 1, dz: 0 },  // rot 1: +X (Left of +Z)
  { dx: 0, dz: -1 }, // rot 2: -Z
  { dx: -1, dz: 0 }, // rot 3: -X (Right of +Z)
];

export function rotateLocalOffset(dx, dz, rot) {
  const r = ((rot % 4) + 4) % 4;
  if (r === 0) return { dx, dz };
  if (r === 1) return { dx: dz, dz: -dx };
  if (r === 2) return { dx: -dx, dz: -dz };
  return { dx: -dz, dz: dx };
}

export function rotateLocalPoint(lx, ly, lz, rot) {
  const r = ((rot % 4) + 4) % 4;
  if (r === 0) return { x: lx, y: ly, z: lz };
  if (r === 1) return { x: lz, y: ly, z: -lx };
  if (r === 2) return { x: -lx, y: ly, z: -lz };
  return { x: -lz, y: ly, z: lx };
}

const RAIL_Y = 0.32;

export function getTrackSpec(trackKind) {
  switch (trackKind) {
    case "straight":
    case "speed_up":
      return {
        exitDelta: { dx: 0, dy: 0, dz: 1 },
        exitDirOffset: 0,
        arcLength: 2.0,
        segments: 8,
        sample(t) {
          return {
            x: 0,
            y: RAIL_Y,
            z: -1 + 2 * t,
            ux: 0,
            uy: 1,
            uz: 0,
          };
        },
      };

    case "up":
      return {
        exitDelta: { dx: 0, dy: 1, dz: 1 },
        exitDirOffset: 0,
        arcLength: 2.85,
        segments: 12,
        sample(t) {
          // Smooth S-curve rise from y=0.32 to y=2.32
          const s = t * t * (3 - 2 * t);
          return {
            x: 0,
            y: RAIL_Y + GRID_SIZE * s,
            z: -1 + 2 * t,
            ux: 0,
            uy: 1,
            uz: 0,
          };
        },
      };

    case "down":
      return {
        exitDelta: { dx: 0, dy: -1, dz: 1 },
        exitDirOffset: 0,
        arcLength: 2.85,
        segments: 12,
        sample(t) {
          const s = t * t * (3 - 2 * t);
          return {
            x: 0,
            y: RAIL_Y - GRID_SIZE * s,
            z: -1 + 2 * t,
            ux: 0,
            uy: 1,
            uz: 0,
          };
        },
      };

    case "turn_left":
      // Enters (0, RAIL_Y, -1) heading +Z -> curves smoothly to (+1, RAIL_Y, 0) heading +X
      return {
        exitDelta: { dx: 1, dy: 0, dz: 0 },
        exitDirOffset: 1,
        arcLength: 1.65,
        segments: 14,
        sample(t) {
          const a = t * (Math.PI / 2);
          const bank = Math.sin(t * Math.PI) * 0.28;
          return {
            x: 1 - Math.cos(a),
            y: RAIL_Y,
            z: -1 + Math.sin(a),
            ux: bank * Math.cos(a),
            uy: 1,
            uz: -bank * Math.sin(a),
          };
        },
      };

    case "turn_right":
      // Enters (0, RAIL_Y, -1) heading +Z -> curves smoothly to (-1, RAIL_Y, 0) heading -X
      return {
        exitDelta: { dx: -1, dy: 0, dz: 0 },
        exitDirOffset: 3,
        arcLength: 1.65,
        segments: 14,
        sample(t) {
          const a = t * (Math.PI / 2);
          const bank = Math.sin(t * Math.PI) * 0.28;
          return {
            x: -(1 - Math.cos(a)),
            y: RAIL_Y,
            z: -1 + Math.sin(a),
            ux: -bank * Math.cos(a),
            uy: 1,
            uz: -bank * Math.sin(a),
          };
        },
      };

    case "turn_back":
      // 180-degree U-turn! Enters (0, RAIL_Y, -1) heading +Z -> loops around to (+2, RAIL_Y, -1) heading -Z!
      // Next cell is (dx=1, dy=0, dz=-1) with rot+2 (whose entry is at (2, RAIL_Y, -1))!
      return {
        exitDelta: { dx: 1, dy: 0, dz: -1 },
        exitDirOffset: 2,
        arcLength: 3.6,
        segments: 20,
        sample(t) {
          const a = t * Math.PI;
          const bank = Math.sin(a) * 0.4;
          return {
            x: 1 - Math.cos(a),
            y: RAIL_Y,
            z: -1 + Math.sin(a) * 1.45,
            ux: bank * Math.cos(a),
            uy: 1,
            uz: -bank * Math.sin(a),
          };
        },
      };

    case "up_down":
      // Camelback airtime hill spanning 2 cells forward!
      return {
        exitDelta: { dx: 0, dy: 0, dz: 2 },
        exitDirOffset: 0,
        arcLength: 5.4,
        segments: 20,
        sample(t) {
          const bump = Math.sin(t * Math.PI);
          return {
            x: 0,
            y: RAIL_Y + bump * bump * 2.4,
            z: -1 + 4 * t,
            ux: 0,
            uy: 1,
            uz: 0,
          };
        },
      };

    case "down_up":
      // Thrilling valley dip spanning 2 cells forward!
      return {
        exitDelta: { dx: 0, dy: 0, dz: 2 },
        exitDirOffset: 0,
        arcLength: 5.2,
        segments: 20,
        sample(t) {
          const dip = Math.sin(t * Math.PI);
          return {
            x: 0,
            y: RAIL_Y - dip * dip * 1.45,
            z: -1 + 4 * t,
            ux: 0,
            uy: 1,
            uz: 0,
          };
        },
      };

    case "loop":
      // Full 360° vertical Loop-the-Loop spanning 2 cells forward (`z = -1 .. +3`), peaking at +5.8m high!
      return {
        exitDelta: { dx: 0, dy: 0, dz: 2 },
        exitDirOffset: 0,
        arcLength: 16.5,
        segments: 44,
        sample(t) {
          // Approach [0..0.15], Loop [0.15..0.85], Exit [0.85..1.0]
          if (t < 0.15) {
            const u = t / 0.15;
            return { x: -0.35 * u, y: RAIL_Y, z: -1 + 2.0 * u, ux: 0, uy: 1, uz: 0 };
          }
          if (t > 0.85) {
            const u = (t - 0.85) / 0.15;
            return { x: 0.35 * (1 - u), y: RAIL_Y, z: 1 + 2.0 * u, ux: 0, uy: 1, uz: 0 };
          }
          const u = (t - 0.15) / 0.7; // 0..1 around loop
          const theta = u * Math.PI * 2;
          const R = 2.65;
          const z = 1 + Math.sin(theta) * R * 0.92;
          const y = RAIL_Y + R * (1 - Math.cos(theta));
          const x = -0.35 + 0.7 * u;
          // Up vector points inward toward loop center so pilot goes completely UPSIDE DOWN at top!
          const uy = Math.cos(theta);
          const uz = -Math.sin(theta);
          return { x, y, z, ux: 0, uy, uz };
        },
      };

    case "corkscrew":
      // Full 360° barrel-roll Corkscrew spanning 3 cells forward (`z = -1 .. +5`)!
      return {
        exitDelta: { dx: 0, dy: 0, dz: 3 },
        exitDirOffset: 0,
        arcLength: 14.5,
        segments: 40,
        sample(t) {
          const theta = t * Math.PI * 2;
          const env = Math.sin(t * Math.PI);
          const r = 1.45 * env;
          const x = Math.sin(theta) * r;
          const y = RAIL_Y + (1 - Math.cos(theta)) * r;
          const z = -1 + 6 * t;
          // Roll up-vector full 360°!
          const ux = -Math.sin(theta);
          const uy = Math.cos(theta);
          return { x, y, z, ux, uy, uz: 0 };
        },
      };

    case "spiral_up":
      // Full 360° rising helix climbing 2 grid levels (+4 world units) and exiting 1 cell forward!
      return {
        exitDelta: { dx: 0, dy: 2, dz: 1 },
        exitDirOffset: 0,
        arcLength: 16.0,
        segments: 40,
        sample(t) {
          const theta = t * Math.PI * 2;
          const R = 2.15;
          const x = R * (1 - Math.cos(theta));
          const z = -1 + 2 * t + Math.sin(theta) * R;
          const y = RAIL_Y + 4.0 * t;
          const bank = Math.sin(t * Math.PI) * 0.35;
          return {
            x,
            y,
            z,
            ux: bank * Math.cos(theta),
            uy: 1,
            uz: -bank * Math.sin(theta),
          };
        },
      };

    case "spiral_down":
      // Full 360° descending helix dropping 2 grid levels (-4 world units) and exiting 1 cell forward!
      return {
        exitDelta: { dx: 0, dy: -2, dz: 1 },
        exitDirOffset: 0,
        arcLength: 16.0,
        segments: 40,
        sample(t) {
          const theta = t * Math.PI * 2;
          const R = 2.15;
          const x = -R * (1 - Math.cos(theta));
          const z = -1 + 2 * t + Math.sin(theta) * R;
          const y = RAIL_Y - 4.0 * t;
          const bank = Math.sin(t * Math.PI) * 0.35;
          return {
            x,
            y,
            z,
            ux: -bank * Math.cos(theta),
            uy: 1,
            uz: -bank * Math.sin(theta),
          };
        },
      };

    default:
      return getTrackSpec("straight");
  }
}

export function getNextTrackCell(gx, gy, gz, rot, itemId) {
  const item = CATALOG_BY_ID.get(itemId);
  if (!item || !item.trackKind) return null;
  const spec = getTrackSpec(item.trackKind);
  const rd = rotateLocalOffset(spec.exitDelta.dx, spec.exitDelta.dz, rot);
  return {
    gx: gx + rd.dx,
    gy: Math.max(0, gy + spec.exitDelta.dy),
    gz: gz + rd.dz,
    rot: (rot + spec.exitDirOffset) % 4,
  };
}
