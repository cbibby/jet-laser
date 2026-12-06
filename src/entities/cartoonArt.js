// Cleaned-up Cartoon-Style Creature & Prop Renderers

import { drawPilotSprite } from "./pilots.js";

const INK = "#0f172a";

/**
 * Smooth round chomping alien with wedge mouth and 3 curved eyes.
 */
export function drawMoonChomper(ctx, { x, y, w, h, facing = 1, timeSec = 0 }) {
  ctx.save();
  const hover = Math.sin(timeSec * 6.5 + x * 0.03) * 3.5;
  const cx = x + w / 2;
  const cy = y + h / 2 + hover;
  const r = Math.min(w, h) * 0.45;

  ctx.translate(cx, cy);
  ctx.scale(facing, 1);

  // Animated chomping mouth angle (opens wide & snaps shut!)
  const chomp = 0.08 + 0.28 * Math.abs(Math.sin(timeSec * 7.5 + x * 0.02));

  // Inner mouth cavity (visible behind open jaw)
  ctx.fillStyle = "#4c1d95";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, -chomp, chomp);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  // Cute cartoon tongue inside mouth
  if (chomp > 0.16) {
    ctx.fillStyle = "#fb7185";
    ctx.beginPath();
    ctx.ellipse(r * 0.35, r * 0.16, r * 0.24, r * 0.12, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Main glossy teal-lime chomper body
  ctx.fillStyle = "#2dd4bf";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-r * 0.12, 0);
  ctx.arc(0, 0, r, chomp, Math.PI * 2 - chomp, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cartoon cel-shade glossy highlight on upper rim
  ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.76, Math.PI * 1.18, Math.PI * 1.55);
  ctx.stroke();

  // 3 eyes curving down along the cheek (1 larger top eye + 2 smaller curved eyes)
  const eyes = [
    { ex: -r * 0.05, ey: -r * 0.48, er: 4.3 },
    { ex: -r * 0.36, ey: -r * 0.14, er: 3.3 },
    { ex: -r * 0.44, ey: r * 0.22, er: 3.0 },
  ];
  eyes.forEach((e) => drawCartoonEye(ctx, e.ex, e.ey, e.er, 1.1, -0.3));

  ctx.restore();
}

/**
 * Chomping alien with 3 spiky crests on top and 3 diagonal eyes!
 */
export function drawSpikyChomper(ctx, { x, y, w, h, facing = 1, timeSec = 0 }) {
  ctx.save();
  const hover = Math.sin(timeSec * 7.2 + x * 0.03) * 4;
  const cx = x + w / 2;
  const cy = y + h / 2 + 3 + hover;
  const r = Math.min(w, h) * 0.41;

  ctx.translate(cx, cy);
  ctx.scale(facing, 1);

  const chomp = 0.1 + 0.3 * Math.abs(Math.sin(timeSec * 8.5 + x * 0.02));

  // 3 Cartoon Spiky Crests on top-back of head
  const spikes = [
    { a1: -2.55, tipA: -2.32, a2: -2.08, len: r * 1.52, color: "#facc15" },
    { a1: -2.08, tipA: -1.82, a2: -1.56, len: r * 1.56, color: "#fb923c" },
    { a1: -1.56, tipA: -1.30, a2: -1.05, len: r * 1.48, color: "#facc15" },
  ];
  spikes.forEach((sp) => {
    ctx.fillStyle = sp.color;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(Math.cos(sp.a1) * (r * 0.85), Math.sin(sp.a1) * (r * 0.85));
    ctx.lineTo(Math.cos(sp.tipA) * sp.len, Math.sin(sp.tipA) * sp.len);
    ctx.lineTo(Math.cos(sp.a2) * (r * 0.85), Math.sin(sp.a2) * (r * 0.85));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Inner mouth shadow
  ctx.fillStyle = "#3b0764";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.9, -chomp, chomp);
  ctx.lineTo(-r * 0.15, 0);
  ctx.closePath();
  ctx.fill();

  // Main berry-magenta body
  ctx.fillStyle = "#ec4899";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-r * 0.15, 0);
  ctx.arc(0, 0, r, chomp, Math.PI * 2 - chomp, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy cheek shine
  ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.74, Math.PI * 0.7, Math.PI * 1.05);
  ctx.stroke();

  // 3 Diagonal Eyes lined up along upper head!
  const diagEyes = [
    { ex: r * 0.18, ey: -r * 0.56, er: 3.4 },
    { ex: -r * 0.08, ey: -r * 0.34, er: 3.2 },
    { ex: -r * 0.32, ey: -r * 0.12, er: 3.0 },
  ];
  diagEyes.forEach((e) => drawCartoonEye(ctx, e.ex, e.ey, e.er, 1.0, 0));

  ctx.restore();
}

/**
 * Rounded arch body, 2 tall bulb antennae, 3 triangle eyes, 2 splayed legs + center dangler!
 */
