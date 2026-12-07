// The Lantern Before Dawn — painted scenes and hotspot definitions.
// Every backdrop is drawn with canvas vector shapes and gradients: no images,
// no external files. Canvas space is 960 x 540 in all three rooms.

export const W = 960;
export const H = 540;

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wood(ctx, x, y, w, h, base, dark) {
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, base);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(x, y + (h / 5) * i);
    ctx.lineTo(x + w, y + (h / 5) * i);
    ctx.stroke();
  }
}

function star(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

// ---- Sable, the player character -------------------------------------------
export function drawSable(ctx, x, feetY, walking, t, facing = 1) {
  const bob = walking ? Math.sin(t / 90) * 2 : Math.sin(t / 700) * 0.8;
  const y = feetY + bob * 0.3;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // dress (teal apron dress)
  const dress = ctx.createLinearGradient(0, -58, 0, 0);
  dress.addColorStop(0, '#2f7f7a');
  dress.addColorStop(1, '#1d4f4c');
  ctx.fillStyle = dress;
  ctx.beginPath();
  ctx.moveTo(-8, -58);
  ctx.quadraticCurveTo(-20, -20, -26, 0);
  ctx.lineTo(26, 0);
  ctx.quadraticCurveTo(20, -20, 8, -58);
  ctx.closePath();
  ctx.fill();
  // apron
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath();
  ctx.moveTo(-6, -52);
  ctx.lineTo(6, -52);
  ctx.lineTo(10, -8);
  ctx.lineTo(-10, -8);
  ctx.closePath();
  ctx.fill();
  // arms
  ctx.strokeStyle = '#e8b98d';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  const swing = walking ? Math.sin(t / 90) * 5 : 0;
  ctx.beginPath();
  ctx.moveTo(-7, -50);
  ctx.lineTo(-14, -30 + swing);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(7, -50);
  ctx.lineTo(14, -30 - swing);
  ctx.stroke();
  // head + hair bun
  ctx.fillStyle = '#e8b98d';
  ctx.beginPath();
  ctx.arc(0, -70, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(0, -74, 13, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -86, 6, 0, Math.PI * 2);
  ctx.fill();
  // hair ribbon
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(-8, -84, 16, 3);
  // eyes
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(-4.5, -70, 1.6, 0, Math.PI * 2);
  ctx.arc(4.5, -70, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // feet
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(-12, -3, 10, 4);
  ctx.fillRect(2, -3, 10, 4);
  ctx.restore();
}

// ---- Tea house --------------------------------------------------------------
function paintTeahouse(ctx, s, t) {
  // wall + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 380);
  wall.addColorStop(0, '#5a3a52');
  wall.addColorStop(1, '#3c2438');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 380);
  wood(ctx, 0, 380, W, 160, '#6d4a2f', '#4a2f1c');
  // window with dusk sky
  ctx.fillStyle = '#2b1a33';
  rr(ctx, 380, 60, 200, 150, 8);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, 66, 0, 204);
  sky.addColorStop(0, '#2c2140');
  sky.addColorStop(0.6, '#7a4a6b');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.fillRect(388, 68, 184, 134);
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(520, 180, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1a33';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(480, 68);
  ctx.lineTo(480, 202);
  ctx.moveTo(388, 135);
  ctx.lineTo(572, 135);
  ctx.stroke();
  // hanging paper lanterns
  for (const [lx, ly, c] of [[350, 40, '#e07856'], [660, 34, '#e0a44e']]) {
    ctx.strokeStyle = '#1d1408';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(lx, 0);
    ctx.lineTo(lx, ly);
    ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(lx, ly + 22, 16, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,233,176,0.85)';
    ctx.beginPath();
    ctx.ellipse(lx, ly + 22, 9, 15, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // cupboard (left)
  wood(ctx, 48, 140, 140, 210, '#7a5230', '#54371d');
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 140, 140, 210);
  ctx.beginPath();
  ctx.moveTo(118, 140);
  ctx.lineTo(118, 350);
  ctx.stroke();
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(108, 250, 5, 0, Math.PI * 2);
  ctx.arc(128, 250, 5, 0, Math.PI * 2);
  ctx.fill();
  if (!s.flags.keyTaken) {
    // brass key glinting on the cupboard's open shelf edge
    ctx.fillStyle = '#ffd98a';
    star(ctx, 118, 190, 7, 0.6 + 0.4 * Math.sin(t / 300));
  }
  // shelf with jars (right)
  wood(ctx, 640, 96, 220, 14, '#7a5230', '#54371d');
  wood(ctx, 640, 150, 220, 14, '#7a5230', '#54371d');
  const jarCols = ['#b8d8c8', '#d8b8a8', '#c8b8d8'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = jarCols[i];
    rr(ctx, 660 + i * 62, 66 - (i === 1 ? 8 : 0), 34, 30, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.fillRect(664 + i * 62, 70 - (i === 1 ? 8 : 0), 5, 22);
  }
  if (!s.flags.jarTaken) {
    ctx.fillStyle = '#e8f3ee';
    rr(ctx, 846, 122, 26, 28, 5);
    ctx.fill();
    ctx.fillStyle = '#8a6a3a';
    ctx.fillRect(850, 118, 18, 6);
  }
  // portrait of Elder Bram (on the free wall between cupboard and window)
  ctx.fillStyle = '#c9a35f';
  ctx.fillRect(226, 36, 104, 124);
  ctx.fillStyle = '#3a2c4a';
  ctx.fillRect(232, 42, 92, 112);
  ctx.fillStyle = '#e8d8b8';
  ctx.beginPath();
  ctx.arc(278, 88, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e8e8';
  ctx.beginPath();
  ctx.moveTo(258, 154);
  ctx.quadraticCurveTo(278, 112, 298, 154);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  ctx.font = '11px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('Elder Bram', 278, 172);
  // low table with the silver teapot
  wood(ctx, 300, 330, 220, 16, '#8a5f36', '#5f3f20');
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(312, 346, 10, 60);
  ctx.fillRect(498, 346, 10, 60);
  // silver teapot
  const silver = ctx.createLinearGradient(350, 300, 410, 330);
  silver.addColorStop(0, '#e8e8ec');
  silver.addColorStop(1, '#9a9aa2');
  ctx.fillStyle = silver;
  ctx.beginPath();
  ctx.ellipse(382, 312, 30, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(352, 306);
  ctx.quadraticCurveTo(330, 300, 336, 318);
  ctx.strokeStyle = '#c8c8ce';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(382, 292, 8, 0, Math.PI * 2);
  ctx.fillStyle = silver;
  ctx.fill();
  // tea cups
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(430, 316, 22, 12);
  ctx.fillStyle = '#2f7f7a';
  ctx.fillRect(462, 316, 22, 12);
  // rug + sleeping cat
  ctx.fillStyle = '#7a3a4a';
  rr(ctx, 360, 420, 240, 84, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  rr(ctx, 372, 430, 216, 64, 8);
  ctx.stroke();
  // cat (orange tabby, curled)
  ctx.fillStyle = '#d88a3a';
  ctx.beginPath();
  ctx.ellipse(460, 462, 52, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(508, 452, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(496, 440);
  ctx.lineTo(500, 428);
  ctx.lineTo(506, 440);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(512, 440);
  ctx.lineTo(516, 428);
  ctx.lineTo(520, 440);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#a86428';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(430, 448);
  ctx.quadraticCurveTo(400, 440, 392, 462);
  ctx.stroke();
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.arc(514, 452, 2, 0, Math.PI * 2);
  ctx.fill();
  // door to the garden (right)
  wood(ctx, 852, 196, 84, 254, '#6d4a2f', '#452a16');
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(852, 196, 84, 254);
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(866, 330, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.font = '13px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('garden →', 894, 186);
}

// ---- Garden -----------------------------------------------------------------
const FIREFLIES = [
  [130, 110], [180, 90], [230, 130], [160, 160], [270, 100], [210, 170], [300, 140], [140, 200],
];

function paintGarden(ctx, s, t) {
  const dawn = s.dawn;
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, mix('#1d1830', '#7a9ac8', dawn));
  sky.addColorStop(0.55, mix('#4a2c55', '#c8a878', dawn));
  sky.addColorStop(1, mix('#c86a3e', '#ffd98a', dawn));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, 360);
  if (dawn < 0.7) {
    for (let i = 0; i < 40; i++) {
      const sx = (i * 173) % W;
      const sy = (i * 97) % 200 + 10;
      star(ctx, sx, sy, 1.6, (0.35 + 0.3 * Math.sin(t / 500 + i)) * (1 - dawn));
    }
  }
  // low sun / moon
  ctx.fillStyle = dawn > 0.5 ? '#fff2c8' : '#f3e9d2';
  ctx.beginPath();
  ctx.arc(820, 90 + dawn * 30, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,242,200,0.25)';
  ctx.beginPath();
  ctx.arc(820, 90 + dawn * 30, 44, 0, Math.PI * 2);
  ctx.fill();
  // distant hills + roofs
  ctx.fillStyle = mix('#241a33', '#5a6a55', dawn);
  ctx.beginPath();
  ctx.moveTo(0, 360);
  ctx.quadraticCurveTo(240, 260, 480, 340);
  ctx.quadraticCurveTo(720, 300, 960, 350);
  ctx.lineTo(960, 360);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = mix('#2e2138', '#6a4a3a', dawn);
  for (const [rx, rw] of [[60, 120], [700, 150]]) {
    ctx.beginPath();
    ctx.moveTo(rx, 360);
    ctx.lineTo(rx + rw / 2, 300);
    ctx.lineTo(rx + rw, 360);
    ctx.closePath();
    ctx.fill();
  }
  // ground
  const ground = ctx.createLinearGradient(0, 350, 0, 540);
  ground.addColorStop(0, mix('#3a2c4a', '#8a7a55', dawn));
  ground.addColorStop(1, mix('#241a2e', '#5a4a30', dawn));
  ctx.fillStyle = ground;
  ctx.fillRect(0, 350, W, 190);
  // stone path
  ctx.fillStyle = 'rgba(200,180,150,0.35)';
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(480, 380 + i * 26, 46 - i * 2, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // firefly bush (left)
  ctx.fillStyle = mix('#1d3a24', '#3a5a30', dawn);
  ctx.beginPath();
  ctx.arc(200, 200, 110, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(280, 230, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = mix('#24482c', '#4a6a38', dawn);
  ctx.beginPath();
  ctx.arc(170, 170, 60, 0, Math.PI * 2);
  ctx.fill();
  // fireflies (fewer once caught)
  const remaining = s.flags.fireflyCaught ? 2 : FIREFLIES.length;
  for (let i = 0; i < remaining; i++) {
    const [fx, fy] = FIREFLIES[i];
    const bx = fx + Math.sin(t / 600 + i * 1.7) * 10;
    const by = fy + Math.cos(t / 750 + i * 2.3) * 8;
    const glow = 0.5 + 0.5 * Math.sin(t / 240 + i * 2.1);
    ctx.fillStyle = `rgba(255, 240, 140, ${0.25 + glow * 0.4})`;
    ctx.beginPath();
    ctx.arc(bx, by, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff08c';
    ctx.beginPath();
    ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // the festival lantern post (centre)
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(458, 180, 14, 220);
  ctx.fillRect(420, 180, 90, 10);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(465, 190);
  ctx.lineTo(465, 210);
  ctx.stroke();
  // lantern body
  const lit = s.flags.lanternLit;
  const glowR = lit ? 150 + Math.sin(t / 300) * 12 : 0;
  if (lit) {
    const glow = ctx.createRadialGradient(465, 240, 10, 465, 240, glowR);
    glow.addColorStop(0, 'rgba(255, 200, 90, 0.55)');
    glow.addColorStop(1, 'rgba(255, 200, 90, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(465, 240, glowR, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lit ? '#ffb84e' : '#7a6a55';
  ctx.beginPath();
  ctx.moveTo(445, 210);
  ctx.lineTo(485, 210);
  ctx.lineTo(478, 268);
  ctx.lineTo(452, 268);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(443, 206, 44, 6);
  ctx.fillRect(450, 268, 30, 6);
  if (lit) {
    ctx.fillStyle = '#fff2c8';
    ctx.beginPath();
    ctx.ellipse(465, 240, 10, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (s.flags.wickPlaced) {
    ctx.fillStyle = '#e8d8b8';
    ctx.fillRect(461, 226, 8, 20);
  }
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.font = '13px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(lit ? 'the festival lantern' : 'the dark lantern', 465, 300);
  // stone well (right)
  ctx.fillStyle = '#5a5a60';
  ctx.beginPath();
  ctx.arc(718, 380, 62, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#3a3a40';
  ctx.beginPath();
  ctx.arc(718, 380, 46, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(668, 300, 10, 84);
  ctx.fillRect(758, 300, 10, 84);
  ctx.fillStyle = '#8a5f36';
  ctx.beginPath();
  ctx.moveTo(650, 306);
  ctx.lineTo(718, 272);
  ctx.lineTo(786, 306);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(718, 290);
  ctx.lineTo(718, 340);
  ctx.stroke();
  // doors
  wood(ctx, 24, 200, 80, 240, '#6d4a2f', '#452a16');
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 200, 80, 240);
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.font = '13px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('← tea house', 64, 190);
  wood(ctx, 856, 200, 80, 240, '#6d4a2f', '#452a16');
  ctx.strokeRect(856, 200, 80, 240);
  ctx.fillText('workshop →', 896, 190);
}

function mix(a, b, f) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// ---- Tinker's workshop --------------------------------------------------------
function paintWorkshop(ctx, s, t) {
  const wall = ctx.createLinearGradient(0, 0, 0, 380);
  wall.addColorStop(0, '#4a3430');
  wall.addColorStop(1, '#33201e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, W, 380);
  wood(ctx, 0, 380, W, 160, '#5f3f26', '#3e2812');
  // window
  ctx.fillStyle = '#241a2e';
  rr(ctx, 640, 70, 180, 130, 8);
  ctx.fill();
  const sky = ctx.createLinearGradient(0, 76, 0, 194);
  sky.addColorStop(0, '#2c2140');
  sky.addColorStop(1, '#c86a3e');
  ctx.fillStyle = sky;
  ctx.fillRect(648, 78, 164, 114);
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath();
  ctx.arc(780, 100, 12, 0, Math.PI * 2);
  ctx.fill();
  // the big wall clock
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(480, 140, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  ctx.beginPath();
  ctx.arc(480, 140, 64, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a12';
  ctx.font = 'bold 13px Georgia';
  ctx.textAlign = 'center';
  for (let h = 1; h <= 12; h++) {
    const a = (h / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(h), 480 + Math.cos(a) * 50, 144 + Math.sin(a) * 50);
  }
  const ha = ((s.clock.hour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (s.clock.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(480, 140);
  ctx.lineTo(480 + Math.cos(ha) * 34, 140 + Math.sin(ha) * 34);
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(480, 140);
  ctx.lineTo(480 + Math.cos(ma) * 50, 140 + Math.sin(ma) * 50);
  ctx.stroke();
  ctx.fillStyle = '#c94f5e';
  ctx.beginPath();
  ctx.arc(480, 140, 5, 0, Math.PI * 2);
  ctx.fill();
  // wall safe (appears solved)
  if (s.flags.clockSolved) {
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(560, 220, 90, 110);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '12px Georgia';
    ctx.fillText('open!', 605, 280);
  } else {
    ctx.fillStyle = '#2e2e34';
    ctx.fillRect(560, 220, 90, 110);
    ctx.strokeStyle = '#c9a35f';
    ctx.lineWidth = 2;
    ctx.strokeRect(560, 220, 90, 110);
    ctx.fillStyle = '#c9a35f';
    ctx.beginPath();
    ctx.arc(605, 275, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  // drawer cabinet (left)
  wood(ctx, 96, 280, 190, 130, '#7a5230', '#54371d');
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(96, 280, 190, 130);
  ctx.beginPath();
  ctx.moveTo(96, 345);
  ctx.lineTo(286, 345);
  ctx.stroke();
  ctx.fillStyle = '#c9a35f';
  ctx.beginPath();
  ctx.arc(191, 312, 6, 0, Math.PI * 2);
  ctx.arc(191, 377, 6, 0, Math.PI * 2);
  ctx.fill();
  if (s.flags.drawerUnlocked && !s.flags.matchesTaken) {
    ctx.fillStyle = '#ffd98a';
    star(ctx, 191, 312, 7, 0.6 + 0.4 * Math.sin(t / 300));
  }
  // workbench (right) with tools
  wood(ctx, 600, 330, 300, 22, '#8a5f36', '#5f3f20');
  ctx.fillStyle = '#4a2f1c';
  ctx.fillRect(616, 352, 12, 70);
  ctx.fillRect(872, 352, 12, 70);
  // gears, hammer, oil can
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(660, 312, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(700, 316, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#8a8a92';
  ctx.beginPath();
  ctx.moveTo(760, 330);
  ctx.lineTo(790, 300);
  ctx.stroke();
  ctx.fillStyle = '#8a8a92';
  ctx.fillRect(786, 292, 18, 12);
  ctx.fillStyle = '#2f7f7a';
  rr(ctx, 820, 300, 34, 30, 5);
  ctx.fill();
  // hanging tools on the wall
  ctx.strokeStyle = '#c9a35f';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const tx = 340 + i * 0;
    void tx;
  }
  // door back to garden
  wood(ctx, 24, 200, 80, 240, '#6d4a2f', '#452a16');
  ctx.strokeStyle = '#2e1c0e';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 200, 80, 240);
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.font = '13px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('← garden', 64, 190);
}

// ---- Hotspots -----------------------------------------------------------------
// rect: canvas coords. mx/my: sparkle marker. nav: changes room.
export const HOTSPOTS = {
  teahouse: [
    { id: 'cupboard', label: 'the cupboard', rect: [48, 140, 140, 210], mx: 118, my: 190 },
    // Portrait first: it hangs on the wall above the shelf, so its lower edge
    // overlaps the shelf's rect — the portrait must win the click there.
    { id: 'portrait', label: "Elder Bram's portrait", rect: [226, 36, 104, 124], mx: 278, my: 98 },
    { id: 'shelf', label: 'the shelf of jars', rect: [640, 96, 220, 96], mx: 859, my: 136 },
    { id: 'cat', label: 'Miso the cat', rect: [400, 428, 120, 64], mx: 460, my: 446 },
    { id: 'teapot', label: 'the silver teapot', rect: [330, 296, 120, 64], mx: 382, my: 306 },
    { id: 'doorGarden', label: 'the garden door', rect: [852, 196, 84, 254], mx: 894, my: 320, nav: 'garden' },
  ],
  garden: [
    { id: 'fireflies', label: 'the fireflies', rect: [96, 80, 240, 130], mx: 200, my: 140 },
    { id: 'lantern', label: 'the festival lantern', rect: [410, 96, 110, 250], mx: 465, my: 240 },
    { id: 'well', label: 'the old well', rect: [648, 300, 140, 150], mx: 718, my: 330 },
    { id: 'doorTeahouse', label: 'the tea house door', rect: [24, 200, 80, 240], mx: 64, my: 320, nav: 'teahouse' },
    { id: 'gate', label: 'the workshop gate', rect: [856, 200, 80, 240], mx: 896, my: 320, nav: 'workshop' },
  ],
  workshop: [
    { id: 'drawer', label: "the tinker's drawer", rect: [96, 280, 190, 130], mx: 191, my: 312 },
    { id: 'clock', label: "the tinker's clock", rect: [410, 64, 140, 150], mx: 480, my: 140 },
    { id: 'workbench', label: 'the workbench', rect: [600, 300, 300, 130], mx: 740, my: 320 },
    { id: 'doorGarden', label: 'the garden door', rect: [24, 200, 80, 240], mx: 64, my: 320, nav: 'garden' },
  ],
};

export const PAINTERS = { teahouse: paintTeahouse, garden: paintGarden, workshop: paintWorkshop };

export function hotspotAt(room, x, y) {
  for (const h of HOTSPOTS[room]) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

export function drawHotspotGlints(ctx, room, hoverId, t) {
  for (const h of HOTSPOTS[room]) {
    const isHover = h.id === hoverId;
    const pulse = 0.45 + 0.35 * Math.sin(t / 350 + h.mx);
    star(ctx, h.mx, h.my, isHover ? 10 : 6, isHover ? 0.95 : pulse);
    if (isHover) {
      const [hx, hy, hw, hh] = h.rect;
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,138,0.9)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 6]);
      rr(ctx, hx - 4, hy - 4, hw + 8, hh + 8, 10);
      ctx.stroke();
      ctx.restore();
    }
  }
}