export function drawStalkAlien(ctx, { x, y, w, h, facing = 1, timeSec = 0, isBoss = false, hurtFlash = false }) {
  ctx.save();
  const scale = Math.min(w / 46, h / 48);
  const bounce = Math.sin(timeSec * (isBoss ? 4.2 : 6) + x * 0.04) * (isBoss ? 5 : 3);
  const cx = x + w / 2;
  const cy = y + h / 2 + 2 * scale + bounce;

  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  if (hurtFlash) {
    ctx.globalAlpha = 0.6;
  }

  // Boss royal energy aura & crown spikes!
  if (isBoss) {
    ctx.fillStyle = "rgba(168, 85, 247, 0.16)";
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();

    // Mini gold boss crown right between the stalks!
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, -13);
    ctx.lineTo(-7, -20);
    ctx.lineTo(-2.5, -16);
    ctx.lineTo(0, -22);
    ctx.lineTo(2.5, -16);
    ctx.lineTo(7, -20);
    ctx.lineTo(6, -13);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Two springy antenna stalks with big glossy pom-pom bulbs
  const sway = Math.sin(timeSec * 8) * 2.5;
  [-1, 1].forEach((side) => {
    const bx = side * 16 + sway * side * 0.5;
    const by = -18 + Math.cos(timeSec * 8 + side) * 1.5;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(side * 9, -8);
    ctx.quadraticCurveTo(side * 14, -14, bx, by);
    ctx.stroke();

    // Big round bulb at tip
    ctx.fillStyle = "#a855f7";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f5d0fe";
    ctx.beginPath();
    ctx.arc(bx - 1.4, by - 1.4, 1.5, 0, Math.PI * 2);
    ctx.fill();
  });

  // Center hanging tongue / middle leg behind arch
  const midSwing = Math.sin(timeSec * 9) * 2.5;
  ctx.fillStyle = "#fb7185";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-4.5, 4);
  ctx.quadraticCurveTo(-5 + midSwing, 19, midSwing, 20);
  ctx.quadraticCurveTo(5 + midSwing, 19, 4.5, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main arched alien body with two wide splayed outer legs!
  const legSpread = Math.sin(timeSec * 7) * 2;
  ctx.fillStyle = "#84cc16";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = "round";
  ctx.beginPath();
  // Top dome
  ctx.moveTo(-13, -2);
  ctx.bezierCurveTo(-13, -17, 13, -17, 13, -2);
  // Right splayed leg
  ctx.quadraticCurveTo(17, 8, 20 + legSpread, 17);
  ctx.quadraticCurveTo(18 + legSpread, 21, 13 + legSpread * 0.6, 17);
  // Inner arch under belly
  ctx.quadraticCurveTo(6, 6, 0, 6);
  ctx.quadraticCurveTo(-6, 6, -13 - legSpread * 0.6, 17);
  // Left splayed leg foot
  ctx.quadraticCurveTo(-18 - legSpread, 21, -20 - legSpread, 17);
  ctx.quadraticCurveTo(-17, 8, -13, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glossy forehead highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.beginPath();
  ctx.ellipse(-3, -10, 5, 2.2, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // 3 Eyes in a Triangle (1 top center, 2 lower sides)
  const lookX = facing * 0.9;
  drawCartoonEye(ctx, 0, -8, 3.2, lookX, 0);
  drawCartoonEye(ctx, -6.5, -1.5, 3.4, lookX, 0);
  drawCartoonEye(ctx, 6.5, -1.5, 3.4, lookX, 0);

  ctx.restore();
}

/**
 * Double-outlined cartoon triangle craft with bottom plasma pod & swooshing exhaust fin!
 */
export function drawTriangleUfo(ctx, { x, y, w, h, facing = -1, timeSec = 0 }) {
  ctx.save();
  const hover = Math.sin(timeSec * 5.5 + x * 0.02) * 3;
  const cx = x + w / 2;
  const cy = y + h / 2 + hover;

  ctx.translate(cx, cy);

  // Bottom swooshing plasma exhaust plume (pointing opposite facing direction)
  const flicker = 8 + Math.sin(timeSec * 22) * 4;
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = "#f97316";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 10);
  ctx.lineTo(-facing * (14 + flicker), 13);
  ctx.lineTo(-facing * 8, 17);
  ctx.lineTo(-facing * (16 + flicker * 0.7), 20);
  ctx.lineTo(2 * facing, 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom thruster / blaster pod claw under the triangle
  ctx.fillStyle = "#64748b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-6, 7);
  ctx.lineTo(0, 21);
  ctx.lineTo(7, 7);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing blaster core inside bottom pod
  ctx.fillStyle = "#38bdf8";
  ctx.beginPath();
  ctx.arc(0.5, 12, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Outer Cartoon Triangle Hull
  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(24, 8);
  ctx.lineTo(-24, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner Nested Triangle (glowing gold/orange core!)
  const pulse = 0.8 + 0.2 * Math.sin(timeSec * 8);
  ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(14, 4);
  ctx.lineTo(-14, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Dual rocket tanks with rounded tops, side mini-blaster wings, and twin flames!
 */
export function drawTwinJetBooster(ctx, { x, y, w = 28, h = 30, timeSec = 0, recharging = false }) {
  ctx.save();
  if (recharging) {
    ctx.globalAlpha = 0.28;
  }
  const bob = Math.sin(timeSec * 5 + x * 0.05) * 4;
  const cx = x + w / 2;
  const cy = y + h / 2 + bob;

  ctx.translate(cx, cy);
  ctx.rotate(-0.18);

  // Side mini-blaster wing pods
  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.fillRect(-14, -4, 5, 7);
  ctx.strokeRect(-14, -4, 5, 7);
  ctx.fillRect(9, -4, 5, 7);
  ctx.strokeRect(9, -4, 5, 7);

  // Twin bottom rocket flames
  [-5.5, 5.5].forEach((tx, idx) => {
    const fl = 6 + Math.sin(timeSec * 20 + idx * 2) * 3;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(tx - 4, 9);
    ctx.lineTo(tx, 9 + fl);
    ctx.lineTo(tx + 4, 9);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(tx - 2.2, 9);
    ctx.lineTo(tx, 9 + fl * 0.6);
    ctx.lineTo(tx + 2.2, 9);
    ctx.closePath();
    ctx.fill();
  });

  // Center bridge plate
  ctx.fillStyle = "#10b981";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(-5, -8, 10, 16);
  ctx.strokeRect(-5, -8, 10, 16);

  // Left & Right Twin Rocket Cylinders with rounded dome caps
  [-6, 6].forEach((tx) => {
    ctx.fillStyle = "#f8fafc";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.roundRect(tx - 4.5, -12, 9, 21, [5, 5, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Emerald fuel stripe
    ctx.fillStyle = "#10b981";
    ctx.fillRect(tx - 3, -3, 6, 7);
  });

  ctx.restore();
}

/**
 * Cartoon square blocks with glowing L- and U-shaped geometric maze corridors!
 */
export function drawMazeBarrier(ctx, { x, y, w, h, hp, maxHp = 3, timeSec = 0 }) {
  ctx.save();
  // Draw stacked cartoon maze squares inside (x, y, w, h)
  const blockCount = Math.max(1, Math.round(h / w));
  const cellH = h / blockCount;

  for (let i = 0; i < blockCount; i++) {
    const bx = x;
    const by = y + i * cellH;

    // Outer cartoon cube
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(bx, by, w, cellH, 6);
    ctx.fill();
    ctx.stroke();

    // Inner bevel frame
    const glowColor = hp === 1 ? "#fde047" : hp === 2 ? "#fb923c" : "#f43f5e";
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 3.5, by + 3.5, w - 7, cellH - 7);

    const pulse = 0.75 + 0.25 * Math.sin(timeSec * 8 + i);
    ctx.strokeStyle = `rgba(56, 189, 248, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";

    const mx = bx + 8;
    const my = by + 8;
    const mw = w - 16;
    const mh = cellH - 16;

    ctx.beginPath();
    // Top-left L channel
    ctx.moveTo(mx + mw * 0.28, my);
    ctx.lineTo(mx + mw * 0.28, my + mh * 0.38);
    ctx.lineTo(mx, my + mh * 0.38);

    // Top-right vertical channel
    ctx.moveTo(mx + mw * 0.66, my);
    ctx.lineTo(mx + mw * 0.66, my + mh * 0.45);

    // Bottom-left L channel
    ctx.moveTo(mx, my + mh * 0.68);
    ctx.lineTo(mx + mw * 0.42, my + mh * 0.68);
    ctx.lineTo(mx + mw * 0.42, my + mh);

    // Bottom-right corner turn
    ctx.moveTo(mx + mw, my + mh * 0.65);
    ctx.lineTo(mx + mw * 0.72, my + mh * 0.65);
    ctx.lineTo(mx + mw * 0.72, my + mh);
    ctx.stroke();
  }

  ctx.restore();
}

function drawCartoonEye(ctx, cx, cy, r, pupilDx = 0, pupilDy = 0) {
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(cx + pupilDx, cy + pupilDy, r * 0.48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(cx + pupilDx - r * 0.16, cy + pupilDy - r * 0.18, r * 0.2, 0, Math.PI * 2);
  ctx.fill();
}

/**
 */
export function drawSkyStar(ctx, { x, y, w = 26, h = 26, timeSec = 0 }) {
  ctx.save();
  const bob = Math.sin(timeSec * 5 + x * 0.05) * 4;
  const wobble = Math.sin(timeSec * 3.5 + x * 0.03) * 0.14;
  const cx = x + w / 2;
  const cy = y + h / 2 + bob;
  const outerR = Math.min(w, h) * 0.52;
  const innerR = outerR * 0.44;

  ctx.translate(cx, cy);
  ctx.rotate(wobble);

  // Soft starlight glow
  ctx.shadowColor = "rgba(250, 204, 21, 0.7)";
  ctx.shadowBlur = 10;

  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner bright star shine
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-outerR * 0.14, -outerR * 0.16, outerR * 0.18, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 */
export function drawTrampoline(ctx, { x, y, w = 74, h = 20, boingTimer = 0 }) {
  ctx.save();
  const boingOffset = boingTimer > 0 ? Math.sin(boingTimer * 38) * 6 * (boingTimer / 0.45) : 0;
  const padY = y + boingOffset;

  // Base anchor feet
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(x + 6, y + h - 5, w - 12, 5);
  ctx.strokeRect(x + 6, y + h - 5, w - 12, 5);

  // Coiled zig-zag springs
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  [x + 18, x + w / 2, x + w - 18].forEach((sx) => {
    ctx.beginPath();
    ctx.moveTo(sx - 5, y + h - 5);
    ctx.lineTo(sx + 5, (padY + 8 + (y + h - 5)) / 2);
    ctx.lineTo(sx - 5, padY + 8);
    ctx.stroke();
  });

  // Bouncy top mat (bright magenta-cyan neon!)
  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x, padY, w, 9, 5);
  ctx.fill();
  ctx.stroke();

  // Bright bounce chevron stripe
  ctx.fillStyle = "#fde047";
  ctx.fillRect(x + 10, padY + 2.5, w - 20, 3.5);

  ctx.restore();
}

/**
 * Staggered terracotta bricks with mortar lines, cartoon highlights & progressive damage cracks!
 */
export function drawBrickWall(ctx, { x, y, w = 44, h = 88, hp = 4, maxHp = 4 }) {
  ctx.save();

  // Warm mortar backdrop & bold outer cartoon border
  ctx.fillStyle = "#cbd5e1";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.stroke();

  // Clip inner brick courses cleanly inside outer border
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 2, w - 4, h - 4, 2);
  ctx.clip();

  const rows = Math.max(4, Math.round(h / 14));
  const rowH = (h - 4) / rows;
  const brickPalette = ["#dc2626", "#ea580c", "#b91c1c", "#c2410c"];
  const gap = 2.4;

  for (let r = 0; r < rows; r++) {
    const ry = y + 2 + r * rowH;
    const offset = r % 2 === 0 ? 0 : -w * 0.28;
    const brickW = w * 0.54;

    for (let c = 0; c < 3; c++) {
      const bx = x + 2 + offset + c * (brickW + gap);
      const drawX = bx;
      const drawY = ry + gap * 0.5;
      const drawW = brickW;
      const drawH = Math.max(4, rowH - gap);

      if (drawX + drawW < x || drawX > x + w) continue;

      const tone = brickPalette[(r * 3 + c) % brickPalette.length];
      ctx.fillStyle = tone;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.6;
      ctx.fillRect(drawX, drawY, drawW, drawH);
      ctx.strokeRect(drawX, drawY, drawW, drawH);

      // Cartoon top highlight strip on each brick
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      ctx.fillRect(drawX + 1.5, drawY + 1.5, Math.max(2, drawW - 3), 2.2);
    }
  }

  // Progressive cartoon cracks as the wall takes laser hits!
  const damageRatio = 1 - hp / Math.max(1, maxHp);
  if (damageRatio > 0.05) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.22, y + h * 0.18);
    ctx.lineTo(x + w * 0.48, y + h * 0.34);
    ctx.lineTo(x + w * 0.35, y + h * 0.52);
    if (damageRatio >= 0.45) {
      ctx.lineTo(x + w * 0.68, y + h * 0.68);
      ctx.lineTo(x + w * 0.52, y + h * 0.86);
      ctx.moveTo(x + w * 0.78, y + h * 0.26);
      ctx.lineTo(x + w * 0.48, y + h * 0.34);
    }
    ctx.stroke();

    if (hp <= 1) {
      // Glowing unstable crack right before crumbling!
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  ctx.restore();

  // Re-stroke crisp outer frame over clipped bricks
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 4);
  ctx.stroke();

  ctx.restore();
}

/**
 * Stands on a launchpad; when pilot boards, they appear looking out the porthole window & blast into the sky!
 */
export function drawEscapeRocket(
  ctx,
  {
    x,
    y,
    w = 68,
    h = 108,
    locked = false,
    bossName = "KALIGATER",
    pilotInside = null,
    launchOffsetY = 0,
    isLaunching = false,
    timeSec = 0,
  }
) {
  ctx.save();
  const cx = x + w / 2;
  const bottomY = y + h;
  const rumbleAmt = isLaunching ? 2.6 : !locked ? 1.2 : 0;
  const rumbleX = rumbleAmt ? Math.sin(timeSec * 44) * rumbleAmt : 0;

  // Fixed steel launchpad deck on the ground
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - 6, bottomY - 8, w + 12, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Hazard yellow stripes on launchpad
  ctx.fillStyle = "#facc15";
  ctx.fillRect(x + 2, bottomY - 6, 10, 4);
  ctx.fillRect(x + w - 12, bottomY - 6, 10, 4);

  // Translate the Rocket Ship itself upward during liftoff!
  const rocketBaseY = bottomY - 8 - launchOffsetY;
  ctx.save();
  ctx.translate(cx + rumbleX, rocketBaseY);

  // Ignition / Liftoff rocket exhaust plume!
  if (!locked) {
    const baseFlame = isLaunching ? 46 : 12;
    const fl = baseFlame + Math.sin(timeSec * 30) * (isLaunching ? 14 : 4);
    const outerW = isLaunching ? 19 : 11;

    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(-outerW, -3);
    ctx.lineTo(0, fl + 8);
    ctx.lineTo(outerW, -3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.moveTo(-outerW * 0.68, -3);
    ctx.lineTo(0, fl * 0.75);
    ctx.lineTo(outerW * 0.68, -3);
    ctx.closePath();
    ctx.fill();

    if (isLaunching) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(-6, -3);
      ctx.lineTo(0, fl * 0.42);
      ctx.lineTo(6, -3);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Side delta fins (Left & Right)
  ctx.fillStyle = locked ? "#be123c" : "#ef4444";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 15, -36);
    ctx.lineTo(side * 31, -8);
    ctx.lineTo(side * 26, 0);
    ctx.lineTo(side * 12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Engine bell nozzle
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-10, -10);
  ctx.lineTo(-15, 0);
  ctx.lineTo(15, 0);
  ctx.lineTo(10, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main sleek cartoon rocket fuselage
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.bezierCurveTo(24, -72, 23, -34, 16, -9);
  ctx.lineTo(-16, -9);
  ctx.bezierCurveTo(-23, -34, -24, -72, 0, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red nose cone cap & hull trim (clipped to hull)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.bezierCurveTo(24, -72, 23, -34, 16, -9);
  ctx.lineTo(-16, -9);
  ctx.bezierCurveTo(-23, -34, -24, -72, 0, -96);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = locked ? "#be123c" : "#ef4444";
  ctx.fillRect(-26, -100, 52, 30);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-24, -70);
  ctx.quadraticCurveTo(0, -64, 24, -70);
  ctx.stroke();

  // Racing accent band near tail
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-22, -21, 44, 6);

  // Glossy left fuselage highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
  ctx.beginPath();
  ctx.ellipse(-9, -46, 3, 16, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Re-stroke hull outline crisply
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.bezierCurveTo(24, -72, 23, -34, 16, -9);
  ctx.lineTo(-16, -9);
  ctx.bezierCurveTo(-23, -34, -24, -72, 0, -96);
  ctx.closePath();
  ctx.stroke();

  const winY = -46;
  const winOuterR = 13.5;
  const winInnerR = 10.6;

  ctx.fillStyle = "#94a3b8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, winY, winOuterR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cabin interior clipped inside porthole glass
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, winY, winInnerR, 0, Math.PI * 2);
  ctx.clip();

  ctx.fillStyle = locked ? "#334155" : pilotInside ? "#0f172a" : "#bae6fd";
  ctx.fillRect(-winInnerR - 2, winY - winInnerR - 2, winInnerR * 2 + 4, winInnerR * 2 + 4);

  if (pilotInside) {
    // Draw Pilot inside cabin looking right out of the window & waving!
    const bob = Math.sin(timeSec * 14) * 1.1;

    // Suit shoulders at bottom of window
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-8, winY + 4 + bob, 16, 9, 4);
    ctx.fill();
    ctx.stroke();

    // Helmet looking out window
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-7.5, winY - 8 + bob, 15, 13, 6);
    ctx.fill();
    ctx.stroke();

    // Helmet antenna tip peeking up
    ctx.fillStyle = pilotInside.trimColor;
    ctx.beginPath();
    ctx.arc(0, winY - 9.2 + bob, 2, 0, Math.PI * 2);
    ctx.fill();

    // Front-facing glowing visor looking out at the player!
    ctx.fillStyle = pilotInside.visorColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(-5.2, winY - 4.8 + bob, 10.4, 6.4, 3);
    ctx.fill();
    ctx.stroke();

    // Visor shine
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fillRect(-3.4, winY - 3.6 + bob, 4.2, 1.8);

    // Little waving glove!
    const waveY = winY + 2 + Math.sin(timeSec * 18) * 2.2;
    ctx.fillStyle = pilotInside.trimColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(7.2, waveY, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Empty window reflection
    ctx.fillStyle = locked ? "#475569" : "#38bdf8";
    ctx.fillRect(-winInnerR, winY - winInnerR, winInnerR * 2, winInnerR * 2);
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    ctx.beginPath();
    ctx.arc(-3.5, winY - 3.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crisp inner window rim stroke
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, winY, winInnerR, 0, Math.PI * 2);
  ctx.stroke();

  // Security lock clamp across rocket when Boss Kaligater is still alive!
  if (locked) {
    ctx.fillStyle = "#f43f5e";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-22, -29, 44, 9, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();

  // Overhead status banner (tracks rocket upward as it blasts off!)
  const bannerY = y - 10 - launchOffsetY;
  if (bannerY > -24) {
    ctx.fillStyle = locked ? "#fecdd3" : "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    const labelText = isLaunching && pilotInside
      ? `🚀 BLAST OFF!`
      : locked
        ? `🔒 BEAT ${bossName.toUpperCase()}!`
        : "🚀 BOARD ROCKET!";
    ctx.strokeText(labelText, cx, bannerY);
    ctx.fillText(labelText, cx, bannerY);
  }

  ctx.restore();
}

/**
 * 6-wheel space rover with camera mast, solar trim, spinning knobby tires, and a big cab window
 */
export function drawMarsRover(
  ctx,
  {
    x,
    y,
    w = 112,
    h = 70,
    pilotInside = null,
    driveOffsetX = 0,
    wheelSpinOffset = null,
    isDriving = false,
    showParkingPad = true,
    bannerText = undefined,
    timeSec = 0,
  }
) {
  ctx.save();
  const groundY = y + h;
  const rx = x + driveOffsetX;
  const spinDist = wheelSpinOffset !== null ? wheelSpinOffset : driveOffsetX;
  const wheelR = 12.5;
  const wheelCy = groundY - wheelR;
  const bounceY = isDriving
    ? Math.sin(spinDist * 0.16 + timeSec * 22) * 1.8
    : Math.sin(timeSec * 4) * 0.5;

  // Fixed Rover Parking Pad Stripes on the ground at goal parking spot
  if (showParkingPad) {
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(x - 4, groundY - 5, w + 8, 5, 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    ctx.fillRect(x + 6, groundY - 4, 14, 3);
    ctx.fillRect(x + w - 20, groundY - 4, 14, 3);
  }

  // Translate to moving Rover chassis
  ctx.save();
  ctx.translate(rx, bounceY);

  // Warm Headlight Beam shining right!
  const beamAlpha = isDriving ? 0.34 : 0.18;
  const beamGrad = ctx.createLinearGradient(w - 4, groundY - 34, w + 88, groundY - 22);
  beamGrad.addColorStop(0, `rgba(254, 240, 138, ${beamAlpha})`);
  beamGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(w - 6, groundY - 36);
  ctx.lineTo(w + 88, groundY - 54);
  ctx.lineTo(w + 88, groundY - 8);
  ctx.lineTo(w - 6, groundY - 24);
  ctx.closePath();
  ctx.fill();

  // Rear turbo booster flame when driving!
  if (isDriving && spinDist > 2) {
    const fl = 14 + Math.sin(timeSec * 32) * 5;
    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.moveTo(6, groundY - 32);
    ctx.lineTo(-fl, groundY - 27);
    ctx.lineTo(6, groundY - 22);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(6, groundY - 30);
    ctx.lineTo(-fl * 0.6, groundY - 27);
    ctx.lineTo(6, groundY - 24);
    ctx.closePath();
    ctx.fill();
  }

  // Rear exhaust muffler nozzle
  ctx.fillStyle = "#475569";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(1, groundY - 33, 10, 9, 3);
  ctx.fill();
  ctx.stroke();

  // Top Mars Camera / Radar Mast on rear deck
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(26, groundY - 46);
  ctx.lineTo(23, groundY - 64);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Camera head + blinking Mars sensor eye
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(16, groundY - 70, 16, 9, 3);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = Math.floor(timeSec * 5) % 2 === 0 ? "#ef4444" : "#38bdf8";
  ctx.beginPath();
  ctx.arc(28, groundY - 65.5, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Rocker-bogie suspension struts connecting chassis to the 3 wheels
  const wheelOffsets = [20, 56, 92];
  ctx.strokeStyle = "#64748b";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  wheelOffsets.forEach((wx) => {
    ctx.beginPath();
    ctx.moveTo(wx, groundY - 24);
    ctx.lineTo(wx, wheelCy - bounceY);
    ctx.stroke();
  });

  // Main Mars Rover Armored Hull (crisp white + Mars orange racing stripe!)
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(10, groundY - 20);
  ctx.lineTo(10, groundY - 44);
  ctx.lineTo(36, groundY - 46);
  ctx.lineTo(46, groundY - 58);
  ctx.lineTo(84, groundY - 58);
  ctx.lineTo(102, groundY - 38);
  ctx.lineTo(106, groundY - 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mars Rover Orange-Gold Lower Stripe & Solar Roof Rack
  ctx.fillStyle = "#f97316";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(11, groundY - 29, 94, 9, 3);
  ctx.fill();
  ctx.stroke();

  // Blue Solar Panel strip on rear deck
  ctx.fillStyle = "#0284c7";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(13, groundY - 48, 25, 6, 2);
  ctx.fill();
  ctx.stroke();

  // Front LED Headlight lamp
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(100, groundY - 36, 7, 9, 3);
  ctx.fill();
  ctx.stroke();

  // Big Panoramic Cab Window (shows Pilot sitting inside driving & waving!)
  const winX = 47;
  const winY = groundY - 54;
  const winW = 46;
  const winH = 23;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX + 4, winY);
  ctx.lineTo(winX + 33, winY);
  ctx.lineTo(winX + winW, winY + 13);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.fillStyle = pilotInside ? "#0f172a" : "#bae6fd";
  ctx.fill();
  ctx.clip();

  // Steering wheel inside right side of cab
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(winX + 38, winY + winH);
  ctx.lineTo(winX + 33, winY + 13);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(winX + 32, winY + 12, 4, 0, Math.PI * 2);
  ctx.stroke();

  if (pilotInside) {
    const bob = Math.sin(timeSec * 15) * 0.9;
    const px = winX + 19;
    const py = winY + 13 + bob;

    // Pilot suit torso
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(px - 8, py + 2, 16, 11, 4);
    ctx.fill();
    ctx.stroke();

    // Pilot helmet facing right toward the road!
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(px - 7.5, py - 10, 15, 13, 6);
    ctx.fill();
    ctx.stroke();

    // Antenna tip
    ctx.fillStyle = pilotInside.trimColor;
    ctx.beginPath();
    ctx.arc(px - 1, py - 11.2, 2, 0, Math.PI * 2);
    ctx.fill();

    // Glowing visor looking forward-right!
    ctx.fillStyle = pilotInside.visorColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(px - 2, py - 7, 9.5, 6.2, 3);
    ctx.fill();
    ctx.stroke();

    // Visor shine
    ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
    ctx.fillRect(px - 0.5, py - 5.8, 4, 1.7);

    // Glove holding the rover steering wheel / waving!
    ctx.fillStyle = pilotInside.trimColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(winX + 31, winY + 13 + Math.sin(timeSec * 16) * 1.2, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Glossy empty cab glass reflection
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(winX, winY, winW, winH);
    ctx.fillStyle = "rgba(255, 255, 255, 0.65)";
    ctx.beginPath();
    ctx.moveTo(winX + 8, winY + winH);
    ctx.lineTo(winX + 16, winY);
    ctx.lineTo(winX + 23, winY);
    ctx.lineTo(winX + 15, winY + winH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Cab window crisp cartoon border
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(winX, winY + winH);
  ctx.lineTo(winX + 4, winY);
  ctx.lineTo(winX + 33, winY);
  ctx.lineTo(winX + winW, winY + 13);
  ctx.lineTo(winX + winW, winY + winH);
  ctx.closePath();
  ctx.stroke();

  ctx.restore(); // End chassis bounce transform

  // Draw 3 Spinning Knobby Mars Rover Wheels on the ground!
  const wheelSpin = spinDist * 0.085;
  wheelOffsets.forEach((wx) => {
    ctx.save();
    ctx.translate(rx + wx, wheelCy);
    ctx.rotate(wheelSpin);

    // Knobby outer rubber tire
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tire treads around circumference
    ctx.fillStyle = "#475569";
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (wheelR - 2), Math.sin(a) * (wheelR - 2), 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Mars orange alloy hubcap + spokes so rotation is clearly visible!
    ctx.fillStyle = "#fb923c";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-5.5, 0);
    ctx.lineTo(5.5, 0);
    ctx.moveTo(0, -5.5);
    ctx.lineTo(0, 5.5);
    ctx.stroke();

    ctx.restore();
  });

  // Overhead status callout banner (tracks Rover as it drives!)
  const resolvedBanner =
    bannerText !== undefined
      ? bannerText
      : isDriving && pilotInside
        ? `🚙 ROVER AWAY!`
        : "🚙 HOP IN MARS ROVER!";

  if (resolvedBanner) {
    const bannerX = Math.max(88, rx + w / 2);
    const bannerY = y - 10;
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText(resolvedBanner, bannerX, bannerY);
    ctx.fillText(resolvedBanner, bannerX, bannerY);
  }

  ctx.restore();
}

/**
 * Stacked icy-cyan faceted diamond blocks with crystalline bevels, twinkling 4-point star glints,
 * and progressive laser fracture lines!
 */
export function drawDiamondWall(ctx, { x, y, w = 42, h = 88, hp = 4, maxHp = 4, timeSec = 0 }) {
  ctx.save();

  // Soft icy diamond aura glow
  ctx.shadowColor = "rgba(34, 211, 238, 0.55)";
  ctx.shadowBlur = 10;

  // Outer cartoon border
  ctx.fillStyle = "#0891b2";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Draw 2 stacked faceted cartoon diamond blocks inside (x, y, w, h)
  const blockCount = Math.max(2, Math.round(h / 44));
  const cellH = h / blockCount;

  for (let i = 0; i < blockCount; i++) {
    const bx = x + 2;
    const by = y + i * cellH + 2;
    const bw = w - 4;
    const bh = cellH - 4;
    const cx = bx + bw / 2;
    const cy = by + bh / 2;
    const inset = 7;

    // Top-left bright icy highlight bevel
    ctx.fillStyle = "#a5f3fc";
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw - inset, by + inset);
    ctx.lineTo(bx + inset, by + inset);
    ctx.lineTo(bx + inset, by + bh - inset);
    ctx.lineTo(bx, by + bh);
    ctx.closePath();
    ctx.fill();

    // Bottom-right deep sapphire-cyan shadow bevel
    ctx.fillStyle = "#0e7490";
    ctx.beginPath();
    ctx.moveTo(bx + bw, by);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(bx + inset, by + bh - inset);
    ctx.lineTo(bx + bw - inset, by + bh - inset);
    ctx.lineTo(bx + bw - inset, by + inset);
    ctx.closePath();
    ctx.fill();

    // Inner bright turquoise crystal table
    const shimmer = 0.88 + 0.12 * Math.sin(timeSec * 6 + i * 1.7);
    ctx.fillStyle = `rgba(34, 211, 238, ${shimmer})`;
    ctx.strokeStyle = "#ecfeff";
    ctx.lineWidth = 1.4;
    ctx.fillRect(bx + inset, by + inset, bw - inset * 2, bh - inset * 2);
    ctx.strokeRect(bx + inset, by + inset, bw - inset * 2, bh - inset * 2);

    // Crisp diagonal facet corner lines
    ctx.strokeStyle = "#0e7490";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + inset, by + inset);
    ctx.moveTo(bx + bw, by);
    ctx.lineTo(bx + bw - inset, by + inset);
    ctx.moveTo(bx, by + bh);
    ctx.lineTo(bx + inset, by + bh - inset);
    ctx.moveTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw - inset, by + bh - inset);
    ctx.stroke();

    // Center cut-diamond gem emblem inside each block!
    const gemW = Math.min(10, bw * 0.28);
    const gemH = Math.min(12, bh * 0.3);
    ctx.fillStyle = "#ecfeff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, cy - gemH);
    ctx.lineTo(cx + gemW, cy);
    ctx.lineTo(cx, cy + gemH);
    ctx.lineTo(cx - gemW, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Inner sky-blue gem facet
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(cx, cy - gemH * 0.55);
    ctx.lineTo(cx + gemW * 0.55, cy);
    ctx.lineTo(cx, cy + gemH * 0.55);
    ctx.lineTo(cx - gemW * 0.55, cy);
    ctx.closePath();
    ctx.fill();

    // Divider seam between stacked diamond blocks
    if (i > 0) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x + 1, y + i * cellH);
      ctx.lineTo(x + w - 1, y + i * cellH);
      ctx.stroke();
    }
  }

  // Twinkling 4-point white diamond sparkles!
  const sparkles = [
    { sx: x + w * 0.24, sy: y + h * 0.18, phase: 0 },
    { sx: x + w * 0.78, sy: y + h * 0.44, phase: 2.1 },
    { sx: x + w * 0.28, sy: y + h * 0.74, phase: 4.2 },
  ];
  sparkles.forEach((sp) => {
    const s = 2.5 + Math.max(0, Math.sin(timeSec * 7 + sp.phase)) * 3.2;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.moveTo(sp.sx, sp.sy - s);
    ctx.lineTo(sp.sx + s * 0.32, sp.sy - s * 0.32);
    ctx.lineTo(sp.sx + s, sp.sy);
    ctx.lineTo(sp.sx + s * 0.32, sp.sy + s * 0.32);
    ctx.lineTo(sp.sx, sp.sy + s);
    ctx.lineTo(sp.sx - s * 0.32, sp.sy + s * 0.32);
    ctx.lineTo(sp.sx - s, sp.sy);
    ctx.lineTo(sp.sx - s * 0.32, sp.sy - s * 0.32);
    ctx.closePath();
    ctx.fill();
  });

  // Progressive fracture lines as lasers chip the diamond!
  const damageRatio = 1 - hp / Math.max(1, maxHp);
  if (damageRatio > 0.05) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x + w * 0.2, y + h * 0.22);
    ctx.lineTo(x + w * 0.54, y + h * 0.38);
    ctx.lineTo(x + w * 0.36, y + h * 0.56);
    if (damageRatio >= 0.45) {
      ctx.lineTo(x + w * 0.72, y + h * 0.72);
      ctx.lineTo(x + w * 0.48, y + h * 0.88);
      ctx.moveTo(x + w * 0.8, y + h * 0.28);
      ctx.lineTo(x + w * 0.54, y + h * 0.38);
    }
    ctx.stroke();

    if (hp <= 1) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
  }

  // Crisp outer cartoon frame
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Round glowing coral-gold alien surrounded by 10 undulating wavy flame/tentacle rays,
 * two cartoon eyes, and a squiggly mouth!
 */
export function drawSolarWobbler(ctx, { x, y, w = 48, h = 48, facing = -1, timeSec = 0, hurtFlash = false }) {
  ctx.save();
  const bob = Math.sin(timeSec * 5.5 + x * 0.04) * 3.5;
  const cx = x + w / 2;
  const cy = y + h / 2 + bob;
  ctx.translate(cx, cy);

  // 10 Wavy Sunburst Tentacle Rays radiating around the body
  const rayCount = 10;
  for (let i = 0; i < rayCount; i++) {
    const baseAngle = (i * Math.PI * 2) / rayCount + Math.sin(timeSec * 2.2) * 0.12;
    const wave = Math.sin(timeSec * 9 + i * 1.3) * 4.2;
    ctx.save();
    ctx.rotate(baseAngle);

    ctx.fillStyle = hurtFlash ? "#ffffff" : i % 2 === 0 ? "#fb923c" : "#facc15";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 11);
    ctx.quadraticCurveTo(-5 + wave * 0.6, 18, -2.5 + wave, 24.5);
    ctx.arc(0 + wave, 25, 2.6, Math.PI, 0, true);
    ctx.quadraticCurveTo(5 + wave * 0.6, 18, 4, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Round Core Alien Body
  ctx.fillStyle = hurtFlash ? "#fef08a" : "#f97316";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm glossy highlight
  ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
  ctx.beginPath();
  ctx.ellipse(-4, -6, 5, 2.5, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Two cartoon eyes
  const lookX = facing * 1.1;
  drawCartoonEye(ctx, -4.8, -3.2, 3.6, lookX, 0);
  drawCartoonEye(ctx, 4.8, -3.2, 3.6, lookX, 0);

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-7.5, 5.2);
  ctx.quadraticCurveTo(-5, 2.5, -2.5, 5.2);
  ctx.quadraticCurveTo(0, 7.9, 2.5, 5.2);
  ctx.quadraticCurveTo(5, 2.5, 7.5, 5.2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Sharp cartoon diamond/kite body: upper triangle has two big eyes, lower triangle has a
 * triangular fang-filled mouth, X-claw side arms, and nimble little legs!
 */
export function drawDiamondFang(
  ctx,
  { x, y, w = 48, h = 54, facing = -1, timeSec = 0, hurtFlash = false, isChaser = false }
) {
  ctx.save();
  const bounce = Math.abs(Math.sin(timeSec * (isChaser ? 12 : 8) + x * 0.03)) * 3.5;
  const cx = x + w / 2;
  const cy = y + h / 2 - bounce * 0.5;
  ctx.translate(cx, cy);

  const armWave = Math.sin(timeSec * 12) * 4;

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.lineCap = "round";
  [-1, 1].forEach((side) => {
    const ax0 = side * 12;
    const ay0 = -5;
    const ax1 = side * 22;
    const ay1 = -11 + side * armWave * 0.5;
    ctx.beginPath();
    ctx.moveTo(ax0, ay0);
    ctx.lineTo(ax1, ay1);
    // Forked X-claw tips
    ctx.moveTo(ax1 - 3, ay1 - 3.5);
    ctx.lineTo(ax1 + 3, ay1 + 3.5);
    ctx.moveTo(ax1 + 3, ay1 - 3.5);
    ctx.lineTo(ax1 - 3, ay1 + 3.5);
    ctx.stroke();
  });

  // Little lower kite legs
  const step = Math.sin(timeSec * 14) * 2.5;
  ctx.beginPath();
  ctx.moveTo(-5, 16);
  ctx.lineTo(-9, 24 + step);
  ctx.moveTo(5, 16);
  ctx.lineTo(9, 24 - step);
  ctx.stroke();

  // Main Diamond / Kite Body (Top + Bottom triangles with equator crease)
  const bodyColor = hurtFlash ? "#ffffff" : isChaser ? "#f43f5e" : "#a3e635";
  const lowerShade = hurtFlash ? "#fde047" : isChaser ? "#e11d48" : "#65a30d";

  // Top Triangle
  ctx.fillStyle = bodyColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(0, -25);
  ctx.lineTo(18, -2);
  ctx.lineTo(-18, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom Inverted Triangle
  ctx.fillStyle = lowerShade;
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.lineTo(18, -2);
  ctx.lineTo(0, 25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two Eyes in Upper Triangle
  const lookX = facing * 1.1;
  drawCartoonEye(ctx, -5, -9.5, 3.8, lookX, 0);
  drawCartoonEye(ctx, 5, -9.5, 3.8, lookX, 0);

  // Big Triangular Mouth in Lower Triangle with Jagged Fang Teeth!
  ctx.fillStyle = "#4c0519";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-11, 2);
  ctx.lineTo(11, 2);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp White Zig-Zag Teeth inside triangular mouth
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(-9, 2.5);
  ctx.lineTo(-5.5, 8);
  ctx.lineTo(-2, 2.5);
  ctx.lineTo(1.5, 8);
  ctx.lineTo(5, 2.5);
  ctx.lineTo(8.5, 7.5);
  ctx.lineTo(9.5, 2.5);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Compact round alien ringed by 14 spiky flower/urchin petals, a horizontal face stripe,
 * two eyes on top, and a round "o" mouth!
 */
export function drawPetalUrchin(ctx, { x, y, w = 44, h = 44, facing = -1, timeSec = 0, hurtFlash = false }) {
  ctx.save();
  const spinWobble = Math.sin(timeSec * 7 + x * 0.05) * 0.14;
  const cx = x + w / 2;
  const cy = y + h / 2;
  ctx.translate(cx, cy);

  // 14 Cartoon Petal Spikes around circumference
  const petals = 14;
  ctx.save();
  ctx.rotate(spinWobble);
  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = hurtFlash ? "#ffffff" : i % 2 === 0 ? "#f472b6" : "#c084fc";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3.5, 10);
    ctx.quadraticCurveTo(-5, 18, 0, 21);
    ctx.quadraticCurveTo(5, 18, 3.5, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Round Center Head
  ctx.fillStyle = hurtFlash ? "#fef08a" : "#ec4899";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-11.2, -2, 22.4, 4.5, 2);
  ctx.fill();
  ctx.stroke();

  // Two Eyes above the band
  const lookX = facing * 0.9;
  drawCartoonEye(ctx, -4.2, -5.8, 3.0, lookX, 0);
  drawCartoonEye(ctx, 4.2, -5.8, 3.0, lookX, 0);

  // Little round "O" mouth below the band!
  ctx.fillStyle = "#0f172a";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(facing * 1.2, 6.2, 2.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * Cross-domed 4-eyed sky jellyfish/squid with a V-pincer claw arm on the left,
 * a tall feeler tentacle on the right, and 4 long undulating tentacles below!
 */
export function drawTentacleJelly(ctx, { x, y, w = 58, h = 96, facing = -1, timeSec = 0, hurtFlash = false }) {
  ctx.save();
  const hover = Math.sin(timeSec * 4.8 + x * 0.03) * 4.5;
  const cx = x + w / 2;
  const cy = y + 24 + hover;
  ctx.translate(cx, cy);

  const tentacleXs = [-12, -4, 4, 12];
  tentacleXs.forEach((tx, idx) => {
    const sw1 = Math.sin(timeSec * 6.8 + idx * 1.35) * 9;
    const sw2 = Math.cos(timeSec * 5.6 + idx * 1.85) * 10;
    const sw3 = Math.sin(timeSec * 7.4 + idx * 2.2) * 8;
    const tipCurl = (idx < 2 ? -1 : 1) * 4.5 + sw3 * 0.65;

    const traceLongTentacle = () => {
      ctx.beginPath();
      ctx.moveTo(tx, 7);
      ctx.bezierCurveTo(tx + sw1, 24, tx - sw2, 43, tx + sw3 * 0.6, 58);
      ctx.quadraticCurveTo(tx + sw2 * 0.7, 69, tx + tipCurl, 76);
    };

    ctx.strokeStyle = INK;
    ctx.lineWidth = 6.4;
    ctx.lineCap = "round";
    traceLongTentacle();
    ctx.stroke();

    ctx.strokeStyle = hurtFlash ? "#ffffff" : idx % 2 === 0 ? "#22d3ee" : "#a855f7";
    ctx.lineWidth = 3.3;
    traceLongTentacle();
    ctx.stroke();
  });

  const clawWave = Math.sin(timeSec * 6) * 3.5;
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#22d3ee";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-17, 2);
  ctx.quadraticCurveTo(-26, -2, -27, -14 + clawWave);
  ctx.lineTo(-23, -8 + clawWave);
  ctx.lineTo(-19, -15 + clawWave);
  ctx.quadraticCurveTo(-18, -4, -14, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Right Extra-Long Whip-Tentacle Arm reaching upward!
  const whipWave = Math.cos(timeSec * 6.5) * 5.5;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(16, 3);
  ctx.bezierCurveTo(28, 2, 29 + whipWave, -15, 23 + whipWave * 0.7, -33);
  ctx.stroke();
  ctx.strokeStyle = hurtFlash ? "#ffffff" : "#38bdf8";
  ctx.lineWidth = 2.8;
  ctx.stroke();

  // Cross-Shaped Tri-Lobe Dome Head!
  const domeFill = hurtFlash ? "#fef08a" : "#06b6d4";
  ctx.fillStyle = domeFill;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;

  // Left & Right Horizontal Ear Lobes
  ctx.beginPath();
  ctx.roundRect(-22, -7, 44, 15, 8);
  ctx.fill();
  ctx.stroke();

  // Tall Vertical Top Dome Lobe
  ctx.beginPath();
  ctx.roundRect(-9, -23, 18, 31, [10, 10, 4, 4]);
  ctx.fill();
  ctx.stroke();

  // Center Face Panel Square
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#67e8f9";
  ctx.beginPath();
  ctx.roundRect(-8.5, -6.5, 17, 14, 3);
  ctx.fill();
  ctx.stroke();

  // 4 Eyes (Top Dome Eye, Left Lobe Eye, Right Lobe Eye, and Center Bullseye Eye!)
  const lookX = facing * 0.8;
  drawCartoonEye(ctx, 0, -14.5, 3.3, lookX, 0);
  drawCartoonEye(ctx, -15, 0.5, 3.0, lookX, 0);
  drawCartoonEye(ctx, 15, 0.5, 3.0, lookX, 0);
  // Center Ringed Bullseye Eye
  drawCartoonEye(ctx, 0, 0.5, 4.2, lookX, 0);

  ctx.restore();
}

/**
 * Massive wide rectangular boss with twin bulb antennas, heavy hooded menacing eyes,
 * giant crescent mouth packed with two rows of sharp zig-zag teeth, waving side arms & wide legs!
 */
export function drawSnooloBoss(
  ctx,
  {
    x,
    y,
    w = 184,
    h = 166,
    facing = -1,
    aimAngle = null,
    aiCallout = null,
    timeSec = 0,
    hurtFlash = false,
    jumpState = "PATROL",
  }
) {
  ctx.save();
  const isCrouching = jumpState === "CROUCH";
  const isAirborne = jumpState === "AIR";
  const stomp = isAirborne || isCrouching ? 0 : Math.abs(Math.sin(timeSec * 6.5)) * 4;
  const cx = x + w / 2;
  const bodyW = 148;
  const bodyH = 96;
  const bodyX = -bodyW / 2;
  const bodyY = -28 - stomp;

  const jitterX = isCrouching ? Math.sin(timeSec * 52) * 3.5 : 0;
  ctx.translate(cx + jitterX, y + h * 0.52 + (isCrouching ? 10 : 0));
  if (isCrouching) {
    ctx.scale(1.11, 0.87);
  } else if (isAirborne) {
    ctx.scale(0.96, 1.06);
  }

  // Boss Aura Glow
  ctx.shadowColor = "rgba(244, 63, 94, 0.52)";
  ctx.shadowBlur = 18;

  // Crouch / Smart-Brain Tactical Callout!
  const overheadLabel = isCrouching ? "💢 SNOOLO JUMP!" : aiCallout;
  if (overheadLabel) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "900 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText(overheadLabel, 0, bodyY - 38);
    ctx.fillText(overheadLabel, 0, bodyY - 38);
    ctx.restore();
  }

  // Wide-Stance Angled Cartoon Legs underneath rectangle
  const legSwing = Math.sin(timeSec * 6.5) * 6;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-36, bodyY + bodyH - 4);
  ctx.lineTo(-56 + legSwing, 74);
  ctx.moveTo(36, bodyY + bodyH - 4);
  ctx.lineTo(56 - legSwing, 74);
  ctx.stroke();

  ctx.strokeStyle = hurtFlash ? "#ffffff" : "#fb7185";
  ctx.lineWidth = 3.8;
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Outstretched Side Cartoon Arms (waving menacingly!)
  const armWave = Math.sin(timeSec * 8) * 7;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(bodyX + 2, bodyY + 52);
  ctx.lineTo(bodyX - 24, bodyY + 38 + armWave);
  ctx.moveTo(bodyX + bodyW - 2, bodyY + 52);
  ctx.lineTo(bodyX + bodyW + 24, bodyY + 38 - armWave);
  ctx.stroke();

  ctx.strokeStyle = hurtFlash ? "#ffffff" : "#f43f5e";
  ctx.lineWidth = 3.4;
  ctx.stroke();

  [-1, 1].forEach((side, idx) => {
    const baseX = side * 26;
    const baseY = bodyY + 2;
    const tipX = side * 38 + Math.sin(timeSec * 7 + idx * 2) * 3;
    const tipY = bodyY - 28;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Glowing Plasma Antenna Orb
    const orbPulse = 8.5 + Math.sin(timeSec * 12 + idx) * 1.5;
    ctx.fillStyle = hurtFlash ? "#ffffff" : "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(tipX, tipY, orbPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Golden Boss Crown centered between Snoolo's antennas!
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-16, bodyY + 2);
  ctx.lineTo(-19, bodyY - 14);
  ctx.lineTo(-8, bodyY - 6);
  ctx.lineTo(0, bodyY - 18);
  ctx.lineTo(8, bodyY - 6);
  ctx.lineTo(19, bodyY - 14);
  ctx.lineTo(16, bodyY + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // GIANT Wide Rectangular Body (Snoolo's signature boxy silhouette!)
  const bodyGrad = ctx.createLinearGradient(0, bodyY, 0, bodyY + bodyH);
  if (hurtFlash) {
    bodyGrad.addColorStop(0, "#fef08a");
    bodyGrad.addColorStop(1, "#ffffff");
  } else {
    bodyGrad.addColorStop(0, "#e11d48");
    bodyGrad.addColorStop(1, "#881337");
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(bodyX, bodyY, bodyW, bodyH, 8);
  ctx.fill();
  ctx.stroke();

  // Inner bevel highlight along top edge of rectangle
  ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
  ctx.fillRect(bodyX + 5, bodyY + 4, bodyW - 10, 6);

  // Two HUGE Heavy-Lidded / Hooded Menacing Eyes hanging from top edge of rectangle!
  [-36, 36].forEach((ex) => {
    const ey = bodyY + 18;
    const ew = 25;
    const eh = 19;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(ex, ey + 4, ew, eh, 0, 0, Math.PI);
    ctx.lineTo(ex - ew, bodyY + 2);
    ctx.lineTo(ex + ew, bodyY + 2);
    ctx.closePath();
    ctx.fillStyle = "#fef2f2";
    ctx.fill();
    ctx.clip();

    // Big Fierce Dark Iris tracking the player in full 2D (aims right at you!)
    const lookDx = aimAngle !== null ? Math.cos(aimAngle) * 7 : facing * 5.5;
    const lookDy = aimAngle !== null ? Math.sin(aimAngle) * 4.2 : 0;
    const px = ex + lookDx;
    const py = ey + 10 + lookDy;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.ellipse(px, py, 15, 11, 0, 0, Math.PI * 2);
    ctx.fill();

    // Glowing fiery red-gold target-lock pupil glint
    const glintX = px + (aimAngle !== null ? Math.cos(aimAngle) * 3 : facing * 2.5);
    const glintY = py + (aimAngle !== null ? Math.sin(aimAngle) * 2 : 0);
    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(glintX, glintY, 4.8, 0, Math.PI * 2);
    ctx.fill();

    if (aimAngle !== null) {
      ctx.strokeStyle = "#fb7185";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(glintX - 6.5, glintY);
      ctx.lineTo(glintX + 6.5, glintY);
      ctx.moveTo(glintX, glintY - 6.5);
      ctx.lineTo(glintX, glintY + 6.5);
      ctx.stroke();
    }

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(px - 4, py - 3, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Heavy Angry Upper Eyelid Droop
    ctx.fillStyle = hurtFlash ? "#fde047" : "#9f1239";
    ctx.fillRect(ex - ew - 2, bodyY, ew * 2 + 4, 13);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(ex - ew - 2, bodyY + 13);
    ctx.quadraticCurveTo(ex, bodyY + 18, ex + ew + 2, bodyY + 11);
    ctx.stroke();

    ctx.restore();

    // Crisp outer socket outline
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ex - ew, bodyY + 2);
    ctx.lineTo(ex - ew, ey + 4);
    ctx.ellipse(ex, ey + 4, ew, eh, 0, Math.PI, 0, true);
    ctx.lineTo(ex + ew, bodyY + 2);
    ctx.stroke();
  });

  // MASSIVE Crescent Shark-Tooth Grin with Double Row of Zig-Zag Fangs!
  const mouthY = bodyY + 54;
  ctx.save();
  ctx.fillStyle = "#1e0510";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-48, mouthY - 6);
  ctx.quadraticCurveTo(0, mouthY + 8, 48, mouthY - 6);
  ctx.lineTo(38, mouthY + 30);
  ctx.quadraticCurveTo(0, mouthY + 38, -38, mouthY + 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.clip();

  // Top Row of Sharp White Zig-Zag Teeth
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-48, mouthY - 8);
  for (let tx = -44; tx <= 44; tx += 14) {
    ctx.lineTo(tx + 7, mouthY + 12);
    ctx.lineTo(tx + 14, mouthY - 4);
  }
  ctx.lineTo(48, mouthY - 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom Row of Sharp White Zig-Zag Teeth
  ctx.beginPath();
  ctx.moveTo(-42, mouthY + 38);
  for (let tx = -38; tx <= 36; tx += 13) {
    ctx.lineTo(tx + 6.5, mouthY + 18);
    ctx.lineTo(tx + 13, mouthY + 36);
  }
  ctx.lineTo(42, mouthY + 38);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  ctx.restore();
}

/**
 * Cosmic cyan/violet/magenta spiral vortex nestled inside the fortress pit
 * (and briefly opening above the start pad as an exit portal when warping back!).
 */
export function drawWormhole(
  ctx,
  { x, y, w = 90, h = 52, timeSec = 0, isExit = false, scale = 1 }
) {
  if (scale <= 0.02) return;
  ctx.save();

  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = Math.max(8, w * 0.46 * scale);
  const ry = Math.max(6, h * 0.43 * scale);
  const spin = timeSec * (isExit ? -5.2 : 4.4);

  // Subtle upward gravitational glow inside the pit chasm
  if (!isExit) {
    const pitGlow = ctx.createLinearGradient(cx, y - 26, cx, y + h);
    pitGlow.addColorStop(0, "rgba(34, 211, 238, 0)");
    pitGlow.addColorStop(0.55, "rgba(168, 85, 247, 0.24)");
    pitGlow.addColorStop(1, "rgba(34, 211, 238, 0.38)");
    ctx.fillStyle = pitGlow;
    ctx.fillRect(x, y - 24, w, h + 24);
  }

  // Outer glowing accretion halo
  const pulse = 1 + 0.06 * Math.sin(timeSec * 7);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx * 1.18 * pulse, ry * 1.22 * pulse);
  const halo = ctx.createRadialGradient(0, 0, 0.55, 0, 0, 1);
  halo.addColorStop(0, "rgba(34, 211, 238, 0.55)");
  halo.addColorStop(0.6, "rgba(168, 85, 247, 0.35)");
  halo.addColorStop(1, "rgba(168, 85, 247, 0)");
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Clipped Elliptical Event Horizon + Rotating Cartoon Spiral Arms
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(rx, ry);

  // Deep cosmic space background
  const coreGrad = ctx.createRadialGradient(0, 0, 0.08, 0, 0, 1);
  coreGrad.addColorStop(0, "#020008");
  coreGrad.addColorStop(0.38, "#1e1b4b");
  coreGrad.addColorStop(0.78, "#581c87");
  coreGrad.addColorStop(1, "#0891b2");
  ctx.fillStyle = coreGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 1.05, 0, Math.PI * 2);
  ctx.fill();

  // 5 vibrant cartoon spiral ribbons swirling into the singularity
  const armColors = ["#22d3ee", "#f472b6", "#a855f7", "#38bdf8", "#fde047"];
  for (let i = 0; i < armColors.length; i++) {
    const baseAng = spin + (i * Math.PI * 2) / armColors.length;
    ctx.strokeStyle = armColors[i];
    ctx.lineWidth = 0.13;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let step = 0; step <= 18; step++) {
      const u = step / 18; // 0 (center) -> 1 (rim)
      const r = 0.22 + u * 0.78;
      const a = baseAng + u * 2.55;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (step === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  }

  // Bright cyan-white inner photon ring + pitch-dark center black hole
  const innerR = 0.27 + 0.03 * Math.sin(timeSec * 9);
  ctx.fillStyle = "#03000a";
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 0.08;
  ctx.beginPath();
  ctx.arc(0, 0, innerR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();

  // Crisp Cartoon Ink Rim + Neon Cyan Inner Lip
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = isExit ? "#f472b6" : "#22d3ee";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, Math.max(2, rx - 2.2), Math.max(2, ry - 2.2), 0, 0, Math.PI * 2);
  ctx.stroke();

  // Orbiting 4-point cartoon space sparkles pulled around the vortex rim!
  const sparkleCount = w > 180 ? 8 : 4;
  for (let i = 0; i < sparkleCount; i++) {
    const a = -spin * 0.85 + i * ((Math.PI * 2) / sparkleCount);
    const sx = cx + Math.cos(a) * (rx * 0.92);
    const sy = cy + Math.sin(a) * (ry * 0.92);
    const sr = (i % 2 === 0 ? 4.2 : 3.2) * scale;
    ctx.fillStyle = i % 2 === 0 ? "#fde047" : "#67e8f9";
    ctx.beginPath();
    ctx.moveTo(sx, sy - sr);
    ctx.lineTo(sx + sr * 0.35, sy - sr * 0.35);
    ctx.lineTo(sx + sr, sy);
    ctx.lineTo(sx + sr * 0.35, sy + sr * 0.35);
    ctx.lineTo(sx, sy + sr);
    ctx.lineTo(sx - sr * 0.35, sy + sr * 0.35);
    ctx.lineTo(sx - sr, sy);
    ctx.lineTo(sx - sr * 0.35, sy - sr * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Suspended hover-bucket brimming with shiny cartoon ice cubes that wobbles & tips over every 5s!
 */
export function drawIceBucket(
  ctx,
  { x, y, tipAngle = 0, isWarning = false, hasIceInside = true, timeSec = 0 }
) {
  ctx.save();
  const jitterX = isWarning ? Math.sin(timeSec * 46) * 2.8 : 0;

  // Hover drone suspension mount above the bucket pivot
  ctx.save();
  ctx.translate(x + jitterX, y);

  // Glowing cyan anti-grav suspension ring
  ctx.fillStyle = "rgba(34, 211, 238, 0.25)";
  ctx.beginPath();
  ctx.ellipse(0, -28, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-18, -32, 36, 10, 5);
  ctx.fill();
  ctx.stroke();

  // Twin side hanger struts down to pivot axle (0, 0)
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-22, 0);
  ctx.moveTo(14, -22);
  ctx.lineTo(22, 0);
  ctx.stroke();

  if (isWarning) {
    ctx.fillStyle = "#bae6fd";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("❄️ ICE TIPPING!", 0, -40);
    ctx.fillText("❄️ ICE TIPPING!", 0, -40);
  }

  // Rotate bucket around its side trunnion pivot!
  ctx.rotate(tipAngle);

  // Mound of gleaming cartoon ice cubes heaped at the top of the bucket
  if (hasIceInside) {
    const cubes = [
      { cx: -11, cy: -15, s: 12, r: -0.18 },
      { cx: 1, cy: -18, s: 13, r: 0.14 },
      { cx: 12, cy: -14, s: 11.5, r: 0.28 },
      { cx: -5, cy: -9, s: 11, r: 0.05 },
      { cx: 7, cy: -9, s: 11, r: -0.12 },
    ];
    cubes.forEach((c) => {
      ctx.save();
      ctx.translate(c.cx, c.cy);
      ctx.rotate(c.r);
      ctx.fillStyle = "#cffafe";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-c.s / 2, -c.s / 2, c.s, c.s, 3);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-c.s / 2 + 2, -c.s / 2 + 2, c.s * 0.38, c.s * 0.38);
      ctx.restore();
    });
  }

  // Tapered frosty steel-blue cartoon bucket body
  const bGrad = ctx.createLinearGradient(-24, 0, 24, 0);
  bGrad.addColorStop(0, "#38bdf8");
  bGrad.addColorStop(0.35, "#bae6fd");
  bGrad.addColorStop(1, "#0284c7");
  ctx.fillStyle = bGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-24, -10);
  ctx.lineTo(24, -10);
  ctx.lineTo(18, 28);
  ctx.lineTo(-18, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rolled upper bucket rim
  ctx.fillStyle = "#e0f2fe";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-26, -13, 52, 7, 3.5);
  ctx.fill();
  ctx.stroke();

  // Crisp snowflake / ice diamond crest on bucket front
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0369a1";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(7, 9);
  ctx.lineTo(0, 18);
  ctx.lineTo(-7, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Side pivot rivets
  [-21, 21].forEach((px) => {
    ctx.fillStyle = "#facc15";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(px, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
  ctx.restore();
}

/**
 */
export function drawFallingIceCube(ctx, { x, y, size = 16, rot = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  ctx.fillStyle = "rgba(165, 243, 252, 0.92)";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-size / 2, -size / 2, size, size, 3.5);
  ctx.fill();
  ctx.stroke();

  // Glossy white ice specular highlight
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(-size / 2 + 2.5, -size / 2 + 2.5, size * 0.42, size * 0.32, 1.5);
  ctx.fill();

  ctx.restore();
}

/**
 * Shows progressive fracture cracks as the player hits it 5 times to shatter free!
 */
export function drawFrozenIceBlock(
  ctx,
  { x, y, w = 32, h = 44, hitsLeft = 5, shakeTimer = 0, timeSec = 0 }
) {
  ctx.save();
  const shakeX = shakeTimer > 0 ? Math.sin(timeSec * 65) * 4.5 : 0;
  const bx = x - 9 + shakeX;
  const by = y - 8;
  const bw = w + 18;
  const bh = h + 14;

  // Translucent icy cyan block over the pilot
  const iceGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  iceGrad.addColorStop(0, "rgba(224, 242, 254, 0.72)");
  iceGrad.addColorStop(0.5, "rgba(103, 232, 249, 0.56)");
  iceGrad.addColorStop(1, "rgba(14, 165, 233, 0.68)");
  ctx.fillStyle = iceGrad;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 8);
  ctx.fill();
  ctx.stroke();

  // Crisp inner white frost bevel
  ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx + 3, by + 3, bw - 6, bh - 6, 5);
  ctx.stroke();

  // Diagonal specular ice gleam
  ctx.fillStyle = "rgba(255, 255, 255, 0.42)";
  ctx.beginPath();
  ctx.moveTo(bx + 7, by + 4);
  ctx.lineTo(bx + 19, by + 4);
  ctx.lineTo(bx + 9, by + bh - 6);
  ctx.lineTo(bx + 4, by + bh - 14);
  ctx.closePath();
  ctx.fill();

  // Progressive fracture cracks as hits accumulate (5 -> 1)!
  const cracksTaken = Math.max(0, 5 - hitsLeft);
  if (cracksTaken >= 1) {
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.25, by + 4);
    ctx.lineTo(bx + bw * 0.42, by + bh * 0.36);
    ctx.lineTo(bx + bw * 0.3, by + bh * 0.58);
    if (cracksTaken >= 2) {
      ctx.moveTo(bx + bw * 0.78, by + 8);
      ctx.lineTo(bx + bw * 0.56, by + bh * 0.44);
      ctx.lineTo(bx + bw * 0.72, by + bh * 0.74);
    }
    if (cracksTaken >= 3) {
      ctx.moveTo(bx + 5, by + bh * 0.48);
      ctx.lineTo(bx + bw * 0.52, by + bh * 0.52);
      ctx.lineTo(bx + bw - 5, by + bh * 0.38);
    }
    if (cracksTaken >= 4) {
      ctx.moveTo(bx + bw * 0.48, by + bh * 0.44);
      ctx.lineTo(bx + bw * 0.22, by + bh - 5);
      ctx.moveTo(bx + bw * 0.54, by + bh * 0.48);
      ctx.lineTo(bx + bw * 0.84, by + bh - 6);
    }
    ctx.stroke();
  }

  // Overhead Breakout Counter Prompt!
  const cx = x + w / 2;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 68, by - 26, 136, 20, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`❄️ FROZEN! Hit ${hitsLeft}x!`, cx, by - 12);

  ctx.restore();
}

/**
 * Oak-and-steel torsion catapult with spoked wheels and a cushioned launch spoon
 * that rests cocked on the left and whips forward ("💥 FLING!") to hurl pilots across craters!
 */
export function drawCatapult(
  ctx,
  { x, y, w = 108, h = 30, boingTimer = 0, flipLeft = false, timeSec = 0 }
) {
  ctx.save();
  if (flipLeft) {
    ctx.translate(x * 2 + w, 0);
    ctx.scale(-1, 1);
  }

  const groundY = y + h;
  const pivotX = x + w * 0.72;
  const pivotY = groundY - 14;

  // Arm angle: 0 = pointing straight left (cocked low); swings up-and-right (~2.15 rad) when triggered!
  let swing = 0;
  if (boingTimer > 0) {
    const progress = 1 - Math.min(1, boingTimer / 0.48); // 0 -> 1
    if (progress < 0.28) {
      swing = (progress / 0.28) * 2.08;
    } else {
      const settle = (progress - 0.28) / 0.72;
      swing = 2.08 * (1 - settle * 0.85) + Math.sin(settle * Math.PI * 3) * 0.08 * (1 - settle);
    }
  } else {
    swing = Math.sin(timeSec * 3.5) * 0.025;
  }

  // Rear A-frame support strut (behind spoon arm)
  ctx.fillStyle = "#92400e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(pivotX - 16, groundY - 6);
  ctx.lineTo(pivotX - 2, pivotY - 12);
  ctx.lineTo(pivotX + 12, pivotY - 12);
  ctx.lineTo(pivotX + 20, groundY - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pivoting Wooden Spoon Arm + Red Launch Cup!
  ctx.save();
  ctx.translate(pivotX, pivotY);
  // At swing = 0, arm points left & slightly down (-0.08 rad so cup rests near y + h - 14)
  ctx.rotate(-0.08 + swing);

  const armLen = w * 0.66;
  // Sturdy tapered wooden beam extending to -armLen
  ctx.fillStyle = "#d97706";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(8, -4);
  ctx.lineTo(-armLen, -3.5);
  ctx.lineTo(-armLen, 4.5);
  ctx.lineTo(8, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cushioned crimson-and-gold catapult launch spoon/bucket at tip!
  const cupX = -armLen + 4;
  ctx.fillStyle = "#ef4444";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cupX, -4, 15, 0.08 * Math.PI, 0.92 * Math.PI, false);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden rim trim on launch spoon
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cupX - 16, -7, 32, 5.5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Heavy Oak Base Beam & Steel Corner Plates
  ctx.fillStyle = "#b45309";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(x + 8, groundY - 13, w - 14, 9, 4);
  ctx.fill();
  ctx.stroke();

  // Wood grain highlight
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(x + 14, groundY - 11, w - 26, 2.5);

  // Front upright stopper post & steel bracket
  ctx.fillStyle = "#b45309";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(pivotX + 6, pivotY - 16, 10, 22, 3);
  ctx.fill();
  ctx.stroke();

  // Twisted golden torsion rope coil + iron hub at pivot
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#64748b";
  ctx.beginPath();
  ctx.arc(pivotX, pivotY, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Two Cartoon Spoked Catapult Wheels sitting flush on the platform!
  [x + 24, x + w - 22].forEach((wx) => {
    const wy = groundY - 7.5;
    const r = 7.5;
    ctx.fillStyle = "#475569";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(wx, wy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#d97706";
    ctx.beginPath();
    ctx.arc(wx, wy, r - 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#facc15";
    ctx.beginPath();
    ctx.arc(wx, wy, 2.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Action callout when flinging!
  if (boingTimer > 0.08) {
    if (flipLeft) {
      ctx.translate(x * 2 + w, 0);
      ctx.scale(-1, 1);
    }
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "900 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("💥 FLING!", x + w / 2, y - 18);
    ctx.fillText("💥 FLING!", x + w / 2, y - 18);
  }

  ctx.restore();
}

/**
 * Streaking fiery comet tail + cratered molten-rimmed cartoon space rock!
 */
export function drawMeteorPickup(ctx, { x, y, w = 26, h = 26, timeSec = 0 }) {
  ctx.save();
  const bobY = Math.sin(timeSec * 5.2 + x * 0.03) * 3.5;
  const cx = x + w / 2;
  const cy = y + h / 2 + bobY;

  ctx.translate(cx, cy);
  ctx.rotate(-0.52); // Swooping diagonally down-left like a falling shooting meteor!

  const flicker1 = Math.sin(timeSec * 22 + x) * 3.2;
  const flicker2 = Math.cos(timeSec * 18 + y) * 2.5;

  // Outer crimson-magenta flame tail streaming behind (+X in rotated space)
  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-4, -10);
  ctx.quadraticCurveTo(14, -13, 30 + flicker1, -5);
  ctx.lineTo(22 + flicker2, 0);
  ctx.lineTo(32 - flicker1 * 0.7, 6);
  ctx.quadraticCurveTo(14, 13, -4, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Middle vibrant orange flame core
  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.moveTo(-3, -7.5);
  ctx.quadraticCurveTo(11, -9, 23 + flicker2, -2.5);
  ctx.lineTo(17, 1);
  ctx.lineTo(24 + flicker1 * 0.5, 4.5);
  ctx.quadraticCurveTo(10, 8.5, -3, 7.5);
  ctx.closePath();
  ctx.fill();

  // Inner white-hot yellow flame tongue
  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.moveTo(-2, -4.5);
  ctx.quadraticCurveTo(8, -5, 15 + flicker1 * 0.4, 0);
  ctx.quadraticCurveTo(8, 5, -2, 4.5);
  ctx.closePath();
  ctx.fill();

  // Trailing glowing ember sparks
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.arc(33 + ((timeSec * 26) % 8), -4, 2.2, 0, Math.PI * 2);
  ctx.arc(30 + (((timeSec + 0.3) * 24) % 9), 5, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Chunky Cratered Cartoon Meteor Rock Head (at -4, 0)
  const rockGrad = ctx.createRadialGradient(-7, -3, 2, -4, 0, 12);
  rockGrad.addColorStop(0, "#f59e0b");
  rockGrad.addColorStop(0.55, "#b45309");
  rockGrad.addColorStop(1, "#78350f");
  ctx.fillStyle = rockGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-4, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cute cartoon meteor craters
  ctx.fillStyle = "#451a03";
  ctx.beginPath();
  ctx.arc(-7.5, -3, 2.5, 0, Math.PI * 2);
  ctx.arc(-2, 4, 2.1, 0, Math.PI * 2);
  ctx.arc(-0.5, -3.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Leading hot incandescent rim highlight
  ctx.strokeStyle = "#fef08a";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(-4, 0, 8.2, Math.PI * 0.68, Math.PI * 1.35);
  ctx.stroke();

  ctx.restore();
}

/**
 * Flush yellow-and-black hazard floor grate from which 5 gleaming metallic spikes
 * rattle in warning and shoot straight out of the ground every 5 seconds!
 */
export function drawPopupSpikes(
  ctx,
  { x, y, w = 72, h = 38, extendRatio = 0, isWarning = false, timeSec = 0 }
) {
  ctx.save();
  const baseH = 8;
  const floorY = y + h;
  const plateY = floorY - baseH;
  const maxSpikeH = h - baseH + 2;
  const rattleX = isWarning ? Math.sin(timeSec * 52) * 2.2 : 0;

  // Clip spikes cleanly to above the hazard floor housing so they slide out of the ground!
  if (extendRatio > 0.02) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - 6, y - 14, w + 12, h - baseH + 15);
    ctx.clip();

    const spikeCount = 5;
    const padX = 5;
    const spikeW = (w - padX * 2) / spikeCount;
    const curRise = maxSpikeH * Math.max(0, Math.min(1, extendRatio));
    const tipY = plateY + 1 - curRise;
    const spikeBottomY = plateY + maxSpikeH + 2;

    for (let i = 0; i < spikeCount; i++) {
      const sx = x + padX + i * spikeW + rattleX;
      const midX = sx + spikeW / 2;

      // Left bright silver facet
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(sx + 0.5, spikeBottomY);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(midX, spikeBottomY);
      ctx.closePath();
      ctx.fill();

      // Right icy steel-blue facet
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(midX, tipY);
      ctx.lineTo(sx + spikeW - 0.5, spikeBottomY);
      ctx.lineTo(midX, spikeBottomY);
      ctx.closePath();
      ctx.fill();

      // Crisp cartoon spike outline
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(sx + 0.5, spikeBottomY);
      ctx.lineTo(midX, tipY);
      ctx.lineTo(sx + spikeW - 0.5, spikeBottomY);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Yellow-and-black hazard base plate bolted flush onto the platform surface
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, plateY, w, baseH, [3, 3, 1, 1]);
  ctx.fillStyle = "#1e293b";
  ctx.fill();
  ctx.clip();

  ctx.fillStyle = "#facc15";
  for (let stripeX = x - 8; stripeX < x + w + 8; stripeX += 14) {
    ctx.beginPath();
    ctx.moveTo(stripeX, plateY + baseH);
    ctx.lineTo(stripeX + 6, plateY);
    ctx.lineTo(stripeX + 12, plateY);
    ctx.lineTo(stripeX + 6, plateY + baseH);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x, plateY, w, baseH, [3, 3, 1, 1]);
  ctx.stroke();

  // Status warning / pop callout!
  if (isWarning) {
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("⚠️ SPIKES!", x + w / 2 + rattleX, plateY - 12);
    ctx.fillText("⚠️ SPIKES!", x + w / 2 + rattleX, plateY - 12);
  }

  ctx.restore();
}

/**
 * Two-wheel knobby space-motocross Mars Bike with coil suspension, twin turbo tailpipes,
 */
export function drawMarsBike(
  ctx,
  {
    x,
    y,
    w = 98,
    h = 62,
    pilotInside = null,
    driveOffsetX = 0,
    wheelSpinOffset = null,
    isDriving = false,
    showParkingPad = true,
    bannerText = undefined,
    timeSec = 0,
  }
) {
  ctx.save();

  // Optional glowing bike pad on the ground
  if (showParkingPad) {
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x - 6, y + h - 5, w + 12, 7, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    for (let sx = x + 4; sx < x + w - 8; sx += 20) {
      ctx.fillRect(sx, y + h - 4, 10, 3);
    }
  }

  const rx = x + driveOffsetX;
  const spinDist = wheelSpinOffset !== null ? wheelSpinOffset : driveOffsetX;
  const bounceY = isDriving
    ? Math.sin(timeSec * 38) * 1.8
    : Math.sin(timeSec * 3.5) * 0.6;
  const wheelR = 14;
  const wheelCy = y + h - wheelR - 1;
  const rearWx = rx + 21;
  const frontWx = rx + w - 20;

  // Twin Turbo Booster Flame when riding!
  if (isDriving) {
    const flameLen = 20 + Math.sin(timeSec * 48) * 7;
    ctx.fillStyle = "#f97316";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(rx + 8, y + h - 26 + bounceY);
    ctx.lineTo(rx - flameLen, y + h - 22 + bounceY);
    ctx.lineTo(rx + 8, y + h - 17 + bounceY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(rx + 8, y + h - 24 + bounceY);
    ctx.lineTo(rx - flameLen * 0.55, y + h - 21.5 + bounceY);
    ctx.lineTo(rx + 8, y + h - 19 + bounceY);
    ctx.closePath();
    ctx.fill();
  }

  // Warm headlight beam cone ahead of Mars Bike
  const beamGrad = ctx.createLinearGradient(rx + w - 10, 0, rx + w + 82, 0);
  beamGrad.addColorStop(0, "rgba(254, 240, 138, 0.36)");
  beamGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(rx + w - 11, y + 22 + bounceY);
  ctx.lineTo(rx + w + 82, y + 8 + bounceY);
  ctx.lineTo(rx + w + 82, y + 48 + bounceY);
  ctx.lineTo(rx + w - 11, y + 30 + bounceY);
  ctx.closePath();
  ctx.fill();

  // Draw 2 Knobby Motocross Mars Wheels first so forks/swingarm clamp cleanly onto hubs!
  const wheelSpin = spinDist * 0.095;
  [rearWx, frontWx].forEach((wx) => {
    ctx.save();
    ctx.translate(wx, wheelCy);
    ctx.rotate(wheelSpin);

    // Thick knobby Mars tire
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, wheelR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Perimeter tire knobs
    ctx.fillStyle = "#475569";
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (wheelR - 2), Math.sin(a) * (wheelR - 2), 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Vibrant Mars-orange alloy rim
    ctx.fillStyle = "#fb923c";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(0, 0, 7.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Spokes so spin is super readable
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6.8, 0);
    ctx.lineTo(6.8, 0);
    ctx.moveTo(0, -6.8);
    ctx.lineTo(0, 6.8);
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  // --- Mars Bike Chassis, Forks, Saddle & Rider (with slight wheelie pop when accelerating!) ---
  ctx.save();
  const wheelieTilt = isDriving && driveOffsetX > 8 ? -0.075 : 0;
  ctx.translate(rearWx, wheelCy);
  ctx.rotate(wheelieTilt);
  ctx.translate(-rearWx, -wheelCy + bounceY);

  // Rear swingarm + yellow coil shock + twin angled chrome exhaust pipes
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(rearWx, wheelCy);
  ctx.lineTo(rx + 44, y + 34);
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rearWx, wheelCy);
  ctx.lineTo(rx + 44, y + 34);
  ctx.stroke();

  // Twin rear turbo tailpipes
  ctx.fillStyle = "#64748b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(rx + 34, y + 33);
  ctx.lineTo(rx + 7, y + 26);
  ctx.lineTo(rx + 6, y + 33);
  ctx.lineTo(rx + 34, y + 39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Telescopic front forks from front axle up to handlebars
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(frontWx, wheelCy);
  ctx.lineTo(rx + 64, y + 14);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(frontWx, wheelCy);
  ctx.lineTo(rx + 64, y + 14);
  ctx.stroke();

  // Front mudguard fender over front tire
  ctx.fillStyle = "#f97316";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(frontWx, wheelCy, wheelR + 4, -Math.PI * 0.82, -Math.PI * 0.22);
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#f97316";
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.strokeStyle = INK;
  ctx.stroke();

  // Pilot Riding the Mars Bike (drawn behind handlebars/windscreen!)
  if (pilotInside) {
    const seatX = rx + 42;
    const seatY = y + 26;

    // Jetpack cylinders on rider's back
    ctx.fillStyle = "#e2e8f0";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(seatX - 15, seatY - 18, 9, 18, 3);
    ctx.fill();
    ctx.stroke();

    // Bent leg gripping tank down to footpeg
    ctx.strokeStyle = pilotInside.suitSecondary || "#1d4ed8";
    ctx.lineWidth = 6.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(seatX - 2, seatY);
    ctx.lineTo(seatX + 8, seatY + 8);
    ctx.lineTo(seatX + 3, seatY + 16);
    ctx.stroke();

    // Torso leaning sportily toward handlebars
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(seatX - 8, seatY - 19, 15, 20, 5);
    ctx.fill();
    ctx.stroke();

    // Helmet + glowing visor + antenna
    const hx = seatX + 1;
    const hy = seatY - 29;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(hx - 2, hy - 9);
    ctx.lineTo(hx - 4, hy - 15);
    ctx.stroke();
    ctx.fillStyle = pilotInside.visorColor;
    ctx.beginPath();
    ctx.arc(hx - 4, hy - 16, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(hx, hy, 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pilotInside.visorColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(hx - 1, hy - 5, 10.5, 7.5, 3.5);
    ctx.fill();
    ctx.stroke();

    // Arm reaching forward gripping the Mars Bike handlebar!
    ctx.strokeStyle = pilotInside.suitPrimary;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(seatX + 3, seatY - 13);
    ctx.lineTo(rx + 62, y + 14);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(seatX + 3, seatY - 13);
    ctx.lineTo(rx + 62, y + 14);
    ctx.stroke();
  }

  // Sleek White & Mars-Orange Bike Frame + Fuel Tank + Engine Cowl
  ctx.fillStyle = "#f8fafc";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(rx + 22, y + 26);
  ctx.lineTo(rx + 50, y + 23);
  ctx.lineTo(rx + 74, y + 17);
  ctx.lineTo(rx + 84, y + 26);
  ctx.lineTo(rx + 64, y + 38);
  ctx.lineTo(rx + 36, y + 39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mars-orange lower belly shroud
  ctx.fillStyle = "#f97316";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(rx + 34, y + 31);
  ctx.lineTo(rx + 78, y + 27);
  ctx.lineTo(rx + 65, y + 39);
  ctx.lineTo(rx + 37, y + 39);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing cyan power core cell in center frame
  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(rx + 48, y + 29, 13, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Contoured dark motocross saddle
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rx + 28, y + 22, 24, 6.5, 3);
  ctx.fill();
  ctx.stroke();

  // Translucent cyan aerodynamic bubble windscreen + handlebars
  ctx.fillStyle = "rgba(56, 189, 248, 0.78)";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(rx + 68, y + 18);
  ctx.quadraticCurveTo(rx + 73, y + 6, rx + 82, y + 19);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Handlebar grip
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(rx + 58, y + 11, 10, 4.5, 2);
  ctx.fill();

  // Bright LED Headlight on nose
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(rx + 81, y + 21, 6, 8, 2.5);
  ctx.fill();
  ctx.stroke();

  ctx.restore(); // End wheelie/bounce transform

  // Overhead status callout banner
  const resolvedBanner =
    bannerText !== undefined
      ? bannerText
      : isDriving && pilotInside
        ? `🏍️ MARS BIKE AWAY!`
        : "🏍️ HOP ON MARS BIKE!";

  if (resolvedBanner) {
    const bannerX = Math.max(92, rx + w / 2);
    const bannerY = y - 8;
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText(resolvedBanner, bannerX, bannerY);
    ctx.fillText(resolvedBanner, bannerX, bannerY);
  }

  ctx.restore();
}

/**
 * A big flat-topped cratered space meteor gliding back and forth like a ferry,
 * trailing flickering fiery flames behind its direction of travel!
 */
export function drawMovingMeteorPlatform(
  ctx,
  { x, y, w = 136, h = 28, dx = 0, timeSec = 0 }
) {
  ctx.save();

  const dir = dx < -0.05 ? -1 : 1; // +1 moving right (flames trail left), -1 moving left (flames trail right)
  const cx = x + w / 2;
  const cy = y + h / 2;
  const flicker1 = Math.sin(timeSec * 24) * 5;
  const flicker2 = Math.cos(timeSec * 19) * 4;

  // Streaming fiery comet tail behind the moving meteor!
  const tailBaseX = dir > 0 ? x + 14 : x + w - 14;
  const tailSign = dir > 0 ? -1 : 1;

  ctx.fillStyle = "#f43f5e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(tailBaseX, y + 3);
  ctx.lineTo(tailBaseX + tailSign * (34 + flicker1), y - 2);
  ctx.lineTo(tailBaseX + tailSign * (22 + flicker2), cy);
  ctx.lineTo(tailBaseX + tailSign * (38 - flicker1 * 0.6), y + h + 4);
  ctx.lineTo(tailBaseX, y + h - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fb923c";
  ctx.beginPath();
  ctx.moveTo(tailBaseX, y + 6);
  ctx.lineTo(tailBaseX + tailSign * (24 + flicker2), y + 3);
  ctx.lineTo(tailBaseX + tailSign * 15, cy);
  ctx.lineTo(tailBaseX + tailSign * (26 + flicker1 * 0.5), y + h - 1);
  ctx.lineTo(tailBaseX, y + h - 5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(tailBaseX + tailSign * (41 + ((timeSec * 30) % 9)), y + 4, 2.6, 0, Math.PI * 2);
  ctx.arc(tailBaseX + tailSign * (37 + (((timeSec + 0.4) * 26) % 10)), y + h - 3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Giant Chunky Meteor Rock Body (flat walkable top at y, rugged rounded asteroid belly below!)
  const rockGrad = ctx.createLinearGradient(x, y, x, y + h + 8);
  rockGrad.addColorStop(0, "#d97706");
  rockGrad.addColorStop(0.45, "#92400e");
  rockGrad.addColorStop(1, "#451a03");
  ctx.fillStyle = rockGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(x + 8, y);
  ctx.lineTo(x + w - 8, y);
  ctx.quadraticCurveTo(x + w + 3, y + 4, x + w - 2, y + h * 0.68);
  ctx.quadraticCurveTo(x + w * 0.78, y + h + 7, x + w * 0.52, y + h + 4);
  ctx.quadraticCurveTo(x + w * 0.24, y + h + 8, x + 3, y + h * 0.7);
  ctx.quadraticCurveTo(x - 3, y + 5, x + 8, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Glowing golden-amber walkable meteor crust along top edge!
  ctx.fillStyle = "#fbbf24";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 6, y, w - 12, 6.5, 3);
  ctx.fill();
  ctx.stroke();

  // Cartoon Meteor Craters across the rock belly
  ctx.fillStyle = "#451a03";
  ctx.strokeStyle = "#78350f";
  ctx.lineWidth = 1.4;
  [
    { ox: 0.22, oy: 0.58, rx: 8, ry: 4.5 },
    { ox: 0.52, oy: 0.66, rx: 10, ry: 5 },
    { ox: 0.79, oy: 0.55, rx: 7, ry: 4 },
  ].forEach((cr) => {
    ctx.beginPath();
    ctx.ellipse(x + w * cr.ox, y + h * cr.oy, cr.rx, cr.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Armored chrome-and-cobalt security bot hovering on twin jet-thruster pods,
 * with blinking radar beacon, glowing crimson visor eye & under-slung laser cannon!
 */
export function drawFlyingRobotGuard(
  ctx,
  { x, y, w = 60, h = 54, facing = -1, aimAngle = null, timeSec = 0, hurtFlash = false }
) {
  ctx.save();

  const cx = x + w / 2;
  const dir = facing >= 0 ? 1 : -1;
  const jetFlicker = Math.sin(timeSec * 32) * 3.5;
  const beaconPulse = 0.5 + 0.5 * Math.sin(timeSec * 10);

  // 1. Twin Side Hover-Jet Thruster Flames (shooting downward to keep the robot airborne!)
  [-21, 21].forEach((ox, idx) => {
    const jx = cx + ox;
    const jy = y + 32;
    const fLen = 13 + (idx === 0 ? jetFlicker : -jetFlicker * 0.8);

    ctx.fillStyle = "#0ea5e9";
    ctx.beginPath();
    ctx.moveTo(jx - 5.5, jy);
    ctx.lineTo(jx, jy + fLen + 4);
    ctx.lineTo(jx + 5.5, jy);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(jx - 3, jy);
    ctx.lineTo(jx, jy + fLen * 0.65);
    ctx.lineTo(jx + 3, jy);
    ctx.closePath();
    ctx.fill();
  });

  // 2. Shoulder Struts + Twin Hover-Thruster Pods
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#334155";
  [-21, 21].forEach((ox) => {
    const px = cx + ox - 7;
    const py = y + 17;
    // Strut bar
    ctx.fillRect(cx + (ox < 0 ? -15 : 7), y + 21, 8, 5);
    ctx.strokeRect(cx + (ox < 0 ? -15 : 7), y + 21, 8, 5);

    // Thruster pod cylinder
    ctx.beginPath();
    ctx.roundRect(px, py, 14, 16, 4);
    ctx.fill();
    ctx.stroke();

    // Cyan intake stripe
    ctx.fillStyle = hurtFlash ? "#ffffff" : "#38bdf8";
    ctx.fillRect(px + 2, py + 5, 10, 3.5);
    ctx.fillStyle = hurtFlash ? "#ffffff" : "#334155";
  });

  // 3. Blinking Security Radar Antenna on top of helmet
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, y + 9);
  ctx.lineTo(cx, y + 2);
  ctx.stroke();

  ctx.fillStyle = beaconPulse > 0.5 ? "#f43f5e" : "#fbbf24";
  ctx.beginPath();
  ctx.arc(cx, y + 2, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Armored Cartoon Robot Body & Domed Guard Helmet
  const bodyGrad = ctx.createLinearGradient(cx - 15, y + 8, cx + 15, y + 40);
  if (hurtFlash) {
    bodyGrad.addColorStop(0, "#ffffff");
    bodyGrad.addColorStop(1, "#e2e8f0");
  } else {
    bodyGrad.addColorStop(0, "#e2e8f0");
    bodyGrad.addColorStop(0.55, "#94a3b8");
    bodyGrad.addColorStop(1, "#475569");
  }
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(cx - 15, y + 8, 30, 30, [11, 11, 7, 7]);
  ctx.fill();
  ctx.stroke();

  // Blue Guard Trim Collar / Chest Badge Plate
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#2563eb";
  ctx.beginPath();
  ctx.roundRect(cx - 11, y + 26, 22, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Gold Guard Badge Star Dot
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.arc(cx, y + 30, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // 5. Dark Tactical Visor Slot + Glowing Red Laser-Scanner Eye!
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(cx - 11, y + 13, 22, 9.5, 4);
  ctx.fill();

  const eyeX = cx + dir * 4;
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.arc(eyeX, y + 17.8, 3.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fecaca";
  ctx.beginPath();
  ctx.arc(eyeX + dir * 0.8, y + 17, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // 6. Under-Slung Pivoting Cartoon Laser Cannon!
  const gunAngle =
    aimAngle !== null ? aimAngle : dir > 0 ? 0.32 : Math.PI - 0.32;
  ctx.save();
  ctx.translate(cx, y + 40);
  ctx.rotate(gunAngle);

  // Turret mount ball
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#1e293b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cannon barrel
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#475569";
  ctx.beginPath();
  ctx.roundRect(2, -3.5, 14, 7, 2.5);
  ctx.fill();
  ctx.stroke();

  // Glowing crimson laser muzzle tip
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(16.5, 0, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

/**
 * Backdrop draws the dark sci-fi interior tunnel wall behind the player;
 * Foreground draws the reinforced crush ceiling & hydraulic rising floor piston plates!
 */
export function drawSquishHallBackdrop(ctx, hall, timeSec = 0) {
  ctx.save();
  const roofBottomY = hall.roofY + hall.roofH;
  const hallH = hall.baseY - roofBottomY;

  // Interior dark armored hall backdrop
  const bgGrad = ctx.createLinearGradient(hall.x, roofBottomY, hall.x, hall.baseY);
  bgGrad.addColorStop(0, "#120d24");
  bgGrad.addColorStop(0.5, "#1d1536");
  bgGrad.addColorStop(1, "#140f28");
  ctx.fillStyle = bgGrad;
  ctx.fillRect(hall.x, roofBottomY, hall.w, hallH + 105);

  // Vertical steel rib dividers matching each floor piston zone
  ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
  ctx.lineWidth = 2;
  hall.segments.forEach((seg, idx) => {
    if (idx > 0) {
      ctx.beginPath();
      ctx.moveTo(seg.x, roofBottomY);
      ctx.lineTo(seg.x, hall.baseY);
      ctx.stroke();
    }

    // Subtle upward warning arrows on the back wall of active/rising zones!
    const isHot = seg.state === "WARNING" || seg.state === "RISING" || seg.state === "TOP";
    const pulse = isHot ? 0.45 + 0.35 * Math.sin(timeSec * 20) : 0.12;
    ctx.fillStyle = isHot ? `rgba(244, 63, 94, ${pulse})` : `rgba(251, 191, 36, ${pulse})`;
    const midX = seg.x + seg.w / 2;
    const midY = roofBottomY + hallH * 0.52;
    ctx.beginPath();
    ctx.moveTo(midX, midY - 14);
    ctx.lineTo(midX + 13, midY + 6);
    ctx.lineTo(midX + 5, midY + 6);
    ctx.lineTo(midX + 5, midY + 16);
    ctx.lineTo(midX - 5, midY + 16);
    ctx.lineTo(midX - 5, midY + 6);
    ctx.lineTo(midX - 13, midY + 6);
    ctx.closePath();
    ctx.fill();
  });

  // Entrance & Exit archway pillars (left & right frames of the 400m hall)
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.fillRect(hall.x, roofBottomY, 8, hallH);
  ctx.strokeRect(hall.x, roofBottomY, 8, hallH);
  ctx.fillRect(hall.x + hall.w - 8, roofBottomY, 8, hallH);
  ctx.strokeRect(hall.x + hall.w - 8, roofBottomY, 8, hallH);

  ctx.restore();
}

export function drawSquishHallForeground(ctx, hall, timeSec = 0) {
  ctx.save();
  const roofBottomY = hall.roofY + hall.roofH;

  // 1. Segmented Hydraulic Rising Floor Plates!
  hall.segments.forEach((seg) => {
    const isWarn = seg.state === "WARNING";
    const isRising = seg.state === "RISING" || seg.state === "TOP";
    const shakeX = isWarn ? Math.sin(timeSec * 55) * 2.5 : 0;
    const sx = seg.x + shakeX;
    const sy = seg.y;
    const pistonDepth = Math.max(0, hall.bottomY - (sy + 24));

    // Deep housing pit & twin telescopic chrome hydraulic piston rods below the rising plate!
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(seg.x + 2, hall.baseY + 16, seg.w - 4, hall.bottomY - (hall.baseY + 16));

    if (pistonDepth > 2) {
      [seg.x + 24, seg.x + seg.w - 24].forEach((rodX) => {
        // Outer cylinder sleeve
        ctx.fillStyle = "#475569";
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        const lowerY = Math.min(hall.bottomY - 12, Math.max(sy + 24, hall.baseY + 10));
        ctx.fillRect(rodX - 8, lowerY, 16, hall.bottomY - lowerY);
        ctx.strokeRect(rodX - 8, lowerY, 16, hall.bottomY - lowerY);

        // Inner gleaming chrome hydraulic shaft!
        const rodGrad = ctx.createLinearGradient(rodX - 5, sy + 22, rodX + 5, sy + 22);
        rodGrad.addColorStop(0, "#f8fafc");
        rodGrad.addColorStop(0.5, "#cbd5e1");
        rodGrad.addColorStop(1, "#64748b");
        ctx.fillStyle = rodGrad;
        ctx.fillRect(rodX - 5, sy + 22, 10, Math.max(4, lowerY - (sy + 22) + 8));
        ctx.strokeRect(rodX - 5, sy + 22, 10, Math.max(4, lowerY - (sy + 22) + 8));
      });
    }

    // Chunky Armored Floor Piston Block (`24px` thick steel deck + base skirt)
    ctx.fillStyle = isRising ? "#7f1d1d" : "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(sx + 1, sy, seg.w - 2, 24, 3);
    ctx.fill();
    ctx.stroke();

    // Glowing Pressure-Plate Top Strip (cyan idle -> flashing gold warning -> hot crimson rising!)
    const topStripColor = isRising
      ? "#f43f5e"
      : isWarn
        ? Math.sin(timeSec * 36) > 0
          ? "#fde047"
          : "#ef4444"
        : "#38bdf8";
    ctx.fillStyle = topStripColor;
    ctx.fillRect(sx + 3, sy + 1, seg.w - 6, 5);

    // Hazard diagonal stripes along front face of the piston block
    ctx.save();
    ctx.beginPath();
    ctx.rect(sx + 4, sy + 8, seg.w - 8, 12);
    ctx.clip();
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(sx + 4, sy + 8, seg.w - 8, 12);
    ctx.fillStyle = isRising ? "#fb7185" : "#facc15";
    for (let hx = sx - 12; hx < sx + seg.w + 16; hx += 18) {
      ctx.beginPath();
      ctx.moveTo(hx, sy + 20);
      ctx.lineTo(hx + 8, sy + 20);
      ctx.lineTo(hx + 14, sy + 8);
      ctx.lineTo(hx + 6, sy + 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    if (isWarn) {
      ctx.font = "800 10px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fde047";
      ctx.fillText("⚠️ UP!", sx + seg.w / 2, sy - 6);
    } else if (seg.slamFlashTimer > 0) {
      ctx.font = "800 11px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fb7185";
      ctx.fillText("💥 SQUISH!", sx + seg.w / 2, roofBottomY + 20);
    }
  });

  // 2. Heavy Reinforced 400m Cartoon Hall Roof Girder Overhead!
  const roofGrad = ctx.createLinearGradient(hall.x, hall.roofY, hall.x, roofBottomY);
  roofGrad.addColorStop(0, "#334155");
  roofGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(hall.x, hall.roofY, hall.w, hall.roofH, 4);
  ctx.fill();
  ctx.stroke();

  // Walkable golden-amber roof trim on top
  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(hall.x + 2, hall.roofY + 1, hall.w - 4, 5);

  // Caution crush-teeth / bumper strip along the ceiling underside (`roofBottomY`)
  ctx.save();
  ctx.beginPath();
  ctx.rect(hall.x + 4, roofBottomY - 8, hall.w - 8, 7);
  ctx.clip();
  ctx.fillStyle = "#facc15";
  for (let rx = hall.x; rx < hall.x + hall.w + 20; rx += 22) {
    ctx.fillRect(rx, roofBottomY - 8, 11, 7);
  }
  ctx.restore();

  // Industrial Cartoon Title Plate centered on the Hall Roof Girder
  const midHallX = hall.x + hall.w / 2;
  ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(midHallX - 82, hall.roofY + 7, 164, 16, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.font = "800 10px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`⚠️ ${Math.round(hall.w)}m SQUISH HALL`, midHallX, hall.roofY + 18.5);

  ctx.restore();
}

/**
 * Flush burner grate mounted on a platform that flickers a warning and blasts
 * a roaring multi-layered cartoon pillar of fire upward every 5 seconds!
 */
export function drawPopupFireJet(
  ctx,
  { x, y, w = 64, h = 92, extendRatio = 0, isWarning = false, timeSec = 0 }
) {
  ctx.save();
  const baseY = y + h;
  const cx = x + w / 2;
  const flameH = Math.max(0, (h - 8) * extendRatio);

  // 1. Roaring Cartoon Fire Pillar shooting upward out of the burner grate!
  if (flameH > 3) {
    const sway1 = Math.sin(timeSec * 28) * 5.5;
    const sway2 = Math.cos(timeSec * 23) * 4.5;
    const topY = baseY - 6 - flameH;

    // Warm fiery glow aura
    ctx.save();
    ctx.shadowColor = "rgba(249, 115, 22, 0.65)";
    ctx.shadowBlur = 16;

    // Outer crimson-red cartoon flame tongues
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x + 8, baseY - 6);
    ctx.quadraticCurveTo(x + 2 + sway2 * 0.5, baseY - flameH * 0.48, x + 13 + sway1 * 0.5, topY + flameH * 0.24);
    ctx.lineTo(x + 19, baseY - flameH * 0.56);
    ctx.quadraticCurveTo(cx - 8 + sway1, topY + 6, cx + sway1 * 0.7, topY);
    ctx.quadraticCurveTo(cx + 9 + sway2, topY + 8, x + w - 19, baseY - flameH * 0.56);
    ctx.lineTo(x + w - 13 + sway2 * 0.5, topY + flameH * 0.24);
    ctx.quadraticCurveTo(x + w - 2 + sway1 * 0.4, baseY - flameH * 0.48, x + w - 8, baseY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Middle blazing orange flame body
    ctx.fillStyle = "#fb923c";
    ctx.beginPath();
    ctx.moveTo(x + 14, baseY - 6);
    ctx.quadraticCurveTo(x + 11 + sway1 * 0.4, baseY - flameH * 0.45, cx + sway2 * 0.6, topY + flameH * 0.14);
    ctx.quadraticCurveTo(x + w - 11 + sway2 * 0.4, baseY - flameH * 0.45, x + w - 14, baseY - 6);
    ctx.closePath();
    ctx.fill();

    // Inner bright yellow-white hot flame core
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.moveTo(x + 21, baseY - 6);
    ctx.quadraticCurveTo(cx + sway1 * 0.35, topY + flameH * 0.34, x + w - 21, baseY - 6);
    ctx.closePath();
    ctx.fill();

    // Rising cartoon ember sparks!
    ctx.fillStyle = "#fde047";
    [-11, 0, 12].forEach((ox, idx) => {
      const sparkLift = ((timeSec * 70 + idx * 19) % 24);
      ctx.beginPath();
      ctx.arc(cx + ox + sway1 * 0.3, topY + 8 - sparkLift, 2.5, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 2. Flush Steel Floor Fire Burner Grate (sits right on top of the platform at baseY - 8..baseY)
  const rattleX = isWarning ? Math.sin(timeSec * 52) * 1.8 : 0;
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(x + rattleX, baseY - 8, w, 8, 3);
  ctx.fill();
  ctx.stroke();

  // Glowing hot ember nozzle slots along the burner grate!
  const slotGlow = extendRatio > 0.3 || isWarning ? "#fde047" : "#f97316";
  ctx.fillStyle = slotGlow;
  for (let gx = x + 8; gx <= x + w - 14; gx += 12) {
    ctx.fillRect(gx + rattleX, baseY - 6, 7, 4);
  }

  // Warning callout right before the 5s fire jet blasts up!
  if (isWarning) {
    ctx.fillStyle = "rgba(124, 45, 18, 0.92)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 32, baseY - 34, 64, 17, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.font = "800 10px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("🔥 FIRE!", cx, baseY - 22);
  }

  ctx.restore();
}

/**
 * Glowing cyan-violet stopwatch projectile with spinning clock hands & ripple halo!
 */
export function drawTimeFreezeOrb(ctx, { x, y, timeSec = 0 }) {
  ctx.save();
  ctx.translate(x, y);

  const pulse = 1 + 0.1 * Math.sin(timeSec * 14);
  ctx.shadowColor = "#22d3ee";
  ctx.shadowBlur = 12;

  // Outer spinning chrono ring
  ctx.strokeStyle = "#a855f7";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 12.5 * pulse, timeSec * 5, timeSec * 5 + Math.PI * 1.45);
  ctx.stroke();

  // Stopwatch Face Orb
  ctx.fillStyle = "#cffafe";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden stopwatch crown button on top
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(-2.5, -13, 5, 3.5, 1.5);
  ctx.fill();
  ctx.stroke();

  // Spinning cartoon clock hands inside the orb!
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  const handA = timeSec * 12;
  const handB = -timeSec * 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(handA) * 6.2, Math.sin(handA) * 6.2);
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(handB) * 4.4, Math.sin(handB) * 4.4);
  ctx.stroke();

  ctx.fillStyle = "#ec4899";
  ctx.beginPath();
  ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Suspends the pilot motionless in time inside a shimmering clockwork stasis sphere!
 */
export function drawTimeFreezeBubble(ctx, { x, y, w, h, timeLeft = 1.5, timeSec = 0 }) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  const r = Math.max(w, h) * 0.72;

  // Translucent cyan-violet time stasis sphere
  const grad = ctx.createRadialGradient(cx - 6, cy - 8, 4, cx, cy, r);
  grad.addColorStop(0, "rgba(224, 242, 254, 0.22)");
  grad.addColorStop(0.65, "rgba(56, 189, 248, 0.34)");
  grad.addColorStop(1, "rgba(168, 85, 247, 0.56)");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Clock tick marks around the stasis bubble rim!
  ctx.save();
  ctx.translate(cx, cy);
  ctx.strokeStyle = "rgba(254, 240, 138, 0.9)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * (r - 5), Math.sin(ang) * (r - 5));
    ctx.lineTo(Math.cos(ang) * (r - 1), Math.sin(ang) * (r - 1));
    ctx.stroke();
  }

  // Frozen twitching clock hands overlaid across bubble!
  const tickSnap = Math.floor(timeSec * 8) * 0.25;
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(tickSnap) * (r * 0.58), Math.sin(tickSnap) * (r * 0.58));
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(-1.1) * (r * 0.4), Math.sin(-1.1) * (r * 0.4));
  ctx.stroke();
  ctx.restore();

  // Overhead "⏰ FROZEN IN TIME!" badge
  const badgeText = `⏰ FROZEN IN TIME! ${timeLeft.toFixed(1)}s`;
  ctx.fillStyle = "rgba(30, 27, 75, 0.94)";
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - 76, cy - r - 28, 152, 21, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.font = "800 11px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(badgeText, cx, cy - r - 13.5);

  ctx.restore();
}

/**
 * Springs up along the west edge (`x = 2090`) as soon as you step onto Snoolo's Boss Arena,
 * preventing any retreat off the platform until Big Boss Snoolo is defeated!
 */
export function drawBossArenaLockBarrier(ctx, { x, bottomY = 440, timeSec = 0 }) {
  ctx.save();
  const topY = 8;
  const beamH = Math.max(40, bottomY - topY);
  const pulse = 0.72 + 0.28 * Math.sin(timeSec * 11);

  ctx.save();
  ctx.shadowColor = "rgba(244, 63, 94, 0.85)";
  ctx.shadowBlur = 16;
  const beamGrad = ctx.createLinearGradient(x - 8, topY, x + 8, topY);
  beamGrad.addColorStop(0, "rgba(244, 63, 94, 0.15)");
  beamGrad.addColorStop(0.5, `rgba(251, 113, 133, ${0.85 * pulse + 0.12})`);
  beamGrad.addColorStop(1, "rgba(244, 63, 94, 0.15)");
  ctx.fillStyle = beamGrad;
  ctx.fillRect(x - 7, topY, 14, beamH);

  // Hot white-gold laser core wire
  ctx.fillStyle = "#fef08a";
  ctx.fillRect(x - 2, topY, 4, beamH);
  ctx.restore();

  // 2. Animated rising energy rings / chevrons along the forcefield
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  const step = 46;
  const scroll = (timeSec * 85) % step;
  for (let ry = bottomY - 16 - scroll; ry > topY + 18; ry -= step) {
    ctx.beginPath();
    ctx.moveTo(x - 7, ry + 5);
    ctx.lineTo(x, ry - 4);
    ctx.lineTo(x + 7, ry + 5);
    ctx.stroke();
  }

  // 3. Cartoon Emitter Pylon bolted onto the west lip of Snoolo's Boss Arena
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(x - 12, bottomY - 18, 24, 18, [6, 6, 2, 2]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(x, bottomY - 9, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Cartoon "🔒 LOCKED!" warning pill so players immediately see there's no turning back!
  const badgeY = Math.min(265, bottomY - 175);
  ctx.fillStyle = "rgba(88, 28, 135, 0.94)";
  ctx.strokeStyle = "#fb7185";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x + 10, badgeY - 12, 118, 22, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🔒 BOSS LOCK!", x + 69, badgeY + 2.5);

  ctx.restore();
}

/**
 * Sleek turquoise-and-gold wind glider with glowing air-cushion hover skirt, twin rear wind-fan
 */
export function drawWindSkimmer(
  ctx,
  {
    x,
    y,
    w = 108,
    h = 64,
    pilotInside = null,
    driveOffsetX = 0,
    wheelSpinOffset = null,
    isDriving = false,
    showParkingPad = true,
    bannerText = undefined,
    timeSec = 0,
  }
) {
  ctx.save();

  if (showParkingPad) {
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x - 6, y + h - 5, w + 12, 7, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#22d3ee";
    for (let sx = x + 4; sx < x + w - 8; sx += 20) {
      ctx.fillRect(sx, y + h - 4, 11, 3);
    }
  }

  const rx = x + driveOffsetX;
  const spinPhase = (wheelSpinOffset !== null ? wheelSpinOffset * 0.14 : timeSec * 14) + timeSec * 9;
  const hoverBob = isDriving
    ? Math.sin(timeSec * 24) * 2.2 - 3.5
    : Math.sin(timeSec * 4.5) * 2.6 - 2;
  const hy = y + hoverBob;

  // Swirling cyan wind wake rings behind Rear Turbine when skimming!
  if (isDriving) {
    for (let i = 0; i < 3; i++) {
      const u = ((timeSec * 3.8 + i * 0.33) % 1);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.78 * (1 - u));
      ctx.strokeStyle = i % 2 === 0 ? "#67e8f9" : "#fde047";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(rx - 10 - u * 34, hy + 36, 4 + u * 5, 11 + u * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Glowing cyan air-cushion hover rings beneath hull
  ctx.save();
  const cushionPulse = 0.65 + 0.35 * Math.sin(timeSec * 10);
  ctx.fillStyle = `rgba(34, 211, 238, ${0.32 * cushionPulse})`;
  ctx.beginPath();
  ctx.ellipse(rx + w * 0.52, y + h - 4, w * 0.44, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#67e8f9";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(rx + w * 0.52, hy + h - 7, w * 0.38, 4.2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Soft golden wind-beam headlight ahead
  const beamGrad = ctx.createLinearGradient(rx + w - 8, 0, rx + w + 84, 0);
  beamGrad.addColorStop(0, "rgba(103, 232, 249, 0.36)");
  beamGrad.addColorStop(1, "rgba(103, 232, 249, 0)");
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(rx + w - 8, hy + 34);
  ctx.lineTo(rx + w + 84, hy + 20);
  ctx.lineTo(rx + w + 84, hy + 52);
  ctx.lineTo(rx + w - 8, hy + 42);
  ctx.closePath();
  ctx.fill();

  // Rear Twin Wind-Fan Duct & Spinning Rotor Blades
  ctx.fillStyle = "#0f766e";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(rx + 2, hy + 14, 22, 32, 8);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(rx + 13, hy + 30);
  ctx.rotate(spinPhase);
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  for (let b = 0; b < 3; b++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.beginPath();
    ctx.ellipse(0, -6.5, 3.2, 7.5, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Swept Golden Tailfin + Fluttering Wind Pennant!
  ctx.fillStyle = "#f59e0b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(rx + 10, hy + 18);
  ctx.lineTo(rx + 2, hy + 3);
  ctx.lineTo(rx + 22, hy + 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const pennantWave = Math.sin(timeSec * 16) * 3.5;
  ctx.fillStyle = "#fb7185";
  ctx.beginPath();
  ctx.moveTo(rx + 3, hy + 5);
  ctx.quadraticCurveTo(rx - 10, hy + 3 + pennantWave, rx - 18, hy + 8 - pennantWave);
  ctx.lineTo(rx + 3, hy + 10);
  ctx.closePath();
  ctx.fill();

  // Pilot seated inside panoramic cockpit (drawn before glass dome!)
  if (pilotInside) {
    const px = rx + 54;
    const py = hy + 32;
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.roundRect(px - 8, py - 9, 16, 15, 5);
    ctx.fill();
    ctx.stroke();

    // Helmet
    ctx.beginPath();
    ctx.arc(px + 1, py - 16, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pilotInside.visorColor;
    ctx.beginPath();
    ctx.roundRect(px + 1, py - 20, 9.5, 6.5, 3);
    ctx.fill();
    ctx.stroke();

    // Cheerful waving hand!
    const waveAng = Math.sin(timeSec * 14) * 0.45 - 0.8;
    ctx.save();
    ctx.translate(px - 5, py - 7);
    ctx.rotate(waveAng);
    ctx.fillStyle = pilotInside.suitPrimary;
    ctx.beginPath();
    ctx.roundRect(-2.5, -11, 5, 11, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Translucent Bubble Wind Canopy
  ctx.fillStyle = "rgba(186, 230, 253, 0.48)";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(rx + 32, hy + 31);
  ctx.quadraticCurveTo(rx + 56, hy + 2, rx + 82, hy + 31);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Canopy gloss arc
  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(rx + 56, hy + 28, 17, Math.PI * 1.15, Math.PI * 1.68);
  ctx.stroke();

  // Padded Dark Hover Skirt at Base
  ctx.fillStyle = "#1e293b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(rx + 12, hy + 43, w - 18, 11, 6);
  ctx.fill();
  ctx.stroke();

  // Main Aerodynamic Skimmer Hull
  const hullGrad = ctx.createLinearGradient(rx, hy + 26, rx, hy + 46);
  hullGrad.addColorStop(0, "#2dd4bf");
  hullGrad.addColorStop(0.55, "#0891b2");
  hullGrad.addColorStop(1, "#0e7490");
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(rx + 14, hy + 29);
  ctx.lineTo(rx + 84, hy + 29);
  ctx.quadraticCurveTo(rx + w + 2, hy + 35, rx + w - 4, hy + 44);
  ctx.lineTo(rx + 12, hy + 44);
  ctx.quadraticCurveTo(rx + 6, hy + 36, rx + 14, hy + 29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Racing Gold Wind-Stripe along Hull
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.moveTo(rx + 22, hy + 35);
  ctx.lineTo(rx + w - 12, hy + 35);
  ctx.lineTo(rx + w - 18, hy + 39);
  ctx.lineTo(rx + 19, hy + 39);
  ctx.closePath();
  ctx.fill();

  // Floating Goal / Arrival Banner Pill above Wind Skimmer
  const label =
    bannerText !== undefined
      ? bannerText
      : !pilotInside
        ? "🛸 WIND SKIMMER!"
        : null;
  if (label) {
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    const tw = ctx.measureText(label).width + 20;
    const bx = rx + w / 2 - tw / 2;
    const by = hy - 22;
    ctx.fillStyle = "rgba(8, 47, 73, 0.92)";
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 21, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.fillText(label, rx + w / 2, by + 14.5);
  }

  ctx.restore();
}

/**
 * Aquamarine cyclone gem orbited by animated white-cyan wind ribbons!
 */
export function drawGaleCrystal(ctx, { x, y, w = 26, h = 26, timeSec = 0 }) {
  ctx.save();
  const bob = Math.sin(timeSec * 5.4 + x * 0.03) * 3.5;
  const cx = x + w / 2;
  const cy = y + h / 2 + bob;

  // Soft sky-cyan aura
  ctx.fillStyle = "rgba(103, 232, 249, 0.28)";
  ctx.beginPath();
  ctx.arc(cx, cy, 15, 0, Math.PI * 2);
  ctx.fill();

  // Two orbiting wind swirl arcs
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(timeSec * 4.2);
  ctx.strokeStyle = "#a5f3fc";
  ctx.lineWidth = 2.2;
  ctx.lineCap = "round";
  for (let i = 0; i < 2; i++) {
    ctx.rotate(Math.PI);
    ctx.beginPath();
    ctx.arc(0, 0, 12.5, 0.2, 1.9);
    ctx.stroke();
  }
  ctx.restore();

  // Faceted Emerald-Cyan Gale Gem Core
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(timeSec * 3.2) * 0.18);
  const gemGrad = ctx.createLinearGradient(-8, -11, 8, 11);
  gemGrad.addColorStop(0, "#ecfeff");
  gemGrad.addColorStop(0.45, "#22d3ee");
  gemGrad.addColorStop(1, "#0d9488");
  ctx.fillStyle = gemGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(0, -11);
  ctx.lineTo(9.5, -2);
  ctx.lineTo(5.5, 10.5);
  ctx.lineTo(-5.5, 10.5);
  ctx.lineTo(-9.5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner shine facet
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(-2, -7);
  ctx.lineTo(3, -2);
  ctx.lineTo(-1, 2);
  ctx.lineTo(-5, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/**
 * Supports `dir: "up"` (vertical sky updraft vent) and `dir: "right" | "left"` (horizontal slipstream booster).
 */
export function drawWindTunnel(ctx, { x, y, w, h, dir = "up", timeSec = 0 }) {
  ctx.save();

  if (dir === "up") {
    // 1. Translucent rising cyan-mint wind column
    const colGrad = ctx.createLinearGradient(0, y + h, 0, y);
    colGrad.addColorStop(0, "rgba(45, 212, 191, 0.34)");
    colGrad.addColorStop(0.65, "rgba(103, 232, 249, 0.20)");
    colGrad.addColorStop(1, "rgba(186, 230, 253, 0.03)");
    ctx.fillStyle = colGrad;
    ctx.fillRect(x + 4, y, w - 8, h);

    // 2. Animated rising wind ribbons & upward chevrons
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h - 12);
    ctx.clip();

    const step = 48;
    const offset = (timeSec * 125) % step;
    ctx.strokeStyle = "rgba(224, 242, 254, 0.8)";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    for (let cy = y + h - 12 - offset; cy > y - 24; cy -= step) {
      const sway = Math.sin(cy * 0.04 + timeSec * 5) * 6;
      const midX = x + w / 2 + sway;
      ctx.beginPath();
      ctx.moveTo(midX - 11, cy + 7);
      ctx.lineTo(midX, cy - 4);
      ctx.lineTo(midX + 11, cy + 7);
      ctx.stroke();
    }

    // Side spiral streamlines
    ctx.strokeStyle = "rgba(103, 232, 249, 0.55)";
    ctx.lineWidth = 1.8;
    [-0.26, 0.26].forEach((side, idx) => {
      ctx.beginPath();
      for (let sy = y + h - 14; sy >= y; sy -= 14) {
        const sx = x + w * (0.5 + side) + Math.sin(sy * 0.05 + timeSec * 8 + idx * 2) * 5;
        if (sy === y + h - 14) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    });
    ctx.restore();

    // 3. Cartoon Turbine Air-Vent Base Nozzle
    const baseY = y + h - 16;
    ctx.fillStyle = "#0f766e";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x, baseY, w, 16, [6, 6, 3, 3]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    for (let gx = x + 10; gx < x + w - 10; gx += 14) {
      ctx.fillRect(gx, baseY + 4, 6, 8);
    }

    ctx.fillStyle = "#ecfeff";
    ctx.font = "800 10px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("💨 UPDRAFT", x + w / 2, baseY - 5);
  } else {
    const sign = dir === "left" ? -1 : 1;
    const grad = ctx.createLinearGradient(
      sign > 0 ? x : x + w,
      0,
      sign > 0 ? x + w : x,
      0
    );
    grad.addColorStop(0, "rgba(34, 211, 238, 0.36)");
    grad.addColorStop(0.7, "rgba(45, 212, 191, 0.20)");
    grad.addColorStop(1, "rgba(186, 230, 253, 0.04)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y + 4, w, h - 8, 18);
    ctx.fill();

    // Animated horizontal slipstream chevrons
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    const step = 52;
    const travel = (timeSec * 165) % step;
    ctx.strokeStyle = "#fef08a";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let k = -step; k < w + step; k += step) {
      const cx = sign > 0 ? x + k + travel : x + w - k - travel;
      const cy = y + h / 2;
      ctx.beginPath();
      ctx.moveTo(cx - sign * 8, cy - 11);
      ctx.lineTo(cx + sign * 5, cy);
      ctx.lineTo(cx - sign * 8, cy + 11);
      ctx.stroke();
    }
    ctx.restore();

    // Brass-and-Teal Aero Booster Ring at Entrance
    const ringX = sign > 0 ? x + 8 : x + w - 8;
    ctx.fillStyle = "#f59e0b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(ringX, y + h / 2, 9, h * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#67e8f9";
    ctx.beginPath();
    ctx.ellipse(ringX, y + h / 2, 4.5, h * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(sign > 0 ? "💨 GALE BOOST >>" : "<< GALE BOOST 💨", x + w / 2, y - 4);
  }

  ctx.restore();
}

/**
 */
export function drawCloudPlatform(ctx, { x, y, w = 140, h = 28, dx = 0, timeSec = 0 }) {
  ctx.save();
  const bob = Math.sin(timeSec * 3.8 + x * 0.02) * 1.8;
  const cy = y + bob;

  // Trailing wind mist puffs
  const trailDir = dx >= 0 ? -1 : 1;
  ctx.fillStyle = "rgba(224, 242, 254, 0.55)";
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(
      trailDir < 0 ? x - i * 10 : x + w + i * 10,
      cy + h * 0.55 + Math.sin(timeSec * 6 + i) * 2,
      5.5 - i * 1.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Soft sky-blue cloud belly shadow + fluffy white-cyan top puffs
  const cloudGrad = ctx.createLinearGradient(0, cy - 8, 0, cy + h + 4);
  cloudGrad.addColorStop(0, "#ffffff");
  cloudGrad.addColorStop(0.62, "#e0f2fe");
  cloudGrad.addColorStop(1, "#7dd3fc");
  ctx.fillStyle = cloudGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;

  ctx.beginPath();
  ctx.roundRect(x + 4, cy + 4, w - 8, h - 4, 12);
  ctx.fill();
  ctx.stroke();

  const puffCount = Math.max(3, Math.round(w / 34));
  for (let i = 0; i < puffCount; i++) {
    const px = x + 18 + (i * (w - 36)) / Math.max(1, puffCount - 1);
    const pr = i === Math.floor(puffCount / 2) ? 16 : 13;
    ctx.fillStyle = cloudGrad;
    ctx.beginPath();
    ctx.arc(px, cy + 8, pr, Math.PI * 0.95, Math.PI * 2.05);
    ctx.fill();
    ctx.stroke();
  }

  // Fill seam inside cloud body so puffs blend into one smooth cartoon cloud!
  ctx.fillStyle = cloudGrad;
  ctx.beginPath();
  ctx.roundRect(x + 7, cy + 5, w - 14, h - 8, 9);
  ctx.fill();

  // Cute cheerful cloud eyes & rosy breeze cheeks in center!
  const midX = x + w / 2;
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(midX - 8, cy + 13, 2.2, 0, Math.PI * 2);
  ctx.arc(midX + 8, cy + 13, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(midX, cy + 14.5, 4, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.fillStyle = "rgba(244, 114, 182, 0.55)";
  ctx.beginPath();
  ctx.ellipse(midX - 13, cy + 15.5, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(midX + 13, cy + 15.5, 3.5, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 */
export function drawStormCloudPit(
  ctx,
  { x, y, w, h, isRumbling = false, isErupting = false, eruptHeight = 0, timeSec = 0 }
) {
  ctx.save();

  if (isErupting && eruptHeight > 6) {
    const topY = y - eruptHeight;
    const boltCols =
      w > 220
        ? [x + w * 0.25, x + w * 0.5, x + w * 0.75]
        : w > 145
          ? [x + w * 0.34, x + w * 0.66]
          : [x + w * 0.5];

    // Electric sky-glow column behind bolts
    const colGrad = ctx.createLinearGradient(0, topY, 0, y + 14);
    colGrad.addColorStop(0, "rgba(254, 240, 138, 0.28)");
    colGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.34)");
    colGrad.addColorStop(1, "rgba(168, 85, 247, 0.42)");
    ctx.fillStyle = colGrad;
    ctx.beginPath();
    ctx.roundRect(x + 8, topY, Math.max(18, w - 16), eruptHeight + 14, [14, 14, 0, 0]);
    ctx.fill();

    boltCols.forEach((bx, bIdx) => {
      const segs = 6;
      const pts = [];
      for (let s = 0; s <= segs; s++) {
        const u = s / segs;
        const py = y + 10 - u * (eruptHeight + 10);
        const zig =
          s === 0 || s === segs
            ? 0
            : (s % 2 === 0 ? -1 : 1) * (10 + Math.sin(timeSec * 42 + bIdx * 2 + s) * 4);
        pts.push([bx + zig, py]);
      }

      // Bold cartoon dark outline -> bright golden bolt -> white hot core
      [
        [INK, 11],
        ["#38bdf8", 7.5],
        ["#fde047", 4.6],
        ["#ffffff", 2.0],
      ].forEach(([col, lw]) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();
        pts.forEach(([px, py], idx) => {
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      });

      // Crackling side-fork branches shooting upward!
      const midPt = pts[3];
      const forkDir = bIdx % 2 === 0 ? 1 : -1;
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(midPt[0], midPt[1]);
      ctx.lineTo(midPt[0] + forkDir * 15, midPt[1] - 16);
      ctx.lineTo(midPt[0] + forkDir * 22, midPt[1] - 28);
      ctx.stroke();
    });

    // Cartoon ⚡ ZAP! callout at apex!
    ctx.font = "900 14px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.lineWidth = 3;
    ctx.strokeStyle = INK;
    ctx.fillStyle = "#fef08a";
    ctx.strokeText("⚡ ZAP!", x + w / 2, topY - 8);
    ctx.fillText("⚡ ZAP!", x + w / 2, topY - 8);
  } else if (isRumbling) {
    // Pre-strike crackling thunderhead alert!
    const jitter = Math.sin(timeSec * 46) * 3;
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("⚡ LIGHTNING!", x + w / 2 + jitter, y - 10);
    ctx.fillText("⚡ LIGHTNING!", x + w / 2 + jitter, y - 10);
  }

  // 2. Deep electric storm glow beneath clouds
  const glowGrad = ctx.createLinearGradient(0, y - 14, 0, y + h);
  glowGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
  glowGrad.addColorStop(0.5, isErupting || isRumbling ? "rgba(88, 28, 135, 0.92)" : "rgba(30, 27, 75, 0.85)");
  glowGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = glowGrad;
  ctx.fillRect(x, y - 12, w, h + 12);

  // Rolling dark-indigo thunderhead cloud puffs
  const flash = isErupting || (isRumbling && Math.sin(timeSec * 32) > 0) || Math.sin(timeSec * 11 + x * 0.05) > 0.72;
  ctx.fillStyle = isErupting ? "#fde047" : flash ? "#475569" : "#1e293b";
  ctx.strokeStyle = isErupting || isRumbling ? "#fef08a" : "#38bdf8";
  ctx.lineWidth = 2;
  for (let cx = x + 14; cx < x + w - 6; cx += 26) {
    const wave = Math.sin(timeSec * (isRumbling ? 18 : 5.5) + cx * 0.08) * (isRumbling ? 4.5 : 3);
    ctx.beginPath();
    ctx.arc(cx, y + 12 + wave, 15, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = isErupting ? "#312e81" : flash ? "#334155" : "#1e293b";
  ctx.fillRect(x, y + 12, w, h - 12);

  // Cartoon yellow-cyan lightning arcs dancing across cloud tops!
  ctx.strokeStyle = isErupting || isRumbling || flash ? "#fef08a" : "#38bdf8";
  ctx.lineWidth = 2.4;
  for (let lx = x + 22; lx < x + w - 18; lx += 48) {
    const jig = Math.sin(timeSec * 26 + lx) * 4.5;
    ctx.beginPath();
    ctx.moveTo(lx, y + 1);
    ctx.lineTo(lx + 6 + jig, y + 10);
    ctx.lineTo(lx - 2, y + 14);
    ctx.lineTo(lx + 7, y + 23);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 */
export function drawMiniTornado(ctx, { x, y, w = 52, h = 76, timeSec = 0 }) {
  ctx.save();
  const cx = x + w / 2;
  const bottomY = y + h;

  // Stacked whirling funnel rings from narrow tail at bottom to wide mouth at top!
  const rings = 7;
  for (let i = 0; i < rings; i++) {
    const u = i / (rings - 1); // 0 = bottom tail, 1 = wide top
    const ry = bottomY - 6 - u * (h - 14);
    const rw = 7 + u * (w * 0.46);
    const sway = Math.sin(timeSec * 14 + i * 0.9) * (4.5 * (1 - u * 0.45));

    ctx.fillStyle = i % 2 === 0 ? "rgba(186, 230, 253, 0.86)" : "rgba(103, 232, 249, 0.78)";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.ellipse(cx + sway, ry, rw, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Expressive fierce cyclone eyes near top of funnel!
  const headSway = Math.sin(timeSec * 14 + 5) * 2.5;
  const eyeY = y + 20;
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  [-7, 7].forEach((ox, idx) => {
    ctx.beginPath();
    ctx.ellipse(cx + headSway + ox, eyeY, 4.5, 5.2, idx === 0 ? 0.2 : -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + headSway + ox, eyeY + 0.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fef08a";
  });

  // Orbiting wind debris specks
  ctx.fillStyle = "#facc15";
  for (let s = 0; s < 3; s++) {
    const ang = timeSec * 10 + s * 2.1;
    const sx = cx + Math.cos(ang) * (w * 0.48);
    const sy = y + 18 + s * 18 + Math.sin(ang * 2) * 3;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 */
export function drawGustPuffAlien(ctx, { x, y, w = 48, h = 46, facing = -1, timeSec = 0, hurtFlash = false }) {
  ctx.save();
  const bob = Math.sin(timeSec * 7 + x * 0.04) * 3;
  const cx = x + w / 2;
  const cy = y + h / 2 + bob;

  // Little wind puff rings blown ahead of cheeks!
  const puffPhase = (timeSec * 3.2) % 1;
  ctx.strokeStyle = "rgba(165, 243, 252, 0.75)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(cx + facing * (18 + puffPhase * 12), cy + 4, 3 + puffPhase * 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Fluffy storm-cloud puffball body
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  [
    [-12, 3, 11],
    [12, 3, 11],
    [-8, -8, 11],
    [8, -8, 11],
    [0, -11, 12],
    [0, 5, 13],
  ].forEach(([ox, oy, r]) => {
    ctx.beginPath();
    ctx.arc(cx + ox, cy + oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });
  ctx.beginPath();
  ctx.arc(cx, cy - 1, 14.5, 0, Math.PI * 2);
  ctx.fill();

  // Golden lightning-tuft horn on crown
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.moveTo(cx - 3, cy - 18);
  ctx.lineTo(cx + 4, cy - 28);
  ctx.lineTo(cx + 1, cy - 21);
  ctx.lineTo(cx + 7, cy - 23);
  ctx.lineTo(cx + 2, cy - 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mischievous eyes + puffed-out wind-blowing cheeks!
  ctx.fillStyle = "#ffffff";
  [-6, 6].forEach((ox) => {
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 2, cy - 4, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 3, cy - 4, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
  });

  // Puffed cheeks
  ctx.fillStyle = "#bae6fd";
  ctx.beginPath();
  ctx.arc(cx + facing * 8, cy + 5, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 */
export function drawAeroSpinnerAlien(ctx, { x, y, w = 52, h = 48, facing = -1, timeSec = 0, hurtFlash = false }) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2 + 4;

  // Spinning twin helicopter rotor blades on top!
  const bladeSpan = 10 + Math.abs(Math.sin(timeSec * 32)) * 15;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 12);
  ctx.lineTo(cx, cy - 21);
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.ellipse(cx - bladeSpan * 0.55, cy - 22, bladeSpan * 0.55, 3.6, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + bladeSpan * 0.55, cy - 22, bladeSpan * 0.55, 3.6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Emerald-teal round gyro pod body
  const bodyGrad = ctx.createLinearGradient(0, cy - 14, 0, cy + 16);
  bodyGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#34d399");
  bodyGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#0f766e");
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 18, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big cartoon pilot goggles!
  [-6.5, 6.5].forEach((ox) => {
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 2, cy - 2, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ecfeff";
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 2.5, cy - 2, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 3.2, cy - 2, 1.9, 0, Math.PI * 2);
    ctx.fill();
  });

  // Little dangling landing skids
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + 16);
  ctx.lineTo(cx + 11, cy + 16);
  ctx.stroke();

  ctx.restore();
}

/**
 */
export function drawThunderGliderAlien(ctx, { x, y, w = 62, h = 50, facing = -1, timeSec = 0, hurtFlash = false }) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;
  const flap = Math.sin(timeSec * 11 + x * 0.03) * 6;

  // Swept electric-indigo & cyan storm-kite wings
  const wingGrad = ctx.createLinearGradient(x, y, x + w, y + h);
  wingGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#38bdf8");
  wingGrad.addColorStop(0.55, hurtFlash ? "#e2e8f0" : "#6366f1");
  wingGrad.addColorStop(1, "#312e81");
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx, cy - 14);
  ctx.quadraticCurveTo(cx + 18, cy - 8, x + w - 2, cy - 2 + flap);
  ctx.lineTo(cx + 12, cy + 10);
  ctx.lineTo(cx, cy + 20);
  ctx.lineTo(cx - 12, cy + 10);
  ctx.lineTo(x + 2, cy - 2 + flap);
  ctx.quadraticCurveTo(cx - 18, cy - 8, cx, cy - 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crackling yellow lightning nodes on wingtips
  ctx.fillStyle = "#fde047";
  [x + 4, x + w - 4].forEach((wx) => {
    ctx.beginPath();
    ctx.arc(wx, cy - 2 + flap, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Glowing electric-yellow visor eyes & storm blaster core
  ctx.fillStyle = "#fef08a";
  [-6, 6].forEach((ox) => {
    ctx.beginPath();
    ctx.ellipse(cx + ox + facing * 1.5, cy - 2, 4.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = "#22d3ee";
  ctx.beginPath();
  ctx.arc(cx, cy + 9, 4.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

/**
 * - 8 whipping curly tentacles streaming behind its triangular storm-body
 * - Triple-nested glowing Triangle Core right in the center
 * - 7 expressive eyeballs (3 big corner eyes + 4 outer web-strut satellite eyes) all tracking the Pilot!
 */
export function drawTornadexBoss(
  ctx,
  {
    x,
    y,
    w = 186,
    h = 172,
    facing = -1,
    aimAngle = null,
    galeDir = -1,
    aiCallout = null,
    timeSec = 0,
    hurtFlash = false,
    jumpState = "PATROL",
  }
) {
  ctx.save();
  const dir = facing >= 0 ? 1 : -1;
  const cx = x + w / 2;
  const crouchSquash = jumpState === "CROUCH" ? 10 : 0;
  const cy = y + h / 2 + 6 + crouchSquash * 0.4;

  const pt = (lx, ly) => [cx + dir * lx, cy + ly * (jumpState === "CROUCH" ? 0.9 : 1)];

  // 1. 8 Wavy Curling Storm Tentacles streaming from the rear base of the triangle!
  const tentacleColors = ["#22d3ee", "#a855f7", "#38bdf8", "#c084fc"];
  for (let t = 0; t < 8; t++) {
    const u = t / 7; // 0 = top-rear, 1 = bottom-rear
    const baseLx = -44;
    const baseLy = -48 + u * 96;
    const wave1 = Math.sin(timeSec * 9.5 + t * 0.9) * 10;
    const wave2 = Math.cos(timeSec * 8.2 + t * 1.1) * 13;
    const curlY = (t < 4 ? -1 : 1) * 9;
    const [bx, by] = pt(baseLx, baseLy);
    const [c1x, c1y] = pt(baseLx - 22, baseLy + wave1 * 0.55);
    const [c2x, c2y] = pt(baseLx - 38, baseLy + wave2);
    const [tx, ty] = pt(baseLx - 48, baseLy + wave1 + curlY);

    ctx.lineCap = "round";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
    ctx.stroke();

    ctx.strokeStyle = hurtFlash ? "#ffffff" : tentacleColors[t % tentacleColors.length];
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, tx, ty);
    ctx.stroke();
  }

  // 3 main triangle corner eyes + 4 outer satellite web eyes = 7 eyes!
  const topBack = pt(-42, -54);
  const botBack = pt(-42, 54);
  const frontNose = pt(58, 0);
  const satUpper1 = pt(-2, -74);
  const satUpper2 = pt(44, -50);
  const satLower1 = pt(-2, 72);
  const satLower2 = pt(44, 48);
  const coreRearTop = pt(-12, -22);
  const coreRearBot = pt(-12, 22);
  const coreFrontTip = pt(24, 0);

  // 2. Outer Web-Wing Membrane & Strut Constellation (connecting main triangle to the 4 outer satellite eyes!)
  ctx.fillStyle = hurtFlash ? "rgba(255,255,255,0.85)" : "rgba(56, 189, 248, 0.24)";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  // Upper web wing
  ctx.beginPath();
  ctx.moveTo(topBack[0], topBack[1]);
  ctx.lineTo(satUpper1[0], satUpper1[1]);
  ctx.lineTo(satUpper2[0], satUpper2[1]);
  ctx.lineTo(frontNose[0], frontNose[1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower web wing
  ctx.beginPath();
  ctx.moveTo(botBack[0], botBack[1]);
  ctx.lineTo(satLower1[0], satLower1[1]);
  ctx.lineTo(satLower2[0], satLower2[1]);
  ctx.lineTo(frontNose[0], frontNose[1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const midUpperHull = pt(4, -30);
  const midUpperHull2 = pt(30, -16);
  const midLowerHull = pt(4, 30);
  const midLowerHull2 = pt(30, 16);
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2.4;
  [
    [midUpperHull, satUpper1],
    [midUpperHull2, satUpper2],
    [midLowerHull, satLower1],
    [midLowerHull2, satLower2],
  ].forEach(([a, b]) => {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  });

  // 3. Main Giant Triangular Storm Hull!
  const hullGrad = ctx.createLinearGradient(x + 24, y + 18, x + w - 24, y + h - 18);
  hullGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#6366f1");
  hullGrad.addColorStop(0.55, hurtFlash ? "#e2e8f0" : "#1e3a8a");
  hullGrad.addColorStop(1, hurtFlash ? "#cbd5e1" : "#0ea5e9");
  ctx.fillStyle = hullGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(topBack[0], topBack[1]);
  ctx.quadraticCurveTo(pt(14, -36)[0], pt(14, -36)[1], frontNose[0], frontNose[1]);
  ctx.quadraticCurveTo(pt(14, 36)[0], pt(14, 36)[1], botBack[0], botBack[1]);
  ctx.quadraticCurveTo(pt(-50, 0)[0], pt(-50, 0)[1], topBack[0], topBack[1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Internal geometric power lines radiating from the central Triangle Core to the 3 main corner eyes!
  [
    [coreRearTop, topBack],
    [coreRearBot, botBack],
    [coreFrontTip, frontNose],
  ].forEach(([a, b]) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
    ctx.stroke();
  });

  // 4. Triple-Nested Glowing Storm Triangle Core right in the center!
  [
    [1.0, "#fde047", INK, 2.8],
    [0.66, "#22d3ee", INK, 2.2],
    [0.36, "#ffffff", "#0284c7", 1.6],
  ].forEach(([scale, fillCol, strokeCol, lw]) => {
    const p1 = pt(-12 * scale + 2 * (1 - scale), -23 * scale);
    const p2 = pt(25 * scale + 2 * (1 - scale), 0);
    const p3 = pt(-12 * scale + 2 * (1 - scale), 23 * scale);
    ctx.fillStyle = hurtFlash ? "#ffffff" : fillCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(p1[0], p1[1]);
    ctx.lineTo(p2[0], p2[1]);
    ctx.lineTo(p3[0], p3[1]);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // 5. All 7 Expressive Cartoon Eyeball Nodes (tracking the Pilot in real time!)
  const lookDx = aimAngle !== null ? Math.cos(aimAngle) : dir;
  const lookDy = aimAngle !== null ? Math.sin(aimAngle) : 0;
  const eyes = [
    { pos: topBack, r: 19, iris: "#7c3aed" },
    { pos: botBack, r: 16, iris: "#0284c7" },
    { pos: frontNose, r: 15.5, iris: "#e11d48" },
    { pos: satUpper1, r: 10.5, iris: "#0d9488" },
    { pos: satUpper2, r: 10, iris: "#7c3aed" },
    { pos: satLower1, r: 10.5, iris: "#0284c7" },
    { pos: satLower2, r: 10, iris: "#d97706" },
  ];

  eyes.forEach(({ pos: [ex, ey], r, iris }) => {
    ctx.fillStyle = hurtFlash ? "#fef08a" : "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = r > 14 ? 2.8 : 2.2;
    ctx.beginPath();
    ctx.arc(ex, ey, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const offX = lookDx * (r * 0.28);
    const offY = lookDy * (r * 0.28);
    ctx.fillStyle = iris;
    ctx.beginPath();
    ctx.arc(ex + offX, ey + offY, r * 0.52, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + offX * 1.15, ey + offY * 1.15, r * 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + offX - r * 0.14, ey + offY - r * 0.16, Math.max(1.6, r * 0.14), 0, Math.PI * 2);
    ctx.fill();
  });

  // 6. Dynamic Boss Action Callout Pill (`🌪️ GALE WEST!`, `🦘 LASER DODGE!`, `🎯 LOCK-ON!`)
  const badge = aiCallout || (galeDir < 0 ? "🌬️ << GALE WEST" : "🌬️ GALE EAST >>");
  ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
  const tw = ctx.measureText(badge).width + 20;
  ctx.fillStyle = "rgba(8, 47, 73, 0.94)";
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2, y - 22, tw, 21, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.textAlign = "center";
  ctx.fillText(badge, cx, y - 7.5);

  ctx.restore();
}

/**
 */
export function drawSlipperyIceSheen(ctx, { x, y, w, h, timeSec = 0 }) {
  if (w < 24) return;
  ctx.save();

  // 1. Translucent glassy cyan-white ice glaze cap along top surface
  const iceCapH = Math.min(8, Math.max(5, h * 0.32));
  const capGrad = ctx.createLinearGradient(0, y - 1, 0, y + iceCapH);
  capGrad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
  capGrad.addColorStop(0.55, "rgba(186, 230, 253, 0.85)");
  capGrad.addColorStop(1, "rgba(56, 189, 248, 0.55)");
  ctx.fillStyle = capGrad;
  ctx.beginPath();
  ctx.roundRect(x, y - 1, w, iceCapH, [4, 4, 2, 2]);
  ctx.fill();

  // Crisp top frost highlight line
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 0.5);
  ctx.lineTo(x + w - 3, y + 0.5);
  ctx.stroke();

  // 2. Shimmering diagonal cartoon specular shine streaks across the ice!
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 2, y - 1, w - 4, Math.min(h, 16));
  ctx.clip();
  const drift = (timeSec * 22) % 64;
  ctx.fillStyle = "rgba(255, 255, 255, 0.52)";
  for (let sx = x - 48 + drift; sx < x + w + 24; sx += 64) {
    ctx.beginPath();
    ctx.moveTo(sx, y - 1);
    ctx.lineTo(sx + 14, y - 1);
    ctx.lineTo(sx + 5, y + 12);
    ctx.lineTo(sx - 9, y + 12);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // 3. Cute cartoon mini-icicles hanging from the frosty rim!
  if (h >= 18) {
    const step = 38;
    for (let ix = x + 16; ix < x + w - 14; ix += step) {
      const idx = Math.round((ix - x) / step);
      const icicleLen = idx % 2 === 0 ? 9 : 6;
      ctx.fillStyle = "#e0f2fe";
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ix - 4, y + iceCapH - 1);
      ctx.lineTo(ix, y + iceCapH + icicleLen);
      ctx.lineTo(ix + 4, y + iceCapH - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 */
export function drawPilotIceSlideTrail(ctx, { x, y, w, h, vx = 0, isCoasting = false, timeSec = 0 }) {
  if (Math.abs(vx) < 26) return;
  const dir = vx >= 0 ? 1 : -1;
  const intensity = Math.min(1, Math.abs(vx) / 260);
  const footX = dir > 0 ? x + 4 : x + w - 4;
  const footY = y + h - 2;

  ctx.save();
  ctx.globalAlpha = (isCoasting ? 0.9 : 0.58) * intensity;

  // Twin icy speed ribbons skimming along the floor behind the boots
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = isCoasting ? 2.6 : 1.8;
  ctx.lineCap = "round";
  const len1 = (isCoasting ? 26 : 15) * intensity + Math.sin(timeSec * 28) * 3;
  const len2 = (isCoasting ? 18 : 10) * intensity + Math.cos(timeSec * 24) * 2;

  ctx.beginPath();
  ctx.moveTo(footX, footY);
  ctx.lineTo(footX - dir * len1, footY);
  ctx.moveTo(footX - dir * 3, footY - 4);
  ctx.lineTo(footX - dir * (3 + len2), footY - 5);
  ctx.stroke();

  // Tiny sparkling cartoon snow-crystal puff when coasting!
  if (isCoasting) {
    const px = footX - dir * (10 + ((timeSec * 65) % 14));
    const py = footY - 3 - Math.abs(Math.sin(timeSec * 22)) * 5;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Cartoon ice-skating accordion-bellows storm creature with twin crystal ice horns,
 * frost-goggle eyes, flared golden wind-trumpet snout & curled figure-skate blades!
 */
export function drawFrostBellowsAlien(
  ctx,
  { x, y, w = 54, h = 50, facing = -1, timeSec = 0, hurtFlash = false }
) {
  const cx = x + w / 2;
  const pump = Math.sin(timeSec * 8.5);
  const squeezeY = pump * 2.5;
  const widenX = -pump * 2.2;

  ctx.save();

  // 1. Curled Silver Cartoon Ice-Skate Blades skimming the frosty floor!
  const bladeY = y + h - 3;
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 2.6;
  ctx.lineCap = "round";
  [-11, 11].forEach((bxOff) => {
    const bx = cx + bxOff;
    ctx.beginPath();
    ctx.moveTo(bx - 8, bladeY);
    ctx.lineTo(bx + 8, bladeY);
    ctx.arc(bx + facing * 8, bladeY - 3, 3, Math.PI * 0.5, facing > 0 ? -0.4 : Math.PI + 0.4, facing > 0);
    ctx.stroke();

    // Skate boot stanchions
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, bladeY - 6);
    ctx.lineTo(bx, bladeY);
    ctx.stroke();
    ctx.strokeStyle = "#e2e8f0";
    ctx.lineWidth = 2.6;
  });

  // 2. Twin Crystalline Cyan Ice-Crown Horns on top!
  [-10, 10].forEach((hxOff, idx) => {
    const tilt = idx === 0 ? -5 : 5;
    ctx.fillStyle = hurtFlash ? "#ffffff" : "#67e8f9";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(cx + hxOff - 5, y + 13 + squeezeY);
    ctx.lineTo(cx + hxOff + tilt, y + 1 + squeezeY);
    ctx.lineTo(cx + hxOff + 5, y + 13 + squeezeY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // 3. Ribbed Accordion Bellows Body (3 stacked cartoon pleats that pump in & out!)
  const topY = y + 11 + squeezeY;
  const bodyH = h - 18 - squeezeY;
  const ribColors = hurtFlash
    ? ["#ffffff", "#f1f5f9", "#ffffff"]
    : ["#a855f7", "#c084fc", "#9333ea"];
  for (let r = 0; r < 3; r++) {
    const ry = topY + (r * bodyH) / 3;
    const rh = bodyH / 3 + 2;
    const rw = w - 12 + widenX * 2 + (r === 1 ? 4 : 0);
    ctx.fillStyle = ribColors[r];
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(cx - rw / 2, ry, rw, rh, 7);
    ctx.fill();
    ctx.stroke();
  }

  // Frost-mint top & bottom bellows end-plates
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#22d3ee";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.roundRect(cx - (w - 14) / 2, topY - 2, w - 14, 7, 4);
  ctx.roundRect(cx - (w - 14) / 2, topY + bodyH - 4, w - 14, 7, 4);
  ctx.fill();
  ctx.stroke();

  // 4. Expressive Frost-Goggle Cartoon Eyes
  const eyeY = topY + 11;
  [-8, 8].forEach((exOff) => {
    const ex = cx + exOff + facing * 2;
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.arc(ex, eyeY, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(ex + facing * 1.8, eyeY, 2.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + facing * 0.8 - 1, eyeY - 1.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Flared Golden Wind-Trumpet Snout puffing frost vapor!
  const snoutBaseX = cx + facing * 13;
  const snoutTipX = cx + facing * (25 + Math.max(0, pump) * 2.5);
  const snoutY = topY + 21;
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#facc15";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(snoutBaseX, snoutY - 4);
  ctx.lineTo(snoutTipX, snoutY - 8.5);
  ctx.lineTo(snoutTipX, snoutY + 8.5);
  ctx.lineTo(snoutBaseX, snoutY + 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark nozzle opening + tiny frost breath ring
  ctx.fillStyle = "#082f49";
  ctx.beginPath();
  ctx.ellipse(snoutTipX, snoutY, 2.4, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (pump > 0.25) {
    ctx.strokeStyle = "rgba(186, 230, 253, 0.85)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(snoutTipX + facing * 6, snoutY, 2.5, 5.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * 44. Swirling Frost-Gust Ring Projectile (`kind: "frost_ring"`)
 */
export function drawFrostRingProjectile(ctx, { x, y, vx = 0, timeSec = 0 }) {
  const dir = vx >= 0 ? 1 : -1;
  const pulse = 1 + Math.sin(timeSec * 22) * 0.12;
  ctx.save();
  ctx.translate(x, y);

  ctx.shadowColor = "#38bdf8";
  ctx.shadowBlur = 10;

  // Outer icy vortex ring
  ctx.strokeStyle = "#e0f2fe";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.5 * pulse, 10.5 * pulse, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Inner cyan ring + trailing wind tail
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(-dir * 5, 0, 4, 6.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Spiky 3-Eyed Quill Dome: Semicircular storm-dome body bristling with 13 radiating spines,
 * 3 expressive eyes arranged in an arc, and 4 bouncy rounded dangling legs!
 */
export function drawQuillDomeAlien(
  ctx,
  { x, y, w = 54, h = 48, facing = -1, timeSec = 0, hurtFlash = false }
) {
  ctx.save();
  const cx = x + w / 2;
  const domeBaseY = y + h - 13;
  const domeRx = 20;
  const domeRy = 16;

  // 1. 4 Rounded Dangling Legs waddling underneath!
  const legOffsets = [-12, -4, 4, 12];
  legOffsets.forEach((lx, idx) => {
    const step = Math.sin(timeSec * 12 + idx * 1.4) * 3;
    ctx.fillStyle = hurtFlash ? "#ffffff" : idx % 2 === 0 ? "#a78bfa" : "#38bdf8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(cx + lx - 3.3, domeBaseY - 2, 6.6, 13 + step * 0.5, [2, 2, 4, 4]);
    ctx.fill();
    ctx.stroke();
  });

  // 2. 13 Sharp Radiating Crown Quills/Spikes fanning around the dome!
  const quillCount = 13;
  for (let i = 0; i < quillCount; i++) {
    const u = i / (quillCount - 1);
    const ang = Math.PI + 0.08 + u * (Math.PI - 0.16); // Left-to-right upper arc
    const flex = Math.sin(timeSec * 10 + i * 0.7) * 0.05;
    const baseR = domeRx - 2;
    const tipR = domeRx + (i % 2 === 0 ? 12.5 : 9.5);
    const bx1 = cx + Math.cos(ang - 0.09) * baseR;
    const by1 = domeBaseY + Math.sin(ang - 0.09) * domeRy;
    const bx2 = cx + Math.cos(ang + 0.09) * baseR;
    const by2 = domeBaseY + Math.sin(ang + 0.09) * domeRy;
    const tx = cx + Math.cos(ang + flex) * tipR;
    const ty = domeBaseY + Math.sin(ang + flex) * (domeRy + 11);

    ctx.fillStyle = hurtFlash ? "#ffffff" : i % 2 === 0 ? "#fde047" : "#67e8f9";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(bx1, by1);
    ctx.lineTo(tx, ty);
    ctx.lineTo(bx2, by2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. Semicircular Storm-Dome Body
  const domeGrad = ctx.createLinearGradient(cx, domeBaseY - domeRy, cx, domeBaseY + 2);
  domeGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#8b5cf6");
  domeGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#4c1d95");
  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(cx, domeBaseY, domeRx, domeRy, 0, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 4. 3 Expressive Cartoon Eyes inside the dome!
  [
    [-9, -6, 4.1],
    [0, -9.5, 4.6],
    [9, -6, 4.1],
  ].forEach(([ox, oy, r]) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + ox, domeBaseY + oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 1.4, domeBaseY + oy, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * X-Face Crescent Tripod: Upward-swept V-winged crescent pod with striped dark inner wings,
 * a round orb head split by an `X` cross with 4 mini-eyes, and 3 dangling ball-feet on long stalks!
 */
export function drawXWingTripodAlien(
  ctx,
  { x, y, w = 58, h = 58, facing = -1, timeSec = 0, hurtFlash = false }
) {
  ctx.save();
  const cx = x + w / 2;
  const flap = Math.sin(timeSec * 8.5 + x * 0.04) * 3.5;
  const bowlBottomY = y + 36;

  // 1. 3 Long Thin Stalks + 3 Round Ball-Feet dangling underneath!
  [-15, 0, 15].forEach((ox, idx) => {
    const sway = Math.sin(timeSec * 7 + idx * 1.3) * 3.2;
    const topX = cx + ox * 0.78;
    const topY = bowlBottomY - 3;
    const footX = cx + ox + sway;
    const footY = y + h - 6;

    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(topX, topY);
    ctx.lineTo(footX, footY - 5);
    ctx.stroke();

    ctx.fillStyle = hurtFlash ? "#ffffff" : idx === 1 ? "#fde047" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(footX, footY, 5.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 2. Round X-Crossed 4-Eyed Orb Head perched in the V-notch!
  const headY = y + 14;
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#fef08a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.arc(cx, headY, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Diagonal `X` cross dividing the face into 4 quadrants + 4 mini-eyes!
  ctx.beginPath();
  ctx.moveTo(cx - 6, headY - 6);
  ctx.lineTo(cx + 6, headY + 6);
  ctx.moveTo(cx + 6, headY - 6);
  ctx.lineTo(cx - 6, headY + 6);
  ctx.stroke();

  [
    [0, -5],
    [0, 5],
    [-5, 0],
    [5, 0],
  ].forEach(([ex, ey]) => {
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(cx + ex + facing * 0.6, headY + ey, 1.8, 0, Math.PI * 2);
    ctx.fill();
  });

  // 3. Wide Upward-Swept Crescent V-Wing Cradle Body + Dark Striped V-Rim!
  const wingTipL = [x + 3, y + 6 + flap];
  const wingTipR = [x + w - 3, y + 6 + flap];
  const notch = [cx, y + 23];

  const wingGrad = ctx.createLinearGradient(x, y + 8, x, bowlBottomY);
  wingGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#fb7185");
  wingGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#0284c7");
  ctx.fillStyle = wingGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(wingTipL[0], wingTipL[1]);
  ctx.lineTo(notch[0], notch[1]);
  ctx.lineTo(wingTipR[0], wingTipR[1]);
  ctx.bezierCurveTo(x + w - 2, bowlBottomY + 4, x + 2, bowlBottomY + 4, wingTipL[0], wingTipL[1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(notch[0], notch[1]);
  ctx.lineTo(cx, bowlBottomY);
  ctx.stroke();

  ctx.strokeStyle = "#1e1b4b";
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(wingTipL[0] + 3, wingTipL[1] + 4);
  ctx.lineTo(notch[0], notch[1] + 2);
  ctx.lineTo(wingTipR[0] - 3, wingTipR[1] + 4);
  ctx.stroke();

  ctx.restore();
}

/**
 * Toothy Flask Monster: Tall flat-topped rectangular neck/head with 2 eyes, chubby round belly
 * with a huge wide toothy grin, and stick arms & legs ending in crossed `X` claws & feet!
 */
export function drawFlaskChompAlien(
  ctx,
  { x, y, w = 50, h = 52, facing = -1, timeSec = 0, hurtFlash = false }
) {
  ctx.save();
  const cx = x + w / 2;
  const bellyY = y + 30;
  const walk = Math.sin(timeSec * 11 + x * 0.05) * 3;

  const drawCrossLimb = (x1, y1, x2, y2) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    // Little `X` star claw/foot at tip!
    ctx.moveTo(x2 - 3.5, y2 - 3.5);
    ctx.lineTo(x2 + 3.5, y2 + 3.5);
    ctx.moveTo(x2 + 3.5, y2 - 3.5);
    ctx.lineTo(x2 - 3.5, y2 + 3.5);
    ctx.stroke();
  };

  // 1. Stick Arms & Stick Legs with `X`-Claws & `X`-Feet!
  drawCrossLimb(cx - 14, bellyY - 4, cx - 22, bellyY - 10 + walk * 0.6);
  drawCrossLimb(cx + 14, bellyY - 4, cx + 22, bellyY - 10 - walk * 0.6);
  drawCrossLimb(cx - 8, bellyY + 11, cx - 11 + walk * 0.7, y + h - 4);
  drawCrossLimb(cx + 8, bellyY + 11, cx + 11 - walk * 0.7, y + h - 4);

  // 2. Unified Flat-Topped Tower Neck + Chubby Pear Belly Silhouette!
  const bodyGrad = ctx.createLinearGradient(cx, y + 3, cx, bellyY + 13);
  bodyGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#4ade80");
  bodyGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#0d9488");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(cx - 7, y + 4);
  ctx.lineTo(cx + 7, y + 4);
  ctx.lineTo(cx + 8, y + 17);
  ctx.bezierCurveTo(cx + 22, y + 19, cx + 22, bellyY + 14, cx, bellyY + 14);
  ctx.bezierCurveTo(cx - 22, bellyY + 14, cx - 22, y + 19, cx - 8, y + 17);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. 2 Goofy Cartoon Eyes up in the flat-topped head!
  [-3.3, 3.3].forEach((ox) => {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx + ox, y + 10.5, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 0.9, y + 10.5, 1.3, 0, Math.PI * 2);
    ctx.fill();
  });

  // 4. Giant Wide Toothy Belly Grin!
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.moveTo(cx - 12, bellyY - 2);
  ctx.quadraticCurveTo(cx, bellyY + 2, cx + 12, bellyY - 2);
  ctx.quadraticCurveTo(cx, bellyY + 12, cx - 12, bellyY - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sharp white zig-zag cartoon teeth inside belly mouth
  ctx.fillStyle = "#ffffff";
  for (let i = 0; i < 5; i++) {
    const tx = cx - 8.5 + i * 4.2;
    ctx.beginPath();
    ctx.moveTo(tx - 1.8, bellyY);
    ctx.lineTo(tx, bellyY + 5);
    ctx.lineTo(tx + 1.8, bellyY);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 3-Eyed Cross-Fin Triangle: Tilted sharp wedge alien with 3 eyes, cheeky little oval mouth,
 * and 4 spinning `+`/`x` cross-propellers sticking out along its edges!
 */
export function drawCrossDartAlien(
  ctx,
  { x, y, w = 50, h = 50, facing = -1, timeSec = 0, hurtFlash = false }
) {
  ctx.save();
  const dir = facing >= 0 ? 1 : -1;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const tilt = dir * 0.16 + Math.sin(timeSec * 7.5 + x * 0.04) * 0.08;

  ctx.translate(cx, cy);
  ctx.rotate(tilt);

  // 1. 4 Spinning `+`/`x` Cross-Propellers sticking out around the triangle edges!
  const crossAnchors = [
    [-11, -3, -18, -5],
    [6, -7, 14, -10],
    [11, 5, 19, 4],
    [0, 12, 0, 20],
  ];
  crossAnchors.forEach(([ax, ay, px, py], idx) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(dir * ax, ay);
    ctx.lineTo(dir * px, py);
    ctx.stroke();

    const spin = timeSec * 14 + idx * 0.9;
    const r = 4.2;
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.4;
    for (let k = 0; k < 2; k++) {
      const a = spin + k * (Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(dir * px - Math.cos(a) * r, py - Math.sin(a) * r);
      ctx.lineTo(dir * px + Math.cos(a) * r, py + Math.sin(a) * r);
      ctx.stroke();
    }
  });

  // 2. Tilted Sharp Triangle Body!
  const triGrad = ctx.createLinearGradient(-16, -20, 16, 18);
  triGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#facc15");
  triGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#f97316");
  ctx.fillStyle = triGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(dir * -6, -20); // Sharp top apex
  ctx.lineTo(dir * 18, 16); // Slanted lower-front tip
  ctx.lineTo(dir * -15, 7); // Shorter rear corner
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. 3 Cartoon Eyes + Little Oval Mouth inside the triangle!
  [
    [-6, -5, 2.7],
    [1, -3, 2.7],
    [-2, 2.5, 2.4],
  ].forEach(([ox, oy, er]) => {
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(dir * ox, oy, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(dir * (ox + 0.7), oy, er * 0.45, 0, Math.PI * 2);
    ctx.fill();
  });

  // Cute oval mouth
  ctx.fillStyle = "#e11d48";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(dir * -4, 7.2, 3.4, 2.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// ============================================================================

export function drawCrashedRocket(
  ctx,
  {
    x,
    y,
    w = 108,
    h = 76,
    pilotInside = null,
    isDriving = false,
    intactFlight = false,
    tiltRad = null,
    bannerText = null,
    timeSec = 0,
  }
) {
  ctx.save();
  const cx = x + w * 0.52;
  const groundY = y + h;

  // Impact rubble & scorched crater rim once crash-landed on the pad!
  if (!isDriving && !intactFlight) {
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(cx + 6, groundY - 5, 48, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cartoon dirt/rock clods kicked up around nose
    [
      [cx + 34, groundY - 9, 8, 5],
      [cx + 46, groundY - 6, 6, 4],
      [cx - 30, groundY - 7, 7, 4.5],
    ].forEach(([rx, ry, rw, rh]) => {
      ctx.fillStyle = "#475569";
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw, rh, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Rising cartoon smoke puffs from the tail engine!
    for (let i = 0; i < 3; i++) {
      const puffPhase = (timeSec * 1.15 + i * 0.33) % 1;
      const px = cx - 28 - i * 6 + Math.sin(timeSec * 3 + i) * 5;
      const py = groundY - 36 - puffPhase * 34;
      const pr = 6 + puffPhase * 8;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 0.72 * (1 - puffPhase));
      ctx.fillStyle = i % 2 === 0 ? "#cbd5e1" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.save();
  const bodyX = cx;
  const bodyY = isDriving || intactFlight ? y + h * 0.52 : groundY - 24;
  const angle =
    tiltRad !== null
      ? tiltRad
      : intactFlight
        ? Math.PI * 0.48
        : isDriving
          ? Math.PI * 0.66 + Math.sin(timeSec * 28) * 0.05
          : Math.PI * 0.63;
  ctx.translate(bodyX, bodyY);
  ctx.rotate(angle);

  // Sputtering / roaring tail flame!
  if (isDriving || intactFlight) {
    const fl = (intactFlight ? 38 : 30) + Math.sin(timeSec * 34) * 10;
    ctx.fillStyle = "#ea580c";
    ctx.beginPath();
    ctx.moveTo(-13, 36);
    ctx.lineTo(0, 36 + fl);
    ctx.lineTo(13, 36);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.moveTo(-8, 36);
    ctx.lineTo(0, 36 + fl * 0.68);
    ctx.lineTo(8, 36);
    ctx.closePath();
    ctx.fill();
  }

  // Side delta fins (one slightly bent after crash!)
  ctx.fillStyle = "#ef4444";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  [-1, 1].forEach((side) => {
    const bend = !intactFlight && side === -1 ? -4 : 0;
    ctx.beginPath();
    ctx.moveTo(side * 14, 6);
    ctx.lineTo(side * 28 + bend, 30);
    ctx.lineTo(side * 23, 36);
    ctx.lineTo(side * 11, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Engine nozzle
  ctx.fillStyle = "#475569";
  ctx.beginPath();
  ctx.moveTo(-10, 28);
  ctx.lineTo(-14, 36);
  ctx.lineTo(14, 36);
  ctx.lineTo(10, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main silver-white fuselage
  const hullGrad = ctx.createLinearGradient(-18, 0, 18, 0);
  hullGrad.addColorStop(0, "#e2e8f0");
  hullGrad.addColorStop(0.5, "#ffffff");
  hullGrad.addColorStop(1, "#94a3b8");
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.quadraticCurveTo(20, -20, 16, 28);
  ctx.lineTo(-16, 28);
  ctx.quadraticCurveTo(-20, -20, 0, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red nose cone
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.moveTo(0, -46);
  ctx.quadraticCurveTo(13, -32, 14, -20);
  ctx.lineTo(-14, -20);
  ctx.quadraticCurveTo(-13, -32, 0, -46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cyan stripe band
  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-15, 14, 30, 6);
  ctx.strokeRect(-15, 14, 30, 6);

  // Scorch mark + electric spark when damaged/crashed!
  if (!intactFlight) {
    ctx.fillStyle = "rgba(15, 23, 42, 0.55)";
    ctx.beginPath();
    ctx.ellipse(-7, 6, 6, 9, -0.3, 0, Math.PI * 2);
    ctx.fill();

    if (Math.sin(timeSec * 18) > 0.1) {
      ctx.strokeStyle = "#fde047";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 22);
      ctx.lineTo(-20, 17);
      ctx.lineTo(-15, 12);
      ctx.stroke();
    }
  }

  // Round porthole window (with Pilot inside during flight/crash!)
  ctx.fillStyle = "#334155";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, -4, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = pilotInside ? "#0f172a" : "#38bdf8";
  ctx.beginPath();
  ctx.arc(0, -4, 8.5, 0, Math.PI * 2);
  ctx.fill();

  if (pilotInside) {
    ctx.save();
    ctx.rotate(-angle * 0.65);
    ctx.fillStyle = pilotInside.suitPrimary || "#3b82f6";
    ctx.beginPath();
    ctx.arc(0, -3, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pilotInside.visorColor || "#fde047";
    ctx.beginPath();
    ctx.roundRect(-2, -6, 6.5, 4.2, 2);
    ctx.fill();
    ctx.restore();
  } else if (!intactFlight) {
    // Cute cartoon zigzag crack across porthole glass!
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -9);
    ctx.lineTo(1, -4);
    ctx.lineTo(-2, 0);
    ctx.lineTo(4, 3);
    ctx.stroke();
  }

  ctx.restore();

  if (bannerText) {
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    const tw = ctx.measureText(bannerText).width + 18;
    const bx = Math.max(6, cx - tw / 2);
    const by = y - 24;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 22, 11);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.textAlign = "center";
    ctx.fillText(bannerText, bx + tw / 2, by + 15);
  }

  ctx.restore();
}

export function drawStormTorpedo(ctx, { x, y, vx = -260, timeSec = 0 }) {
  const dir = vx >= 0 ? 1 : -1;
  ctx.save();
  ctx.translate(x, y);
  if (dir < 0) ctx.scale(-1, 1);

  // Exhaust bubbles / sonic rings trailing behind propeller
  for (let i = 0; i < 3; i++) {
    const phase = (timeSec * 5 + i * 0.33) % 1;
    ctx.fillStyle = i % 2 === 0 ? "rgba(103, 232, 249, 0.65)" : "rgba(253, 224, 71, 0.65)";
    ctx.beginPath();
    ctx.arc(-22 - phase * 18, Math.sin(timeSec * 16 + i) * 3, 3.5 * (1 - phase * 0.5), 0, Math.PI * 2);
    ctx.fill();
  }

  // Spinning rear propeller blades
  const propH = 4 + Math.abs(Math.sin(timeSec * 38)) * 7;
  ctx.fillStyle = "#facc15";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(-20, 0, 2.8, propH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rear stabilizer fins
  ctx.fillStyle = "#ef4444";
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(-16, s * 4);
    ctx.lineTo(-21, s * 11);
    ctx.lineTo(-11, s * 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Torpedo cylindrical hull
  const bodyGrad = ctx.createLinearGradient(0, -8, 0, 8);
  bodyGrad.addColorStop(0, "#67e8f9");
  bodyGrad.addColorStop(0.5, "#0284c7");
  bodyGrad.addColorStop(1, "#1e3a8a");
  ctx.fillStyle = bodyGrad;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-16, -7.5);
  ctx.lineTo(8, -7.5);
  ctx.quadraticCurveTo(21, -7.5, 21, 0);
  ctx.quadraticCurveTo(21, 7.5, 8, 7.5);
  ctx.lineTo(-16, 7.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Red/yellow warhead nosecone band
  ctx.fillStyle = "#ef4444";
  ctx.beginPath();
  ctx.moveTo(9, -7.2);
  ctx.quadraticCurveTo(20.5, -7.2, 20.5, 0);
  ctx.quadraticCurveTo(20.5, 7.2, 9, 7.2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fde047";
  ctx.fillRect(5, -7, 4, 14);

  // Angry little torpedo eye!
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-2, -1, 3.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-1, -1, 1.7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSkyCityBackdrop(ctx, { width, height, cameraX = 0, timeSec = 0 }) {
  ctx.save();

  // 1. Distant sunlit golden-white cumulus cloud banks
  for (let i = 0; i < 8; i++) {
    const cx =
      (((i * 235 - cameraX * 0.14) % (width + 280)) + (width + 280)) % (width + 280) - 140;
    const cy = height - 72 - (i % 3) * 28;
    ctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    ctx.beginPath();
    ctx.arc(cx, cy, 48, 0, Math.PI * 2);
    ctx.arc(cx + 38, cy - 10, 38, 0, Math.PI * 2);
    ctx.arc(cx + 74, cy + 2, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Floating Sky-City Island Towers & Glowing Skybridges!
  for (let i = 0; i < 6; i++) {
    const span = width + 320;
    const ix = (((i * 260 - cameraX * 0.24) % span) + span) % span - 160;
    const bob = Math.sin(timeSec * 1.6 + i * 1.3) * 5;
    const iy = 250 + (i % 3) * 34 + bob;

    // Anti-gravity cyan halo ring underneath floating island
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(ix + 54, iy + 36, 36, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Sky-Tower spires rising off the floating island
    const t1H = 74 + (i % 3) * 26;
    const t2H = 52 + ((i + 1) % 3) * 22;
    ctx.fillStyle = "rgba(30, 41, 59, 0.72)";
    ctx.strokeStyle = "rgba(125, 211, 252, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(ix + 14, iy - t1H, 34, t1H, [8, 8, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(ix + 56, iy - t2H, 32, t2H, [12, 12, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Spire antenna + beacon
    ctx.strokeStyle = "rgba(250, 204, 21, 0.65)";
    ctx.beginPath();
    ctx.moveTo(ix + 31, iy - t1H);
    ctx.lineTo(ix + 31, iy - t1H - 18);
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(ix + 31, iy - t1H - 20, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Lit skyscraper windows
    ctx.fillStyle = "rgba(254, 240, 138, 0.65)";
    for (let wy = iy - t1H + 12; wy < iy - 10; wy += 14) {
      ctx.fillRect(ix + 21, wy, 6, 7);
      ctx.fillRect(ix + 33, wy, 6, 7);
    }
    ctx.fillStyle = "rgba(103, 232, 249, 0.65)";
    for (let wy = iy - t2H + 12; wy < iy - 10; wy += 14) {
      ctx.fillRect(ix + 64, wy, 16, 5);
    }

    // Floating island cloud-pedestal base
    ctx.fillStyle = "rgba(224, 242, 254, 0.35)";
    ctx.beginPath();
    ctx.moveTo(ix, iy);
    ctx.lineTo(ix + 108, iy);
    ctx.quadraticCurveTo(ix + 94, iy + 28, ix + 54, iy + 30);
    ctx.quadraticCurveTo(ix + 14, iy + 28, ix, iy);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Tiny distant Sky-Cars zipping along aerial sky-lanes!
  for (let k = 0; k < 5; k++) {
    const dir = k % 2 === 0 ? 1 : -1;
    const speed = dir * (75 + k * 14);
    const span = width + 160;
    const sx = (((k * 210 + timeSec * speed - cameraX * 0.3) % span) + span) % span - 80;
    const sy = 112 + k * 34;
    ctx.fillStyle = k % 2 === 0 ? "#facc15" : "#38bdf8";
    ctx.beginPath();
    ctx.roundRect(sx, sy, 16, 6, 3);
    ctx.fill();
    ctx.fillStyle = "rgba(254, 240, 138, 0.5)";
    ctx.fillRect(dir > 0 ? sx - 10 : sx + 16, sy + 2, 10, 2);
  }

  ctx.restore();
}

export function drawSkyCityGem(ctx, { x, y, w = 26, h = 26, timeSec = 0 }) {
  const cx = x + w / 2;
  const cy = y + h / 2 + Math.sin(timeSec * 4.5 + x * 0.04) * 3.5;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = "#facc15";
  ctx.shadowBlur = 12;

  const g = ctx.createLinearGradient(-10, -12, 10, 12);
  g.addColorStop(0, "#fef08a");
  g.addColorStop(0.5, "#38bdf8");
  g.addColorStop(1, "#a855f7");
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;

  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.lineTo(11, -3);
  ctx.lineTo(7, 11);
  ctx.lineTo(-7, 11);
  ctx.lineTo(-11, -3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Inner crown facet lines
  ctx.strokeStyle = "rgba(255, 255, 255, 0.75)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-10, -3);
  ctx.lineTo(10, -3);
  ctx.moveTo(-4, -3);
  ctx.lineTo(0, 10);
  ctx.lineTo(4, -3);
  ctx.stroke();

  ctx.restore();
}

export function drawSkyTaxi(
  ctx,
  {
    x,
    y,
    w = 108,
    h = 64,
    pilotInside = null,
    driveOffsetX = 0,
    isDriving = false,
    showParkingPad = true,
    bannerText = null,
    timeSec = 0,
  }
) {
  ctx.save();
  const hoverBob = Math.sin(timeSec * 5.2) * 3.5;

  if (showParkingPad) {
    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(x - 6, y + h - 7, w + 12, 7, 3.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#facc15";
    for (let sx = x + 4; sx < x + w - 8; sx += 18) {
      ctx.fillRect(sx, y + h - 5.5, 9, 4);
    }
  }

  const gx = x + driveOffsetX;
  const gy = y + hoverBob - (isDriving ? 6 : 0);
  ctx.save();
  ctx.translate(gx, gy);

  // Rear jet flame when zooming between Sky-City towers!
  if (isDriving) {
    const fl = 24 + Math.sin(timeSec * 34) * 8;
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.moveTo(4, 30);
    ctx.lineTo(-fl, 36);
    ctx.lineTo(4, 42);
    ctx.closePath();
    ctx.fill();
  }

  // Twin glowing anti-gravity hover rings underneath
  [28, 80].forEach((rx) => {
    ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
    ctx.beginPath();
    ctx.ellipse(rx, 54, 16, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#334155";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(rx - 13, 46, 26, 7, 3.5);
    ctx.fill();
    ctx.stroke();
  });

  // Panoramic glass canopy dome
  const domeGrad = ctx.createLinearGradient(30, 8, 78, 32);
  domeGrad.addColorStop(0, "#bae6fd");
  domeGrad.addColorStop(1, "#0284c7");
  ctx.fillStyle = domeGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(26, 28);
  ctx.quadraticCurveTo(36, 8, 58, 8);
  ctx.quadraticCurveTo(80, 8, 86, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (pilotInside) {
    ctx.fillStyle = pilotInside.suitPrimary || "#ec4899";
    ctx.beginPath();
    ctx.arc(56, 21, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = pilotInside.visorColor || "#fde047";
    ctx.beginPath();
    ctx.roundRect(56, 17.5, 7, 4.5, 2);
    ctx.fill();
  }

  // Roof "SKY" Taxi beacon lamp
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.roundRect(47, 2, 18, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Sleek Sky-Taxi aero hull (bright taxi-gold + cyan nose)
  const cabGrad = ctx.createLinearGradient(0, 24, 0, 48);
  cabGrad.addColorStop(0, "#fde047");
  cabGrad.addColorStop(1, "#f59e0b");
  ctx.fillStyle = cabGrad;
  ctx.beginPath();
  ctx.moveTo(6, 28);
  ctx.lineTo(14, 19);
  ctx.lineTo(22, 27);
  ctx.lineTo(92, 27);
  ctx.quadraticCurveTo(106, 28, 104, 39);
  ctx.quadraticCurveTo(102, 47, 88, 47);
  ctx.lineTo(14, 47);
  ctx.quadraticCurveTo(4, 47, 6, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Classic checkered Sky-Taxi side band!
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 === 0 ? INK : "#ffffff";
    ctx.fillRect(20 + i * 9, 34, 9, 5);
  }

  // Glowing front headlight
  ctx.fillStyle = "#e0f2fe";
  ctx.beginPath();
  ctx.ellipse(101, 36, 3.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  const label = bannerText || (!pilotInside && showParkingPad ? "🚕 SKY TAXI!" : null);
  if (label) {
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    const tw = ctx.measureText(label).width + 16;
    const bx = gx + w / 2 - tw / 2;
    const by = gy - 20;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.fillText(label, bx + tw / 2, by + 14);
  }

  ctx.restore();
}

export function drawSkyHornMawAlien(
  ctx,
  { x, y, w = 58, h = 54, facing = -1, timeSec = 0, hurtFlash = false }
) {
  const cx = x + w / 2;
  const cy = y + h / 2 + Math.sin(timeSec * 5 + x * 0.03) * 3;
  const lookShift = (facing >= 0 ? 1 : -1) * 0.8;

  ctx.save();
  ctx.translate(cx, cy);

  ctx.fillStyle = hurtFlash ? "#ffffff" : "#67e8f9";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(-21, 5);
  for (let i = 0; i < 7; i++) {
    const x0 = -21 + i * 6;
    const xm = x0 + 3;
    const x1 = x0 + 6;
    const dip = 22 + Math.sin(timeSec * 8 + i * 0.9) * 2.5;
    ctx.quadraticCurveTo(xm, dip, x1, 7);
  }
  ctx.lineTo(21, 3);
  ctx.lineTo(-21, 3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2.1;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  [-1, 1].forEach((side) => {
    const flick = Math.sin(timeSec * 18 + side) * 1.2;
    ctx.beginPath();
    ctx.moveTo(side * (23 + flick), -22);
    ctx.lineTo(side * 28, -16);
    ctx.lineTo(side * 22, -13);
    ctx.lineTo(side * 27, -7);
    ctx.stroke();
  });

  // 3. Symmetrical Crescent Body with TWO Tall Sharp Horns pointing straight UP & deep U-mouth saddle!
  const bodyGrad = ctx.createLinearGradient(0, -26, 0, 14);
  bodyGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#a855f7");
  bodyGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#ec4899");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-22, 4);
  ctx.quadraticCurveTo(-23, -10, -18, -26); // Tall sharp left horn!
  ctx.lineTo(-9, -6); // Inner left horn slope
  ctx.quadraticCurveTo(0, 3, 9, -6); // Deep curved U-saddle mouth!
  ctx.lineTo(18, -26); // Tall sharp right horn!
  ctx.quadraticCurveTo(23, -10, 22, 4);
  ctx.quadraticCurveTo(0, 13, -22, 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-19, -8);
  ctx.lineTo(-10, -6);
  ctx.moveTo(19, -8);
  ctx.lineTo(10, -6);
  ctx.stroke();

  // 4. Recessed dark U-mouth pocket along the saddle with 4 glowing round eyes (`o o o o`)!
  ctx.fillStyle = "#1e1b4b";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-10, -5);
  ctx.quadraticCurveTo(0, 3, 10, -5);
  ctx.quadraticCurveTo(0, 8, -10, -5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  [-6.6, -2.2, 2.2, 6.6].forEach((ex) => {
    const ey = -1.2 + (1 - Math.abs(ex) / 8) * 2.4;
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(ex, ey, 2.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + lookShift * 0.45, ey, 0.85, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

// 2. Tri-Node Star Prism (`sky_tri_prism` — 3-pointed orb-tipped triangle with central blue eye!)
export function drawSkyTriPrismAlien(
  ctx,
  { x, y, w = 50, h = 48, timeSec = 0, hurtFlash = false }
) {
  const cx = x + w / 2;
  const cy = y + h / 2 + Math.sin(timeSec * 5.6 + x * 0.05) * 3.5;
  const wobble = Math.sin(timeSec * 3.2) * 0.14;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(wobble);

  const pts = [
    [0, -19],
    [19, 13],
    [-19, 13],
  ];

  // Curved star-prism body
  const grad = ctx.createLinearGradient(-16, -18, 16, 16);
  grad.addColorStop(0, hurtFlash ? "#ffffff" : "#e0f2fe");
  grad.addColorStop(1, hurtFlash ? "#cbd5e1" : "#38bdf8");
  ctx.fillStyle = grad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.quadraticCurveTo(6, -2, pts[1][0], pts[1][1]);
  ctx.quadraticCurveTo(0, 7, pts[2][0], pts[2][1]);
  ctx.quadraticCurveTo(-6, -2, pts[0][0], pts[0][1]);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner geometric facet lines from corners to center eye
  ctx.strokeStyle = "rgba(15, 23, 42, 0.45)";
  ctx.lineWidth = 1.6;
  pts.forEach(([px, py]) => {
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(px, py);
    ctx.stroke();
  });

  // 3 glowing orb-nodes on each tip!
  pts.forEach(([px, py], idx) => {
    ctx.fillStyle = idx === 0 ? "#facc15" : "#f472b6";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 1 Big Central Deep-Blue Eye!
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 2, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#1d4ed8";
  ctx.beginPath();
  ctx.arc(0, 2, 4.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-1.6, 0.5, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// 3. Spotted Cloud-Bean Blaster (`sky_bean_blaster` — split spotted body + angled blaster horn!)
export function drawSkyBeanBlasterAlien(
  ctx,
  { x, y, w = 54, h = 48, facing = -1, timeSec = 0, hurtFlash = false }
) {
  const cx = x + w / 2;
  const cy = y + h / 2 + Math.sin(timeSec * 6.5) * 1.8;
  const dir = facing >= 0 ? 1 : -1;

  ctx.save();
  ctx.translate(cx, cy);
  if (dir < 0) ctx.scale(-1, 1);

  // Diagonal megaphone/blaster horn sticking out upper-front!
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#facc15";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.moveTo(4, -4);
  ctx.lineTo(22, -20);
  ctx.lineTo(26, -14);
  ctx.lineTo(9, 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Rounded bean-pod body divided down the middle!
  const beanGrad = ctx.createLinearGradient(-22, -16, 22, 18);
  beanGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#fb7185");
  beanGrad.addColorStop(1, hurtFlash ? "#e2e8f0" : "#f97316");
  ctx.fillStyle = beanGrad;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-22, -15, 42, 32, 15);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-1, -15);
  ctx.lineTo(-1, 17);
  ctx.stroke();

  // 4 floating round spots (2 on left half, 2 on right half)!
  [
    [-12, -6, 4.2],
    [-11, 7, 3.6],
    [10, -6, 3.8],
    [11, 7, 4.0],
  ].forEach(([sx, sy, sr], idx) => {
    ctx.fillStyle = idx % 2 === 0 ? "#fef08a" : "#67e8f9";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Double-ringed center eye!
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 1, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#0ea5e9";
  ctx.beginPath();
  ctx.arc(1, 1, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(1.5, 1, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawSkyMicroMiteAlien(
  ctx,
  { x, y, w = 38, h = 30, facing = -1, timeSec = 0, hurtFlash = false }
) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const dir = facing >= 0 ? 1 : -1;
  const bounce = Math.abs(Math.sin(timeSec * 14)) * 2.5;

  ctx.save();
  ctx.translate(cx, cy - bounce);
  if (dir < 0) ctx.scale(-1, 1);

  // Twin side orb-pods (`o` and `o`)
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  [-12, 12].forEach((ox) => {
    ctx.beginPath();
    ctx.arc(ox, 5, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Compact central dome (`O`)
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#fde047";
  ctx.beginPath();
  ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Two cute wide eyes
  [-3.6, 3.6].forEach((ex) => {
    ctx.fillStyle = "#ffffff";
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(ex, -1, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + 0.8, -1, 1.4, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function drawSkytitanBoss(
  ctx,
  {
    x,
    y,
    w = 176,
    h = 170,
    facing = -1,
    aimAngle = null,
    aiCallout = null,
    timeSec = 0,
    hurtFlash = false,
    jumpState = "PATROL",
  }
) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const crouchSquash = jumpState === "CROUCH" ? 0.88 : 1;
  const wingFlap = Math.sin(timeSec * (jumpState === "AIR" ? 14 : 6.5)) * 10;
  const trackAng = aimAngle !== null ? aimAngle : facing < 0 ? Math.PI : 0;

  ctx.save();
  ctx.translate(cx, cy + (1 - crouchSquash) * 18);
  ctx.scale(1, crouchSquash);

  [-1, 1].forEach((side) => {
    const wingGrad = ctx.createLinearGradient(0, -18, side * 86, 26);
    wingGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#38bdf8");
    wingGrad.addColorStop(1, hurtFlash ? "#cbd5e1" : "#6366f1");
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(side * 14, -18);
    ctx.lineTo(side * 86, -6 + wingFlap * 0.8);
    ctx.lineTo(side * 54, 24 + wingFlap * 0.4);
    ctx.lineTo(side * 16, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(side * 22, -8);
    ctx.lineTo(side * 68, 0 + wingFlap * 0.6);
    ctx.moveTo(side * 38, -12);
    ctx.lineTo(side * 36, 17);
    ctx.stroke();
  });

  // 2. Round lower abdomen pod + rectangular core window + bottom bristle cilia spikes!
  const podGrad = ctx.createRadialGradient(-6, 40, 6, 0, 44, 34);
  podGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#f472b6");
  podGrad.addColorStop(1, hurtFlash ? "#cbd5e1" : "#7c3aed");
  ctx.fillStyle = podGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 44, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Bristling row of bottom cilia / thruster spikes underneath pod!
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  for (let i = -4; i <= 4; i++) {
    const ang = Math.PI * 0.5 + i * 0.16;
    const r0 = 28;
    const r1 = 40 + Math.sin(timeSec * 12 + i) * 2.5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r0, 44 + Math.sin(ang) * r0);
    ctx.lineTo(Math.cos(ang) * r1, 44 + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // Rectangular glowing core hatch inside lower pod
  ctx.fillStyle = "#fef08a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-12, 34, 24, 15, 3);
  ctx.fill();
  ctx.stroke();

  // 3. Geometric X-Star Torso connecting head, wings & pod!
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#facc15";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(24, -2);
  ctx.lineTo(14, 24);
  ctx.lineTo(-14, 24);
  ctx.lineTo(-24, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-20, -4);
  ctx.lineTo(20, 18);
  ctx.moveTo(20, -4);
  ctx.lineTo(-20, 18);
  ctx.stroke();

  // 4. Wide Oval Visor-Head at top with THREE BIG CONCENTRIC EYES `(O) (O) (O)`!
  const headGrad = ctx.createLinearGradient(-56, -72, 56, -24);
  headGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#38bdf8");
  headGrad.addColorStop(0.5, hurtFlash ? "#f1f5f9" : "#818cf8");
  headGrad.addColorStop(1, hurtFlash ? "#cbd5e1" : "#312e81");
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(0, -48, 56, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(254, 240, 138, 0.7)";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, -48, 49, 20, 0, 0, Math.PI * 2);
  ctx.stroke();

  const pxOff = Math.cos(trackAng) * 3.2;
  const pyOff = Math.sin(trackAng) * 2.6;
  [
    [-33, -48, 12.5, "#f43f5e"],
    [0, -49, 13.5, "#facc15"],
    [33, -48, 12.5, "#22d3ee"],
  ].forEach(([ex, ey, er, irisCol]) => {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = irisCol;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(ex + pxOff * 0.7, ey + pyOff * 0.7, er * 0.58, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + pxOff, ey + pyOff, er * 0.28, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(ex + pxOff - 2, ey + pyOff - 2, 2.1, 0, Math.PI * 2);
    ctx.fill();
  });

  if (aiCallout) {
    ctx.font = "800 12px -apple-system, BlinkMacSystemFont, sans-serif";
    const tw = ctx.measureText(aiCallout).width + 20;
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -98, tw, 22, 11);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.fillText(aiCallout, 0, -83);
  }

  ctx.restore();
}

// ============================================================================
// ============================================================================

export function drawLavaBucket(
  ctx,
  { x, y, tipAngle = 0, isWarning = false, hasLavaInside = true, timeSec = 0 }
) {
  ctx.save();
  const jitterX = isWarning ? Math.sin(timeSec * 46) * 3 : 0;

  ctx.save();
  ctx.translate(x + jitterX, y);

  // Glowing orange-amber anti-grav suspension ring
  ctx.fillStyle = "rgba(249, 115, 22, 0.3)";
  ctx.beginPath();
  ctx.ellipse(0, -28, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-18, -32, 36, 10, 5);
  ctx.fill();
  ctx.stroke();

  // Twin side hanger struts down to pivot axle (0, 0)
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-22, 0);
  ctx.moveTo(14, -22);
  ctx.lineTo(22, 0);
  ctx.stroke();

  if (isWarning) {
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("🌋 LAVA TIPPING!", 0, -40);
    ctx.fillText("🌋 LAVA TIPPING!", 0, -40);
  }

  ctx.rotate(tipAngle);

  // Bubbling glowing molten magma brimming at the top of the cauldron bucket!
  if (hasLavaInside) {
    const bubbles = [
      { cx: -11, cy: -13 + Math.sin(timeSec * 9) * 2, r: 7 },
      { cx: 0, cy: -16 + Math.cos(timeSec * 11) * 2.2, r: 8.5 },
      { cx: 11, cy: -13 + Math.sin(timeSec * 10 + 1) * 2, r: 7 },
    ];
    bubbles.forEach((b, idx) => {
      ctx.fillStyle = idx === 1 ? "#fde047" : "#f97316";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Heavy dark-iron & glowing crimson magma bucket body
  const bGrad = ctx.createLinearGradient(-24, 0, 24, 0);
  bGrad.addColorStop(0, "#7f1d1d");
  bGrad.addColorStop(0.4, "#ef4444");
  bGrad.addColorStop(1, "#450a0a");
  ctx.fillStyle = bGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-24, -10);
  ctx.lineTo(24, -10);
  ctx.lineTo(18, 28);
  ctx.lineTo(-18, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  //Glowing molten rim
  ctx.fillStyle = "#fb923c";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-26, -13, 52, 7, 3.5);
  ctx.fill();
  ctx.stroke();

  // Cartoon flame emblem on bucket front!
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.quadraticCurveTo(9, 7, 6, 16);
  ctx.quadraticCurveTo(0, 22, -6, 16);
  ctx.quadraticCurveTo(-9, 7, 0, -1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Side pivot rivets
  [-21, 21].forEach((px) => {
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(px, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
  ctx.restore();
}

export function drawFallingLavaGlob(ctx, { x, y, size = 16, rot = 0 }) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * 0.25);

  const r = size * 0.52;
  const g = ctx.createRadialGradient(-2, -2, 1, 0, 0, r + 2);
  g.addColorStop(0, "#fef08a");
  g.addColorStop(0.55, "#f97316");
  g.addColorStop(1, "#dc2626");
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;

  // Teardrop molten fireball!
  ctx.beginPath();
  ctx.moveTo(0, -r - 4);
  ctx.quadraticCurveTo(r + 2, -2, r, r * 0.5);
  ctx.arc(0, r * 0.3, r, 0, Math.PI);
  ctx.quadraticCurveTo(-r - 2, -2, 0, -r - 4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(-2.5, 1, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ============================================================================
// ============================================================================

export function drawSlingshot(
  ctx,
  { x, y, w = 84, h = 36, boingTimer = 0, flipLeft = false, timeSec = 0 }
) {
  ctx.save();
  const cx = x + w / 2;
  const baseY = y + h;
  const dir = flipLeft ? -1 : 1;

  ctx.save();
  ctx.translate(cx, baseY);
  if (dir < 0) ctx.scale(-1, 1);

  // 1. Bolted Sky-City launch pedestal base
  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-34, -8, 68, 8, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#facc15";
  [-24, 0, 24].forEach((bx) => {
    ctx.beginPath();
    ctx.arc(bx, -4, 2.2, 0, Math.PI * 2);
    ctx.fill();
  });

  // 2. Classic Giant Cartoon Y-Shaped Slingshot Fork!
  const forkGrad = ctx.createLinearGradient(-18, -42, 18, -8);
  forkGrad.addColorStop(0, "#fbbf24");
  forkGrad.addColorStop(0.5, "#d97706");
  forkGrad.addColorStop(1, "#92400e");
  ctx.fillStyle = forkGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(-6, -8);
  ctx.lineTo(-6, -21);
  ctx.lineTo(-22, -41);
  ctx.lineTo(-14, -44);
  ctx.lineTo(0, -26);
  ctx.lineTo(14, -44);
  ctx.lineTo(22, -41);
  ctx.lineTo(6, -21);
  ctx.lineTo(6, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Stretchy Elastic Slingshot Bands + Launch Pouch!
  // Pulls way back-down-left when boingTimer > 0, then vibrates with TWANG!
  const pullU = boingTimer > 0 ? Math.sin((boingTimer / 0.48) * Math.PI) : 0;
  const vib = boingTimer > 0 ? Math.sin(timeSec * 65) * 4 * pullU : Math.sin(timeSec * 4) * 1.5;
  const pouchX = boingTimer > 0.24 ? -28 * pullU : 12 * pullU + vib;
  const pouchY = -36 + (boingTimer > 0.24 ? 14 * pullU : -4 * pullU);

  // Rear fork elastic band
  ctx.strokeStyle = "#f43f5e";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-18, -42);
  ctx.lineTo(pouchX, pouchY);
  ctx.lineTo(18, -42);
  ctx.stroke();

  ctx.strokeStyle = "#fda4af";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-18, -42);
  ctx.lineTo(pouchX, pouchY);
  ctx.lineTo(18, -42);
  ctx.stroke();

  // Cushioned launch pouch
  ctx.fillStyle = "#38bdf8";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(pouchX, pouchY, 8.5, 5.5, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Callout label above Slingshot
  ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  const tag = boingTimer > 0.12 ? "💥 TWANG!!" : "🎯 SLINGSHOT >>";
  ctx.fillStyle = boingTimer > 0.12 ? "#fde047" : "#67e8f9";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.strokeText(tag, cx, baseY - 50);
  ctx.fillText(tag, cx, baseY - 50);

  ctx.restore();
}

// ============================================================================
// ============================================================================

export function drawPowerGemPod(
  ctx,
  { x, y, w = 58, h = 50, openProgress = 0, isOpened = false, timeSec = 0 }
) {
  const cx = x + w / 2;
  const baseY = y + h;
  const u = Math.max(0, Math.min(1, isOpened ? Math.max(openProgress, 1) : openProgress));

  ctx.save();
  ctx.translate(cx, baseY);

  // Golden sky-beam shooting upward when the Pod pops open!
  if (u > 0.08) {
    const beamGrad = ctx.createLinearGradient(0, -14, 0, -78);
    beamGrad.addColorStop(0, `rgba(250, 204, 21, ${0.55 * u})`);
    beamGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.lineTo(-28 * u, -78);
    ctx.lineTo(28 * u, -78);
    ctx.lineTo(14, -14);
    ctx.closePath();
    ctx.fill();
  }

  // Lower armored sci-fi cradle base bolted to the platform
  const baseGrad = ctx.createLinearGradient(-26, -18, 26, 0);
  baseGrad.addColorStop(0, "#334155");
  baseGrad.addColorStop(0.5, "#64748b");
  baseGrad.addColorStop(1, "#1e293b");
  ctx.fillStyle = baseGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-26, -16, 52, 16, [6, 6, 3, 3]);
  ctx.fill();
  ctx.stroke();

  // Glowing power indicator strip on base
  ctx.fillStyle = u > 0.2 ? "#34d399" : "#38bdf8";
  ctx.beginPath();
  ctx.roundRect(-14, -10, 28, 4.5, 2);
  ctx.fill();

  // Left & Right clam-shell dome doors that swing wide open when stepped on!
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.translate(side * 22, -16);
    ctx.rotate(side * u * 1.18);

    const shellGrad = ctx.createLinearGradient(0, -30, side * -22, 0);
    shellGrad.addColorStop(0, "#facc15");
    shellGrad.addColorStop(0.55, "#38bdf8");
    shellGrad.addColorStop(1, "#0284c7");
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(side * 2, -28, side * -22, -30);
    ctx.lineTo(side * -22, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gold trim rivet
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(side * -10, -14, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // Central keyhole / gem emblem when closed
  if (u < 0.25) {
    const pulse = 0.8 + 0.2 * Math.sin(timeSec * 7);
    ctx.fillStyle = `rgba(254, 240, 138, ${pulse})`;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -35);
    ctx.lineTo(7, -27);
    ctx.lineTo(0, -19);
    ctx.lineTo(-7, -27);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Callout label above Pod
  ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  const label = u < 0.2 ? "✨ STEP ON PLATFORM!" : "💎 JETPACK GEM!";
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.strokeText(label, 0, -52);
  ctx.fillText(label, 0, -52);

  ctx.restore();
}

export function drawJetpackPowerGem(ctx, { x, y, w = 32, h = 32, timeSec = 0 }) {
  const cx = x + w / 2;
  const cy = y + h / 2 + Math.sin(timeSec * 6) * 4;

  ctx.save();
  ctx.translate(cx, cy);

  // Rotating golden-cyan starburst aura!
  ctx.save();
  ctx.rotate(timeSec * 1.8);
  ctx.strokeStyle = "rgba(250, 204, 21, 0.7)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.restore();

  // Giant faceted royal-gold & cyber-cyan Power Gem!
  ctx.shadowColor = "#facc15";
  ctx.shadowBlur = 14;
  const g = ctx.createLinearGradient(-13, -15, 13, 15);
  g.addColorStop(0, "#fef08a");
  g.addColorStop(0.45, "#38bdf8");
  g.addColorStop(1, "#ec4899");
  ctx.fillStyle = g;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(13, -4);
  ctx.lineTo(8, 13);
  ctx.lineTo(-8, 13);
  ctx.lineTo(-13, -4);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Mini Twin-Jetpack icon gleaming inside the Gem!
  [-3.2, 3.2].forEach((jx) => {
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(jx - 2, -5, 4, 9, 1.5);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
}

// ============================================================================
// ============================================================================

export function drawIceCreamDunker(
  ctx,
  { x, y, tipAngle = 0, isWarning = false, hasScoopsInside = true, timeSec = 0 }
) {
  ctx.save();
  const jitterX = isWarning ? Math.sin(timeSec * 46) * 3 : 0;

  ctx.save();
  ctx.translate(x + jitterX, y);

  // Pink-strawberry hover suspension halo
  ctx.fillStyle = "rgba(244, 114, 182, 0.32)";
  ctx.beginPath();
  ctx.ellipse(0, -28, 23, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-18, -32, 36, 10, 5);
  ctx.fill();
  ctx.stroke();

  // Twin side hanger struts
  ctx.strokeStyle = "#f9a8d4";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -22);
  ctx.lineTo(-22, 0);
  ctx.moveTo(14, -22);
  ctx.lineTo(22, 0);
  ctx.stroke();

  if (isWarning) {
    ctx.fillStyle = "#fbcfe8";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.textAlign = "center";
    ctx.strokeText("🍦 ICE CREAM DUNKING!", 0, -40);
    ctx.fillText("🍦 ICE CREAM DUNKING!", 0, -40);
  }

  ctx.rotate(tipAngle);

  // Giant triple-flavor ice cream scoops (Strawberry, Mint-Chip & Vanilla + Cherry on top!)
  if (hasScoopsInside) {
    const scoops = [
      { cx: -11, cy: -14, r: 9.5, col: "#f472b6" }, // Strawberry pink
      { cx: 11, cy: -14, r: 9.5, col: "#6ee7b7" }, // Mint green
      { cx: 0, cy: -20, r: 10.5, col: "#fef3c7" }, // Creamy vanilla
    ];
    scoops.forEach((sc) => {
      ctx.fillStyle = sc.col;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.arc(sc.cx, sc.cy, sc.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // Rainbow sprinkles on top scoop!
    [
      [-4, -23, "#ef4444"],
      [3, -22, "#38bdf8"],
      [-1, -18, "#a855f7"],
    ].forEach(([sx, sy, scol]) => {
      ctx.strokeStyle = scol;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 2, sy);
      ctx.lineTo(sx + 2, sy + 1);
      ctx.stroke();
    });
    // Bright red cherry on top!
    ctx.fillStyle = "#ef4444";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, -31, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Golden Waffle-Cone Parlor Tub Body with criss-cross waffle grid!
  const wGrad = ctx.createLinearGradient(-24, 0, 24, 0);
  wGrad.addColorStop(0, "#f59e0b");
  wGrad.addColorStop(0.45, "#fcd34d");
  wGrad.addColorStop(1, "#b45309");
  ctx.fillStyle = wGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-24, -10);
  ctx.lineTo(24, -10);
  ctx.lineTo(17, 28);
  ctx.lineTo(-17, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waffle cone criss-cross lines
  ctx.strokeStyle = "rgba(146, 64, 14, 0.55)";
  ctx.lineWidth = 1.5;
  for (let wx = -14; wx <= 14; wx += 9) {
    ctx.beginPath();
    ctx.moveTo(wx - 4, -8);
    ctx.lineTo(wx + 5, 26);
    ctx.moveTo(wx + 4, -8);
    ctx.lineTo(wx - 5, 26);
    ctx.stroke();
  }

  // Pink frosting drip rim!
  ctx.fillStyle = "#f472b6";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.3;
  ctx.beginPath();
  ctx.roundRect(-26, -13, 52, 7.5, 3.8);
  ctx.fill();
  ctx.stroke();

  // Cute mini ice-cream cone badge on front
  ctx.fillStyle = "#fef3c7";
  ctx.beginPath();
  ctx.arc(0, 6, 6, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#d97706";
  ctx.beginPath();
  ctx.moveTo(-5.5, 6);
  ctx.lineTo(5.5, 6);
  ctx.lineTo(0, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  [-21, 21].forEach((px) => {
    ctx.fillStyle = "#fef08a";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(px, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
  ctx.restore();
}

export function drawFallingIceCreamScoop(ctx, { x, y, size = 17, rot = 0, flavorIdx = 0 }) {
  const flavors = ["#f472b6", "#fef3c7", "#6ee7b7"];
  const col = flavors[Math.abs(flavorIdx) % flavors.length];
  const r = size * 0.52;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot * 0.35);

  ctx.fillStyle = col;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Scalloped scoop skirt at bottom
  ctx.beginPath();
  ctx.arc(-r * 0.55, r * 0.65, r * 0.36, 0, Math.PI * 2);
  ctx.arc(0, r * 0.72, r * 0.38, 0, Math.PI * 2);
  ctx.arc(r * 0.55, r * 0.65, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Colorful sprinkle
  ctx.strokeStyle = flavorIdx % 2 === 0 ? "#ef4444" : "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, -2);
  ctx.lineTo(2, -4);
  ctx.stroke();

  ctx.restore();
}

export function drawIceCreamMound(
  ctx,
  { x, y, w = 32, h = 44, hitsLeft = 5, shakeTimer = 0, timeSec = 0 }
) {
  ctx.save();
  const shakeX = shakeTimer > 0 ? Math.sin(timeSec * 65) * 4.5 : 0;
  const cx = x + w / 2 + shakeX;
  const baseY = y + h + 4;

  // Giant piled scoops of Strawberry, Vanilla & Mint ice cream + cherry on top!
  [
    { ox: -10, oy: -12, r: 16, col: "rgba(244, 114, 182, 0.88)" },
    { ox: 10, oy: -12, r: 16, col: "rgba(110, 231, 183, 0.88)" },
    { ox: 0, oy: -28, r: 18, col: "rgba(254, 243, 199, 0.9)" },
  ].forEach((sc) => {
    ctx.fillStyle = sc.col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx + sc.ox, baseY + sc.oy, sc.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Cherry on top of the frozen pilot!
  ctx.fillStyle = "#ef4444";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, baseY - 48, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tap countdown pill
  ctx.fillStyle = "rgba(131, 24, 67, 0.92)";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 44, y - 28, 88, 20, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.font = "800 10.5px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(`🍦 TAP ${hitsLeft}x!`, cx, y - 14);

  ctx.restore();
}

/**
 * Cartoon 3-eyed volcanic bat-dragon alien with a bubbling mini-volcano crown & flame-tipped wings!
 */
export function drawMagmaWingAlien(
  ctx,
  { x, y, w = 56, h = 50, facing = -1, timeSec = 0, hurtFlash = false }
) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2 + 3;
  const flap = Math.sin(timeSec * 13 + x * 0.04) * 8;

  // 1. Rising cartoon smoke puffs & golden sparks from mini-volcano crown!
  for (let i = 0; i < 2; i++) {
    const u = ((timeSec * 1.9 + i * 0.5) % 1);
    const puffY = cy - 20 - u * 13;
    const puffX = cx + Math.sin(timeSec * 7 + i * 2) * 3.5;
    ctx.fillStyle = `rgba(251, 146, 60, ${(1 - u) * 0.65})`;
    ctx.beginPath();
    ctx.arc(puffX, puffY, 2.5 + u * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Flapping Flame-Tipped Volcano Wings (Left & Right)
  [-1, 1].forEach((side) => {
    const wingGrad = ctx.createLinearGradient(cx, cy - 8, cx + side * 28, cy + flap);
    wingGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#ea580c");
    wingGrad.addColorStop(0.65, hurtFlash ? "#fde68a" : "#ef4444");
    wingGrad.addColorStop(1, "#fde047");
    ctx.fillStyle = wingGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(cx + side * 9, cy - 6);
    ctx.quadraticCurveTo(cx + side * 20, cy - 18 + flap * 0.6, cx + side * 27, cy - 6 + flap);
    ctx.lineTo(cx + side * 21, cy + 3 + flap * 0.7);
    ctx.lineTo(cx + side * 24, cy + 10 + flap * 0.5);
    ctx.quadraticCurveTo(cx + side * 15, cy + 10, cx + side * 9, cy + 5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // 3. Volcanic Basalt-and-Magma Round Body
  const bodyGrad = ctx.createLinearGradient(cx, cy - 15, cx, cy + 16);
  bodyGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#fb923c");
  bodyGrad.addColorStop(0.55, hurtFlash ? "#fecaca" : "#dc2626");
  bodyGrad.addColorStop(1, "#7f1d1d");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 1, 15.5, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing molten belly cracks
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(cx - 6, cy + 9);
  ctx.lineTo(cx - 1, cy + 6);
  ctx.lineTo(cx + 5, cy + 10);
  ctx.stroke();

  // 4. Bubbling Mini-Volcano Crater Crown on Top!
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#475569";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 11);
  ctx.lineTo(cx - 5, cy - 20);
  ctx.lineTo(cx + 5, cy - 20);
  ctx.lineTo(cx + 9, cy - 11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Molten lava rim on volcano crown
  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.ellipse(cx, cy - 20, 5, 2.3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 5. Three Planet-Zoola Alien Eyes (matching Stalk-Alien & Kaligater's 3-eye family!)
  [
    [-6.5, -2.5, 3.8],
    [0, -5.5, 4.1],
    [6.5, -2.5, 3.8],
  ].forEach(([ox, oy, r]) => {
    ctx.fillStyle = "#ecfccb";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 1.4, cy + oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(cx + ox + facing * 2.2, cy + oy, r * 0.46, 0, Math.PI * 2);
    ctx.fill();
  });

  // 6. Cheeky Toothy Volcano Grin!
  const mouthX = cx + facing * 1.5;
  const mouthY = cy + 4.5;
  ctx.fillStyle = "#450a0a";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(mouthX, mouthY, 5.5, 0.1, Math.PI - 0.1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Two cute white cartoon fangs
  ctx.fillStyle = "#ffffff";
  [-2.6, 2.6].forEach((fx) => {
    ctx.beginPath();
    ctx.moveTo(mouthX + fx - 1.5, mouthY + 0.5);
    ctx.lineTo(mouthX + fx, mouthY + 3.8);
    ctx.lineTo(mouthX + fx + 1.5, mouthY + 0.5);
    ctx.closePath();
    ctx.fill();
  });

  ctx.restore();
}

/**
 */
export function drawPoisonBanana(ctx, { x, y, w = 32, h = 28, rot = 0, timeSec = 0 }) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;

  // Soft toxic lime-purple aura & rising poison bubbles
  ctx.fillStyle = "rgba(132, 204, 22, 0.24)";
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  for (let b = 0; b < 3; b++) {
    const u = (timeSec * 1.8 + b * 0.34 + x * 0.01) % 1;
    const bx = cx + Math.sin(timeSec * 5 + b * 2.1) * 9;
    const by = cy - 6 - u * 16;
    ctx.fillStyle = b % 2 === 0 ? "rgba(163, 230, 53, 0.85)" : "rgba(192, 132, 252, 0.82)";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(bx, by, 2.2 + (1 - u) * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Curved cartoon Poison Banana crescent body (yellow-green toxic gradient!)
  const banGrad = ctx.createLinearGradient(-14, -10, 14, 10);
  banGrad.addColorStop(0, "#a3e635");
  banGrad.addColorStop(0.55, "#facc15");
  banGrad.addColorStop(1, "#65a30d");
  ctx.fillStyle = banGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(-14, -5);
  ctx.quadraticCurveTo(-2, 15, 14, -4);
  ctx.quadraticCurveTo(15, -8, 12, -9);
  ctx.quadraticCurveTo(-1, 4, -11, -9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Dark stem tip
  ctx.fillStyle = "#3f6212";
  ctx.beginPath();
  ctx.roundRect(11, -12, 4.5, 5, 1.5);
  ctx.fill();
  ctx.stroke();

  // Purple poison spots + cheeky toxic eyes on banana!
  ctx.fillStyle = "#a855f7";
  [
    [-7, -2, 2.1],
    [6, -1.5, 2.0],
  ].forEach(([sx, sy, sr]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "#ecfccb";
  [-2.5, 2.5].forEach((ex) => {
    ctx.beginPath();
    ctx.arc(ex, 1.2, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex, 1.2, 1.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ecfccb";
  });

  ctx.restore();
}

/**
 */
export function drawPilotPoisonAura(ctx, { x, y, w = 32, h = 44, timeSec = 0 }) {
  ctx.save();
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.strokeStyle = "rgba(132, 204, 22, 0.78)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.62, h * 0.56, 0, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 4; i++) {
    const u = (timeSec * 2.1 + i * 0.25) % 1;
    const bx = cx + Math.sin(timeSec * 7 + i * 1.7) * 12;
    const by = y + h * 0.6 - u * (h + 14);
    ctx.fillStyle = i % 2 === 0 ? "#a3e635" : "#c084fc";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(bx, by, 2.5 + (1 - u) * 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(20, 83, 45, 0.92)";
  ctx.strokeStyle = "#a3e635";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(cx - 42, y - 26, 84, 18, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ecfccb";
  ctx.font = "800 9.5px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🍌☠️ POISONED!", cx, y - 13.5);

  ctx.restore();
}

/**
 */
export function drawBalloonAnchor(
  ctx,
  { pivotX, pivotY, ropeLen = 128, angle = 0, timeSec = 0 }
) {
  ctx.save();
  const bobY = Math.sin(timeSec * 3.1 + pivotX * 0.02) * 3;
  const px = pivotX;
  const py = pivotY + bobY;
  const ax = px + Math.sin(angle) * ropeLen;
  const ay = py + Math.cos(angle) * ropeLen;

  // 1. Taut Hanging Chain Links from Balloon Ring to Anchor Shackle!
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(ax, ay - 16);
  ctx.stroke();

  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 2.4;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(ax, ay - 16);
  ctx.stroke();
  ctx.setLineDash([]);

  // 2. Striped Cartoon Sky Balloon floating at top!
  const balY = py - 30;
  const balGrad = ctx.createRadialGradient(px - 8, balY - 8, 4, px, balY, 28);
  balGrad.addColorStop(0, "#fef08a");
  balGrad.addColorStop(0.45, "#f43f5e");
  balGrad.addColorStop(1, "#be123c");
  ctx.fillStyle = balGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(px, balY, 24, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden vertical balloon stripe
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.ellipse(px, balY, 9.5, 26.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Balloon specular shine
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.beginPath();
  ctx.ellipse(px - 11, balY - 9, 3.5, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Little brass harness ring under balloon
  ctx.fillStyle = "#f59e0b";
  ctx.beginPath();
  ctx.roundRect(px - 7, py - 5, 14, 7, 3);
  ctx.fill();
  ctx.stroke();

  // 3. Heavy Cartoon Iron Ship Anchor swinging at end of chain!
  ctx.save();
  ctx.translate(ax, ay);
  ctx.rotate(-angle * 0.92);

  ctx.fillStyle = "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = "round";

  // Top anchor ring
  ctx.beginPath();
  ctx.arc(0, -17, 5, 0, Math.PI * 2);
  ctx.stroke();

  // Horizontal crossbar stock
  ctx.beginPath();
  ctx.roundRect(-13, -11, 26, 5.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Vertical iron shank
  ctx.beginPath();
  ctx.roundRect(-3.5, -13, 7, 27, 2.5);
  ctx.fill();
  ctx.stroke();

  // Curved horned anchor flukes at bottom!
  ctx.lineWidth = 6.5;
  ctx.strokeStyle = INK;
  ctx.beginPath();
  ctx.arc(0, 2, 16, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  ctx.lineWidth = 3.8;
  ctx.strokeStyle = "#475569";
  ctx.beginPath();
  ctx.arc(0, 2, 16, 0.22 * Math.PI, 0.78 * Math.PI);
  ctx.stroke();

  // Sharp left & right triangular fluke tips!
  ctx.lineWidth = 2.3;
  ctx.strokeStyle = INK;
  ctx.fillStyle = "#64748b";
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 12, 11);
    ctx.lineTo(side * 21, 3);
    ctx.lineTo(side * 17, 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  ctx.restore();
  ctx.restore();
}

/**
 */
export function drawRobotCannon(
  ctx,
  { x, y, w = 56, h = 48, facing = -1, recoil = 0, timeSec = 0, hurtFlash = false }
) {
  ctx.save();
  const dir = facing >= 0 ? 1 : -1;
  const cx = x + w / 2;
  const baseY = y + h;

  // 1. Armored Tracked Turret Base sitting flush on platform
  ctx.fillStyle = hurtFlash ? "#ffffff" : "#334155";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - 22, baseY - 14, 44, 14, 7);
  ctx.fill();
  ctx.stroke();

  // Three metallic tread wheels
  ctx.fillStyle = "#94a3b8";
  [-13, 0, 13].forEach((wx) => {
    ctx.beginPath();
    ctx.arc(cx + wx, baseY - 7, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // 2. Recoiling Heavy Flanged Cannon Barrel!
  const kick = recoil * 7;
  const bx = cx + dir * (6 - kick);
  const by = baseY - 27;
  ctx.save();
  ctx.translate(bx, by);
  if (dir < 0) ctx.scale(-1, 1);

  const barGrad = ctx.createLinearGradient(0, -8, 0, 8);
  barGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#64748b");
  barGrad.addColorStop(0.5, hurtFlash ? "#e2e8f0" : "#1e293b");
  barGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = barGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(0, -7, 23, 14, 3);
  ctx.fill();
  ctx.stroke();

  // Flared orange-gold muzzle ring
  ctx.fillStyle = "#f97316";
  ctx.beginPath();
  ctx.roundRect(19, -9, 6, 18, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 3. Riveted Robot Turret Head & Glowing Red LED Visor!
  const headGrad = ctx.createLinearGradient(cx, y + 6, cx, baseY - 12);
  headGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#94a3b8");
  headGrad.addColorStop(1, hurtFlash ? "#cbd5e1" : "#475569");
  ctx.fillStyle = headGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(cx - 17, baseY - 38, 34, 25, [12, 12, 5, 5]);
  ctx.fill();
  ctx.stroke();

  // Blinking red robot antenna on top
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 38);
  ctx.lineTo(cx, baseY - 45);
  ctx.stroke();
  ctx.fillStyle = Math.sin(timeSec * 9) > 0 ? "#ef4444" : "#fde047";
  ctx.beginPath();
  ctx.arc(cx, baseY - 46, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Robot LED Scanner Visor facing pilot
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(cx - 11 + dir * 3, baseY - 32, 22, 9, 4);
  ctx.fill();

  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(cx + dir * 5, baseY - 27.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawRobotCannonball(ctx, { x, y, vx = -240, timeSec = 0 }) {
  ctx.save();
  const dir = vx >= 0 ? 1 : -1;

  // Sizzling spark trail behind cannonball
  ctx.fillStyle = "#fde047";
  for (let i = 1; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(
      x - dir * (7 + i * 5),
      y + Math.sin(timeSec * 36 + i) * 2.5,
      3.2 - i * 0.8,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  // Heavy dark-iron cannonball sphere
  const ballGrad = ctx.createRadialGradient(x - 3, y - 3, 1.5, x, y, 9);
  ballGrad.addColorStop(0, "#64748b");
  ballGrad.addColorStop(0.6, "#1e293b");
  ballGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = ballGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(x, y, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Glowing red robot core dot + white shine
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(x + dir * 2, y, 2.6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.arc(x - 3, y - 3, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 */
export function drawEarthMeteorIntro(
  ctx,
  { width = 960, height = 540, t = 0, pilot, stars = [], timeSec = 0 }
) {
  ctx.save();
  const exploded = t >= 1.25;

  // 1. Deep Cosmic Starfield Backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, "#020617");
  bg.addColorStop(0.55, "#0f172a");
  bg.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = "rgba(255, 255, 255, 0.85)";
  stars.forEach((s) => {
    ctx.fillRect(s.x % width, s.y % height, s.size, s.size);
  });

  // 2. Destination: Glowing Planet Zoola waiting down in the bottom-right!
  const zoolaX = 785;
  const zoolaY = 432;
  const zGlow = ctx.createRadialGradient(zoolaX, zoolaY, 18, zoolaX, zoolaY, 108);
  zGlow.addColorStop(0, "rgba(45, 212, 191, 0.45)");
  zGlow.addColorStop(1, "rgba(45, 212, 191, 0)");
  ctx.fillStyle = zGlow;
  ctx.beginPath();
  ctx.arc(zoolaX, zoolaY, 108, 0, Math.PI * 2);
  ctx.fill();

  // Planet Zoola ring + sphere
  ctx.strokeStyle = "#a78bfa";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(zoolaX, zoolaY, 92, 22, -0.22, 0, Math.PI * 2);
  ctx.stroke();

  const zGrad = ctx.createRadialGradient(zoolaX - 18, zoolaY - 18, 8, zoolaX, zoolaY, 58);
  zGrad.addColorStop(0, "#5eead4");
  zGrad.addColorStop(0.55, "#0d9488");
  zGrad.addColorStop(1, "#312e81");
  ctx.fillStyle = zGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(zoolaX, zoolaY, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.font = "900 13px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🪐 PLANET ZOOLA", zoolaX, zoolaY + 76);

  // 3. Planet Earth (Intact in Act 1, Exploding into Chunks & Shockwaves in Act 2 & 3!)
  const earthX = 255;
  const earthY = 205;
  if (!exploded) {
    // Blue ocean globe
    const eGrad = ctx.createRadialGradient(earthX - 22, earthY - 22, 10, earthX, earthY, 76);
    eGrad.addColorStop(0, "#60a5fa");
    eGrad.addColorStop(0.65, "#2563eb");
    eGrad.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = eGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(earthX, earthY, 74, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cartoon green continents
    ctx.fillStyle = "#22c55e";
    ctx.strokeStyle = "#14532d";
    ctx.lineWidth = 1.8;
    [
      [-28, -22, 26, 18, 0.3],
      [18, -10, 22, 28, -0.25],
      [-14, 24, 24, 15, 0.15],
    ].forEach(([ox, oy, rx, ry, rot]) => {
      ctx.beginPath();
      ctx.ellipse(earthX + ox, earthY + oy, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // White cloud wisps
    ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
    ctx.beginPath();
    ctx.roundRect(earthX - 42, earthY - 6, 44, 9, 5);
    ctx.roundRect(earthX + 4, earthY - 38, 38, 8, 4);
    ctx.fill();

    ctx.fillStyle = "#bae6fd";
    ctx.font = "900 13px -apple-system, BlinkMacSystemFont, sans-serif";
    ctx.fillText("🌍 EARTH", earthX, earthY + 95);

    // Blazing Giant Doomsday Meteor streaking toward Earth!
    const u = Math.min(1, t / 1.25);
    const mx = 52 + u * (earthX - 46 - 52);
    const my = 42 + u * (earthY - 34 - 42);

    // Roaring fiery meteor tail
    const tailGrad = ctx.createLinearGradient(mx, my, mx - 120, my - 95);
    tailGrad.addColorStop(0, "rgba(251, 146, 60, 0.95)");
    tailGrad.addColorStop(0.5, "rgba(239, 68, 68, 0.65)");
    tailGrad.addColorStop(1, "rgba(254, 240, 138, 0)");
    ctx.fillStyle = tailGrad;
    ctx.beginPath();
    ctx.moveTo(mx + 14, my - 18);
    ctx.lineTo(mx - 125, my - 98);
    ctx.lineTo(mx - 18, my + 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#78350f";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(mx, my, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#f97316";
    ctx.beginPath();
    ctx.arc(mx - 8, my - 6, 7, 0, Math.PI * 2);
    ctx.arc(mx + 9, my + 7, 5.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Act 2 & 3: Earth Explodes into Glowing Magma Core, Shockwave Ring & Continent Chunks!
    const boomT = t - 1.25;
    const ringR = Math.min(260, 48 + boomT * 185);
    ctx.strokeStyle = `rgba(253, 224, 71, ${Math.max(0, 1 - boomT * 0.55)})`;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(earthX, earthY, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Fiery explosion starburst at Earth's former spot
    const coreAlpha = Math.max(0.18, 1 - boomT * 0.35);
    ctx.fillStyle = `rgba(249, 115, 22, ${coreAlpha})`;
    ctx.beginPath();
    for (let k = 0; k < 16; k++) {
      const ang = (k * Math.PI) / 8 + boomT * 3;
      const r = (k % 2 === 0 ? 64 : 28) * Math.max(0.45, 1 - boomT * 0.18);
      const sx = earthX + Math.cos(ang) * r;
      const sy = earthY + Math.sin(ang) * r;
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.closePath();
    ctx.fill();

    // Flying Earth continent & rock chunks!
    for (let c = 0; c < 8; c++) {
      const ang = c * 0.78 + 0.3;
      const dist = 34 + boomT * (95 + (c % 3) * 28);
      const cx = earthX + Math.cos(ang) * dist;
      const cy = earthY + Math.sin(ang) * dist;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(boomT * (c % 2 === 0 ? 4 : -4));
      ctx.fillStyle = c % 2 === 0 ? "#22c55e" : "#3b82f6";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(-12, -9, 24, 18, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    if (boomT < 1.3) {
      ctx.font = "900 22px -apple-system, BlinkMacSystemFont, sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#fde047";
      ctx.strokeText("💥 KABOOM!! EARTH EXPLODED!", earthX + 10, earthY - 78);
      ctx.fillText("💥 KABOOM!! EARTH EXPLODED!", earthX + 10, earthY - 78);
    }
  }

  // 4. Pilot: Standing on Earth in Act 1, then tumbling ALL THE WAY across space to Planet Zoola!
  if (pilot) {
    if (!exploded) {
      drawPilotSprite(ctx, {
        x: earthX - 18,
        y: earthY - 122,
        facing: 1,
        pilot,
        jetting: false,
        walkPhase: timeSec * 5,
        scale: 1.45,
      });
    } else {
      const fallU = Math.min(1, (t - 1.25) / 2.55);
      const px = earthX + (zoolaX - 18 - earthX) * fallU;
      const py =
        earthY - 95 + (zoolaY - 38 - (earthY - 95)) * fallU - Math.sin(fallU * Math.PI) * 95;

      // Speed lines behind tumbling pilot!
      ctx.strokeStyle = "rgba(103, 232, 249, 0.7)";
      ctx.lineWidth = 2.2;
      for (let s = -1; s <= 1; s++) {
        ctx.beginPath();
        ctx.moveTo(px - 22, py + s * 10 - 12);
        ctx.lineTo(px - 54, py + s * 10 - 30);
        ctx.stroke();
      }

      ctx.save();
      ctx.translate(px + 20, py + 28);
      ctx.rotate(fallU * Math.PI * 6.5);
      drawPilotSprite(ctx, {
        x: -22,
        y: -30,
        facing: 1,
        pilot,
        jetting: false,
        walkPhase: timeSec * 10,
        scale: 1.4,
      });
      ctx.restore();
    }
  }

  // 5. Story Header & Skip Banner
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.strokeStyle = exploded ? "#fb923c" : "#38bdf8";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(70, 16, width - 140, 84, 16);
  ctx.fill();
  ctx.stroke();

  const pName = pilot ? pilot.name.toUpperCase() : "PILOT";
  ctx.fillStyle = exploded ? "#fde047" : "#67e8f9";
  ctx.font = "900 21px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(
    exploded
      ? `☄️ EARTH EXPLODED! ${pName} IS FALLING TO PLANET ZOOLA!!`
      : `🌍 ${pName} WAS CHILLING ON EARTH WHEN... WATCH OUT!!`,
    width / 2,
    50
  );

  ctx.fillStyle = "#f1f5f9";
  ctx.font = "700 14px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText(
    exploded
      ? "Tumbling all the way through space toward Planet Zoola — get your Jetpack & Laser ready!"
      : "A GIANT METEOR IS HEADING STRAIGHT FOR EARTH!",
    width / 2,
    80
  );

  ctx.fillStyle = "rgba(8, 47, 73, 0.92)";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(width / 2 - 155, 486, 310, 34, 17);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.font = "800 13.5px -apple-system, BlinkMacSystemFont, sans-serif";
  ctx.fillText("Press SPACE or ENTER to Land on Zoola!", width / 2, 508);

  ctx.restore();
}

/**
 */
export function drawSkyFallArrival(
  ctx,
  { x, y, w = 108, h = 76, groundY = 460, pilotInside = null, bannerText, timeSec = 0 }
) {
  ctx.save();
  const craterCx = x + w * 0.55;

  // Always draw the smoking cartoon Sky-Fall Impact Crater once pilot reaches ground (or when parked)
  if (!pilotInside || y + h >= groundY - 24) {
    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(craterCx, groundY + 2, 44, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing cyan-amber impact rim stones
    ctx.fillStyle = "#334155";
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    [-38, -22, 22, 38].forEach((ox, idx) => {
      ctx.beginPath();
      ctx.roundRect(craterCx + ox - 7, groundY - 7 - (idx % 2) * 3, 14, 9, 3);
      ctx.fill();
      ctx.stroke();
    });

    // Gentle rising impact smoke wisps
    for (let i = 0; i < 2; i++) {
      const u = (timeSec * 1.3 + i * 0.5) % 1;
      ctx.fillStyle = `rgba(203, 213, 225, ${(1 - u) * 0.48})`;
      ctx.beginPath();
      ctx.arc(
        craterCx - 8 + i * 16 + Math.sin(timeSec * 4 + i) * 4,
        groundY - 8 - u * 26,
        4 + u * 5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // Falling Pilot plummeting straight down out of the sky!
  if (pilotInside) {
    const px = craterCx;
    const py = y + h * 0.5;

    // Fiery re-entry & sky-fall speed lines above pilot!
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";
    [-16, 0, 16].forEach((ox, idx) => {
      ctx.beginPath();
      ctx.moveTo(px + ox, py - 24);
      ctx.lineTo(px + ox, py - 68 - (idx === 1 ? 16 : 0));
      ctx.stroke();
    });

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(timeSec * 12);
    drawPilotSprite(ctx, {
      x: -16,
      y: -22,
      w: 32,
      h: 44,
      facing: 1,
      pilot: pilotInside,
      jetting: false,
      walkPhase: timeSec * 12,
      scale: 1.15,
    });
    ctx.restore();
  }

  if (bannerText) {
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    const tw = ctx.measureText(bannerText).width + 20;
    const bx = craterCx - tw / 2;
    const by = (pilotInside ? Math.max(24, y - 16) : groundY - 42);
    ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 21, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.fillText(bannerText, craterCx, by + 14.5);
  }

  ctx.restore();
}

/**
 */
export function drawDooshaBackdrop(ctx, { width = 960, height = 540, cameraX = 0, timeSec = 0 }) {
  ctx.save();

  // Shimmering Rainbow-Gold Cosmic Aurora Ribbons across the sky!
  const auroraColors = [
    "rgba(45, 212, 191, 0.18)",
    "rgba(168, 85, 247, 0.18)",
    "rgba(250, 204, 21, 0.14)",
  ];
  auroraColors.forEach((col, aIdx) => {
    ctx.strokeStyle = col;
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let sx = -40; sx <= width + 40; sx += 60) {
      const sy =
        95 +
        aIdx * 34 +
        Math.sin((sx + cameraX * 0.12) * 0.009 + timeSec * 1.6 + aIdx) * 24;
      if (sx === -40) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  });

  // Twin Ringed Planet Doosha Moons
  const moonX = width - 150 - ((cameraX * 0.04) % 180);
  ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(moonX, 92, 54, 14, -0.25, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(244, 114, 182, 0.65)";
  ctx.beginPath();
  ctx.arc(moonX, 92, 28, 0, Math.PI * 2);
  ctx.fill();

  // Everything-Horizon Silhouettes: Volcanoes (Zoola) + Crystal Spires (Shelin) + Windmills (Micross) + Sky-Towers (Skyshymy)!
  const span = width + 320;
  for (let i = 0; i < 8; i++) {
    const hx = (((i * 165 - cameraX * 0.22) % span) + span) % span - 160;
    const kind = i % 4;
    if (kind === 0) {
      // Volcano silhouette
      ctx.fillStyle = "rgba(30, 27, 75, 0.65)";
      ctx.beginPath();
      ctx.moveTo(hx, height);
      ctx.lineTo(hx + 38, height - 118);
      ctx.lineTo(hx + 66, height - 118);
      ctx.lineTo(hx + 104, height);
      ctx.closePath();
      ctx.fill();
    } else if (kind === 1) {
      // Floating Sky-Tower island
      const ty = 215 + (i % 2) * 32;
      ctx.fillStyle = "rgba(15, 23, 42, 0.62)";
      ctx.fillRect(hx + 18, ty - 72, 34, 72);
      ctx.fillStyle = "rgba(250, 204, 21, 0.55)";
      for (let wy = ty - 62; wy < ty - 10; wy += 14) {
        ctx.fillRect(hx + 25, wy, 7, 6);
        ctx.fillRect(hx + 38, wy, 7, 6);
      }
      ctx.fillStyle = "rgba(56, 189, 248, 0.35)";
      ctx.beginPath();
      ctx.arc(hx + 35, ty, 28, 0, Math.PI);
      ctx.fill();
    } else if (kind === 2) {
      // Spinning Micross Windmill
      const wx = hx + 44;
      const wy = height - 135;
      ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(wx, height);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(timeSec * 2.4 + i);
      ctx.strokeStyle = "rgba(103, 232, 249, 0.5)";
      ctx.lineWidth = 3;
      for (let b = 0; b < 3; b++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -34);
        ctx.stroke();
      }
      ctx.restore();
    } else {
      // Shelin Crystal Spire
      ctx.fillStyle = "rgba(88, 28, 135, 0.55)";
      ctx.beginPath();
      ctx.moveTo(hx + 16, height);
      ctx.lineTo(hx + 46, height - 132);
      ctx.lineTo(hx + 76, height);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawDooshaStarOrb(ctx, { x, y, w = 26, h = 26, timeSec = 0 }) {
  ctx.save();
  const bob = Math.sin(timeSec * 5.8 + x * 0.02) * 3.5;
  const cx = x + w / 2;
  const cy = y + h / 2 + bob;

  ctx.fillStyle = "rgba(250, 204, 21, 0.3)";
  ctx.beginPath();
  ctx.arc(cx, cy, 16, 0, Math.PI * 2);
  ctx.fill();

  // Orbiting rainbow ring
  ctx.strokeStyle = "#38bdf8";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 14, 5.5, timeSec * 3.2, 0, Math.PI * 2);
  ctx.stroke();

  // 6-pointed Golden-Magenta Doosha Super Star
  ctx.fillStyle = "#fde047";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6 - Math.PI / 2;
    const r = i % 2 === 0 ? 12 : 5.5;
    const sx = cx + Math.cos(ang) * r;
    const sy = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.arc(cx, cy, 3.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawDooshaCruiser(
  ctx,
  {
    x,
    y,
    w = 112,
    h = 68,
    pilotInside = null,
    driveOffsetX = 0,
    isDriving = false,
    bannerText,
    timeSec = 0,
  }
) {
  ctx.save();
  const rx = x + driveOffsetX;
  const bob = Math.sin(timeSec * 6.5) * 2.5;
  const hy = y + bob;

  // Twin Rainbow Booster Flames at rear!
  const flameLen = isDriving ? 26 + Math.sin(timeSec * 42) * 8 : 11 + Math.sin(timeSec * 20) * 3;
  ctx.fillStyle = "#f43f5e";
  ctx.beginPath();
  ctx.moveTo(rx + 8, hy + 28);
  ctx.lineTo(rx - flameLen, hy + 35);
  ctx.lineTo(rx + 8, hy + 42);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#fde047";
  ctx.beginPath();
  ctx.moveTo(rx + 8, hy + 31);
  ctx.lineTo(rx - flameLen * 0.62, hy + 35);
  ctx.lineTo(rx + 8, hy + 39);
  ctx.closePath();
  ctx.fill();

  // Pilot waving inside Bubble Cockpit
  if (pilotInside) {
    drawPilotSprite(ctx, {
      x: rx + 42,
      y: hy + 4,
      w: 28,
      h: 38,
      facing: 1,
      pilot: pilotInside,
      jetting: false,
      scale: 0.85,
    });
  }

  // Translucent Gold-Cyan Bubble Canopy
  ctx.fillStyle = "rgba(186, 230, 253, 0.5)";
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(rx + 28, hy + 30);
  ctx.quadraticCurveTo(rx + 56, hy + 2, rx + 84, hy + 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek Golden-Violet Doosha Super-Cruiser Hull
  const hullGrad = ctx.createLinearGradient(rx, hy + 26, rx + w, hy + 50);
  hullGrad.addColorStop(0, "#facc15");
  hullGrad.addColorStop(0.5, "#ec4899");
  hullGrad.addColorStop(1, "#6366f1");
  ctx.fillStyle = hullGrad;
  ctx.beginPath();
  ctx.roundRect(rx + 8, hy + 28, w - 12, 22, [10, 18, 10, 10]);
  ctx.fill();
  ctx.stroke();

  // Glowing Hover-Pods underneath
  [rx + 28, rx + w - 28].forEach((px) => {
    ctx.fillStyle = "#38bdf8";
    ctx.beginPath();
    ctx.ellipse(px, hy + 53, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  const label =
    bannerText !== undefined
      ? bannerText
      : !pilotInside
        ? "🌌 DOOSHA CRUISER!"
        : null;
  if (label) {
    ctx.font = "800 11.5px -apple-system, BlinkMacSystemFont, sans-serif";
    const tw = ctx.measureText(label).width + 20;
    const bx = rx + w / 2 - tw / 2;
    const by = hy - 20;
    ctx.fillStyle = "rgba(30, 27, 75, 0.94)";
    ctx.strokeStyle = "#fde047";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 21, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    ctx.textAlign = "center";
    ctx.fillText(label, rx + w / 2, by + 14.5);
  }

  ctx.restore();
}

export function drawDooshadonBoss(
  ctx,
  {
    x,
    y,
    w = 186,
    h = 170,
    facing = -1,
    aiCallout = null,
    timeSec = 0,
    hurtFlash = false,
    jumpState = "PATROL",
  }
) {
  ctx.save();
  const dir = facing >= 0 ? 1 : -1;
  const cx = x + w / 2;
  const squash = jumpState === "CROUCH" ? 10 : 0;
  const cy = y + h / 2 + 6 + squash * 0.4;
  const flap = Math.sin(timeSec * 9.5) * 10;

  // 1. Twin Cosmic Dragon-Titan Wings (fusing Skytitan + Magma-Wing!)
  [-1, 1].forEach((side) => {
    const wGrad = ctx.createLinearGradient(cx, cy - 25, cx + side * 94, cy - 45 + flap);
    wGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#a855f7");
    wGrad.addColorStop(0.55, hurtFlash ? "#fde68a" : "#ec4899");
    wGrad.addColorStop(1, "#fde047");
    ctx.fillStyle = wGrad;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + side * 34, cy - 18);
    ctx.lineTo(cx + side * 92, cy - 46 + flap);
    ctx.lineTo(cx + side * 78, cy + 4 + flap * 0.6);
    ctx.lineTo(cx + side * 88, cy + 26 + flap * 0.4);
    ctx.lineTo(cx + side * 36, cy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // 2. Whipping Storm Tentacles underneath (fusing Tornadex!)
  ctx.strokeStyle = "#22d3ee";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  [-32, -12, 12, 32].forEach((ox, idx) => {
    const sway = Math.sin(timeSec * 8 + idx * 1.4) * 10;
    ctx.beginPath();
    ctx.moveTo(cx + ox, cy + 38);
    ctx.quadraticCurveTo(cx + ox + sway, cy + 58, cx + ox - sway * 0.6, cy + 74);
    ctx.stroke();
  });

  // 3. Armored Golden-Violet Emperor Body
  const bodyGrad = ctx.createRadialGradient(cx - 12, cy - 16, 12, cx, cy, 58);
  bodyGrad.addColorStop(0, hurtFlash ? "#ffffff" : "#38bdf8");
  bodyGrad.addColorStop(0.55, hurtFlash ? "#e2e8f0" : "#7c3aed");
  bodyGrad.addColorStop(1, "#312e81");
  ctx.fillStyle = bodyGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 54, 46 - squash * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 4. Golden 3-Spire Emperor Crown + Kaligater Eye-Stalks!
  ctx.fillStyle = "#facc15";
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 40);
  ctx.lineTo(cx - 22, cy - 66);
  ctx.lineTo(cx - 8, cy - 48);
  ctx.lineTo(cx, cy - 72);
  ctx.lineTo(cx + 8, cy - 48);
  ctx.lineTo(cx + 22, cy - 66);
  ctx.lineTo(cx + 28, cy - 40);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5. Five Fierce Glowing Eyes + Snoolo Fang Grin!
  [
    [-26, -10, 8],
    [-12, -20, 8.5],
    [0, -12, 10],
    [12, -20, 8.5],
    [26, -10, 8],
  ].forEach(([ox, oy, r]) => {
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(cx + ox + dir * 3, cy + oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.arc(cx + ox + dir * 5, cy + oy, r * 0.45, 0, Math.PI * 2);
    ctx.fill();
  });

  // Fang-lined roar mouth
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.roundRect(cx - 26 + dir * 4, cy + 8, 52, 20, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  for (let f = -18; f <= 18; f += 12) {
    ctx.beginPath();
    ctx.moveTo(cx + f + dir * 4 - 4, cy + 8);
    ctx.lineTo(cx + f + dir * 4, cy + 18);
    ctx.lineTo(cx + f + dir * 4 + 4, cy + 8);
    ctx.closePath();
    ctx.fill();
  }

  // Boss Nameplate + AI Callout
  const banner = aiCallout || "👑 EMPEROR DOOSHADON";
  ctx.font = "900 12px -apple-system, BlinkMacSystemFont, sans-serif";
  const tw = ctx.measureText(banner).width + 22;
  ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
  ctx.strokeStyle = "#fde047";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cx - tw / 2, y - 22, tw, 22, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fef08a";
  ctx.textAlign = "center";
  ctx.fillText(banner, cx, y - 7);

  ctx.restore();
}
