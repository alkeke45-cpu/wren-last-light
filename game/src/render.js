// All drawing: the painted lamp room, Wren, the gull, the hotspots, the dialogue bar,
// the inventory strip, the HUD, the title screen and the win screen. Everything is
// drawn in code on one canvas — no images, no assets. The scene is a fixed 1280x720
// logical area, scaled to the window by main.js.
import { FIELD, PALETTE, FONT, UI_FONT, HOTSPOTS } from './config.js';
import { SCREEN_TITLE, SCREEN_WIN, ITEM_OIL, ITEM_KEY } from './world.js';

export const TITLE_BEGIN = { x: 490, y: 478, w: 300, h: 64 };
export const WIN_AGAIN = { x: 490, y: 516, w: 300, h: 64 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function sparkle(ctx, x, y, r, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

// --- the room ---

function drawWall(ctx, s, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.wallLight);
  g.addColorStop(0.55, PALETTE.wall);
  g.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 560);
  // Stone courses.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 556; y += 62) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(FIELD.width, y);
    ctx.stroke();
  }
  for (let y = 40; y < 556; y += 62) {
    for (let x = ((y / 62) % 2) * 90; x < FIELD.width; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 62);
      ctx.stroke();
    }
  }
  // Warm wash from the lamp, even unlit: the room remembers light.
  const warm = ctx.createRadialGradient(640, 260, 40, 640, 260, 520);
  warm.addColorStop(0, s.lampLit ? 'rgba(255,190,90,0.34)' : s.powerOn ? 'rgba(255,190,90,0.13)' : 'rgba(255,190,90,0.05)');
  warm.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = warm;
  ctx.fillRect(0, 0, FIELD.width, 560);
  // Dust motes drifting in the lamplight.
  ctx.fillStyle = 'rgba(255,230,170,0.5)';
  for (const m of s.motes) {
    const y = m.y + Math.sin(time / 1000 * 0.4 + m.p) * 8;
    ctx.globalAlpha = 0.25 + 0.25 * Math.sin(time / 700 + m.p);
    ctx.beginPath();
    ctx.arc(m.x, y, m.r, 0, 6.29);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloor(ctx) {
  const g = ctx.createLinearGradient(0, 556, 0, 648);
  g.addColorStop(0, PALETTE.floor);
  g.addColorStop(1, PALETTE.floorDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 556, FIELD.width, 92);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x < FIELD.width; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 556);
    ctx.lineTo(x - 24, 648);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 556);
  ctx.lineTo(FIELD.width, 556);
  ctx.stroke();
  // Rug under the lamp.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath();
  ctx.ellipse(640, 606, 250, 30, 0, 0, 6.29);
  ctx.fill();
  ctx.strokeStyle = PALETTE.rugGold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 606, 228, 24, 0, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(640, 606, 120, 13, 0, 0, 6.29);
  ctx.stroke();
}

function drawWindow(ctx, s, time) {
  const r = HOTSPOTS.window;
  // Arch frame.
  ctx.fillStyle = PALETTE.wood;
  ctx.beginPath();
  ctx.moveTo(r.x - 10, r.y + r.h);
  ctx.lineTo(r.x - 10, r.y + 60);
  ctx.quadraticCurveTo(r.x + r.w / 2, r.y - 46, r.x + r.w + 10, r.y + 60);
  ctx.lineTo(r.x + r.w + 10, r.y + r.h);
  ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.lineTo(r.x + r.w, r.y + 66);
  ctx.quadraticCurveTo(r.x + r.w / 2, r.y - 26, r.x, r.y + 66);
  ctx.lineTo(r.x, r.y + r.h);
  ctx.closePath();
  ctx.fill();
  // Night sea.
  const sea = ctx.createLinearGradient(0, r.y, 0, r.y + r.h);
  sea.addColorStop(0, PALETTE.night);
  sea.addColorStop(0.55, '#12283e');
  sea.addColorStop(1, PALETTE.sea);
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + 66);
  ctx.quadraticCurveTo(r.x + r.w / 2, r.y - 26, r.x + r.w, r.y + 66);
  ctx.lineTo(r.x + r.w, r.y + r.h);
  ctx.lineTo(r.x, r.y + r.h);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Moon and its path on the water.
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(r.x + 236, r.y + 66, 26, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = 'rgba(244,234,210,0.25)';
  for (let i = 0; i < 5; i += 1) {
    ctx.fillRect(r.x + 210 + (i % 2) * 18, r.y + 150 + i * 26, 52 - i * 6, 5);
  }
  // Rocks.
  ctx.fillStyle = '#0a1420';
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + r.h);
  ctx.lineTo(r.x + 60, r.y + 250);
  ctx.lineTo(r.x + 130, r.y + 290);
  ctx.lineTo(r.x + 170, r.y + r.h);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(r.x + 210, r.y + r.h);
  ctx.lineTo(r.x + 260, r.y + 268);
  ctx.lineTo(r.x + 316, r.y + r.h);
  ctx.closePath();
  ctx.fill();
  // The festival fleet: three ships with lanterns, drifting slowly.
  const drift = Math.sin(time / 4000) * 6;
  const ships = [
    { x: r.x + 40 + drift, y: r.y + 236, s: 1 },
    { x: r.x + 140 - drift, y: r.y + 262, s: 0.8 },
    { x: r.x + 220 + drift * 0.5, y: r.y + 216, s: 1.15 },
  ];
  for (const sh of ships) {
    ctx.fillStyle = '#05080f';
    ctx.beginPath();
    ctx.moveTo(sh.x - 26 * sh.s, sh.y);
    ctx.lineTo(sh.x + 26 * sh.s, sh.y);
    ctx.lineTo(sh.x + 18 * sh.s, sh.y + 10 * sh.s);
    ctx.lineTo(sh.x - 18 * sh.s, sh.y + 10 * sh.s);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(sh.x - 1.5, sh.y - 34 * sh.s, 3, 34 * sh.s);
    ctx.fillStyle = '#e8dcc0';
    ctx.beginPath();
    ctx.moveTo(sh.x + 2, sh.y - 32 * sh.s);
    ctx.lineTo(sh.x + 22 * sh.s, sh.y - 8 * sh.s);
    ctx.lineTo(sh.x + 2, sh.y - 8 * sh.s);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffcf6e';
    ctx.beginPath();
    ctx.arc(sh.x, sh.y - 6, 3, 0, 6.29);
    ctx.fill();
  }
  // Mullions.
  ctx.strokeStyle = PALETTE.wood;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(r.x + r.w / 2, r.y + 8);
  ctx.lineTo(r.x + r.w / 2, r.y + r.h);
  ctx.moveTo(r.x, r.y + r.h / 2 + 20);
  ctx.lineTo(r.x + r.w, r.y + r.h / 2 + 20);
  ctx.stroke();
  ctx.restore();
  // Sill.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(r.x - 16, r.y + r.h, r.w + 32, 14);
}

function drawGull(ctx, s, time) {
  const r = HOTSPOTS.gull;
  const cx = r.x + 62;
  const feetY = 392;
  const bob = Math.sin(time / 900 + 1) * 2;
  const headTilt = Math.sin(time / 1400) * 0.12;
  ctx.save();
  ctx.translate(cx, feetY + bob);
  ctx.rotate(headTilt * 0.4);
  // Tail, body, wing.
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.moveTo(-34, -16);
  ctx.lineTo(-52, -6);
  ctx.lineTo(-30, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.ellipse(0, -20, 34, 20, -0.12, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullGrey;
  ctx.beginPath();
  ctx.ellipse(-4, -18, 24, 11, -0.25, 0, 6.29);
  ctx.fill();
  // Head and beak.
  ctx.fillStyle = PALETTE.gullWhite;
  ctx.beginPath();
  ctx.arc(26, -38, 13, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = PALETTE.gullBeak;
  ctx.beginPath();
  ctx.moveTo(36, -40);
  ctx.lineTo(52, -35);
  ctx.lineTo(36, -31);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(29, -41, 2.4, 0, 6.29);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = PALETTE.gullBeak;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-8, 0);
  ctx.moveTo(8, -4);
  ctx.lineTo(8, 0);
  ctx.stroke();
  ctx.restore();
  // Speech hint: a small "!" when the gull has something new to say.
  if (!s.gullMet || (s.lampOiled && !s.powerOn) || s.powerOn) {
    sparkle(ctx, cx + 44, feetY - 66, 9, 0.5 + 0.4 * Math.sin(time / 500));
  }
}

function drawLamp(ctx, s, time) {
  const cx = 640;
  // Pedestal.
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 34, 420, 68, 136);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 44, 412, 88, 16);
  ctx.fillRect(cx - 40, 548, 80, 8);
  // Brass dome.
  const dome = ctx.createLinearGradient(cx - 84, 88, cx + 84, 88);
  dome.addColorStop(0, PALETTE.brassDark);
  dome.addColorStop(0.5, PALETTE.brassLight);
  dome.addColorStop(1, PALETTE.brassDark);
  ctx.fillStyle = dome;
  ctx.beginPath();
  ctx.moveTo(cx - 84, 150);
  ctx.quadraticCurveTo(cx, 78, cx + 84, 150);
  ctx.lineTo(cx + 84, 158);
  ctx.lineTo(cx - 84, 158);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 6, 72, 12, 22);
  ctx.beginPath();
  ctx.arc(cx, 70, 10, 0, 6.29);
  ctx.fill();
  // The great lens.
  const lit = s.lampLit;
  const warm = s.powerOn || lit;
  const lens = ctx.createRadialGradient(cx, 250, 10, cx, 250, 95);
  if (lit) {
    lens.addColorStop(0, '#fffbe8');
    lens.addColorStop(0.55, PALETTE.lampCore);
    lens.addColorStop(1, PALETTE.lampGlow);
  } else if (warm) {
    lens.addColorStop(0, '#8a6a3a');
    lens.addColorStop(0.6, '#5d4a26');
    lens.addColorStop(1, '#3a2c14');
  } else {
    lens.addColorStop(0, '#33505e');
    lens.addColorStop(0.6, '#22384a');
    lens.addColorStop(1, '#16242f');
  }
  ctx.fillStyle = lens;
  ctx.beginPath();
  ctx.arc(cx, 250, 92, 0, 6.29);
  ctx.fill();
  // Fresnel rings.
  ctx.strokeStyle = warm ? 'rgba(120,84,20,0.55)' : 'rgba(180,210,225,0.28)';
  ctx.lineWidth = 2;
  for (const rr of [26, 48, 70]) {
    ctx.beginPath();
    ctx.arc(cx, 250, rr, 0, 6.29);
    ctx.stroke();
  }
  // Brass cage.
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(cx, 250, 92, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 92, 250);
  ctx.lineTo(cx + 92, 250);
  ctx.moveTo(cx, 158);
  ctx.lineTo(cx, 342);
  ctx.stroke();
  // Base ring.
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 92, 342, 184, 14);
  // Oil sheen on the wick when oiled.
  if (s.lampOiled && !lit) {
    ctx.fillStyle = 'rgba(255,200,90,0.5)';
    ctx.beginPath();
    ctx.arc(cx, 250, 14, 0, 6.29);
    ctx.fill();
  }
  // The beam, once lit: out through the window and spilling across the room.
  if (lit) {
    const beam = ctx.createLinearGradient(cx, 250, 120, 120);
    beam.addColorStop(0, 'rgba(255,214,120,0.5)');
    beam.addColorStop(1, 'rgba(255,214,120,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(cx - 40, 200);
    ctx.lineTo(120, 60);
    ctx.lineTo(120, 330);
    ctx.lineTo(cx - 40, 300);
    ctx.closePath();
    ctx.fill();
    const glow = ctx.createRadialGradient(cx, 250, 10, cx, 250, 260);
    glow.addColorStop(0, 'rgba(255,220,130,0.5)');
    glow.addColorStop(1, 'rgba(255,220,130,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, 250, 260, 0, 6.29);
    ctx.fill();
    sparkle(ctx, cx + 70, 180, 10, 0.7 + 0.3 * Math.sin(time / 300));
    sparkle(ctx, cx - 60, 320, 8, 0.6 + 0.3 * Math.sin(time / 380 + 2));
  }
}

function drawKeyHook(ctx, s, time) {
  const r = HOTSPOTS.keyHook;
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath();
  ctx.arc(r.x + 33, r.y + 30, 7, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = PALETTE.woodLight;
  ctx.beginPath();
  ctx.arc(r.x + 33, r.y + 16, 12, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = PALETTE.wallDark;
  ctx.beginPath();
  ctx.arc(r.x + 33, r.y + 16, 8, 0, 6.29);
  ctx.fill();
  if (!s.keyTaken) {
    drawKey(ctx, r.x + 33, r.y + 52, 1, time);
    sparkle(ctx, r.x + 52, r.y + 34, 7, 0.5 + 0.4 * Math.sin(time / 450));
  }
}

export function drawKey(ctx, x, y, scale, time) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(0.15 + Math.sin((time || 0) / 1200) * 0.03);
  ctx.strokeStyle = PALETTE.brassLight;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, 6.29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, 8);
  ctx.lineTo(30, 30);
  ctx.stroke();
  ctx.fillRect(22, 24, 12, 5);
  ctx.fillRect(28, 30, 9, 5);
  ctx.restore();
}

function drawFuseBox(ctx, s, time) {
  const r = HOTSPOTS.fuseBox;
  ctx.fillStyle = '#2e3440';
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 4;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.stroke();
  if (!s.fuseOpen) {
    // Locked door: rivets, a small brass lock, a warning plate.
    ctx.fillStyle = '#3a4152';
    for (const [px, py] of [[r.x + 12, r.y + 12], [r.x + r.w - 12, r.y + 12], [r.x + 12, r.y + r.h - 12], [r.x + r.w - 12, r.y + r.h - 12]]) {
      ctx.beginPath();
      ctx.arc(px, py, 4, 0, 6.29);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(r.x + r.w / 2 - 12, r.y + r.h / 2 - 8, 24, 26);
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 12, 10, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + r.h / 2 - 12, 10, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = `bold 13px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('DANGER', r.x + r.w / 2, r.y + 30);
    ctx.font = `11px ${UI_FONT}`;
    ctx.fillText('KEEPER ONLY', r.x + r.w / 2, r.y + r.h - 16);
    sparkle(ctx, r.x + r.w - 14, r.y + r.h / 2, 7, 0.5 + 0.4 * Math.sin(time / 500 + 1));
  } else {
    // Open: the big switch inside.
    ctx.fillStyle = '#1a1e28';
    roundRect(ctx, r.x + 10, r.y + 10, r.w - 20, r.h - 20, 6);
    ctx.fill();
    ctx.fillStyle = s.powerOn ? '#7fd07f' : '#5a3a3a';
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2, r.y + 58, 12, 0, 6.29);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = `11px ${UI_FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(s.powerOn ? 'POWER ON' : 'POWER OFF', r.x + r.w / 2, r.y + 92);
    // The switch lever.
    ctx.strokeStyle = PALETTE.brassLight;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(r.x + r.w / 2, r.y + 118);
    ctx.lineTo(r.x + r.w / 2 + (s.powerOn ? 26 : -26), r.y + 96);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(r.x + r.w / 2 + (s.powerOn ? 26 : -26), r.y + 96, 9, 0, 6.29);
    ctx.fill();
  }
}

function drawWorkbench(ctx, s, time) {
  const r = HOTSPOTS.workbench;
  // Legs and top.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(r.x + 14, r.y + 34, 16, 94);
  ctx.fillRect(r.x + r.w - 30, r.y + 34, 16, 94);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(r.x, r.y, r.w, 34);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y + 12);
  ctx.lineTo(r.x + r.w, r.y + 12);
  ctx.stroke();
  // Clutter: rags, a spare wick, a tin.
  ctx.fillStyle = '#7a6a55';
  ctx.beginPath();
  ctx.ellipse(r.x + 60, r.y + 6, 26, 9, -0.2, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#c9b48a';
  ctx.fillRect(r.x + 150, r.y - 2, 34, 8);
  ctx.fillStyle = '#5d6a72';
  ctx.fillRect(r.x + 220, r.y - 14, 22, 20);
  if (!s.oilTaken) {
    drawOilCan(ctx, r.x + 108, r.y - 8, 1);
    sparkle(ctx, r.x + 108, r.y - 44, 8, 0.5 + 0.4 * Math.sin(time / 480));
  }
}

export function drawOilCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Red can with a spout and handle.
  ctx.fillStyle = '#a33327';
  roundRect(ctx, -22, -26, 44, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#7e241b';
  ctx.beginPath();
  ctx.moveTo(20, -18);
  ctx.lineTo(38, -34);
  ctx.lineTo(42, -28);
  ctx.lineTo(24, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5d1a12';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-24, -8, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(0, -28, 7, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = '#f2e3c0';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 0, 2);
  ctx.restore();
}

function drawDoor(ctx) {
  const r = HOTSPOTS.door;
  ctx.fillStyle = '#241a10';
  roundRect(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 5;
  roundRect(ctx, r.x, r.y, r.w, r.h, 6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + i * 62);
    ctx.lineTo(r.x + r.w - 8, r.y + i * 62);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.arc(r.x + r.w - 16, r.y + r.h / 2, 6, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = PALETTE.parchmentDark;
  ctx.font = `11px ${UI_FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('KEEPER\'S', r.x + r.w / 2, r.y + 26);
  ctx.fillText('QUARTERS', r.x + r.w / 2, r.y + 42);
}

// --- Wren ---

function drawWren(ctx, s, time) {
  const w = s.wren;
  // Wren's feet sit at the back of the floor (y=552), just above the dialogue bar,
  // so her whole figure stays visible while a line is showing.
  const feetY = 552;
  const bobY = w.moving ? Math.abs(Math.sin(w.bob)) * 4 : Math.sin(time / 1200) * 1.5;
  const x = w.x;
  const f = w.facing;
  ctx.save();
  ctx.translate(x, feetY - bobY);
  ctx.scale(f, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bobY + 2, 34, 7, 0, 0, 6.29);
  ctx.fill();
  // Boots.
  const legSwing = w.moving ? Math.sin(w.bob) * 10 : 0;
  ctx.fillStyle = '#2e2018';
  ctx.fillRect(-14 + legSwing, -16, 12, 16);
  ctx.fillRect(2 - legSwing, -16, 12, 16);
  // Oilskin coat: a yellow bell that reads by silhouette.
  const coat = ctx.createLinearGradient(0, -96, 0, -12);
  coat.addColorStop(0, '#f2c94c');
  coat.addColorStop(1, PALETTE.wrenCoatDark);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-12, -96);
  ctx.quadraticCurveTo(0, -104, 12, -96);
  ctx.lineTo(26, -18);
  ctx.quadraticCurveTo(0, -8, -26, -18);
  ctx.closePath();
  ctx.fill();
  // Coat buttons and belt.
  ctx.fillStyle = '#2e2018';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(0, -82 + i * 16, 2.6, 0, 6.29);
    ctx.fill();
  }
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(-22, -46, 44, 6);
  // Arm, swinging with the walk.
  const armSwing = w.moving ? Math.sin(w.bob) * 6 : 0;
  ctx.strokeStyle = PALETTE.wrenCoatDark;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(8, -88);
  ctx.lineTo(20 + armSwing, -52);
  ctx.stroke();
  // Head: hood up, face in warm shadow.
  ctx.fillStyle = PALETTE.wrenCoat;
  ctx.beginPath();
  ctx.arc(0, -108, 20, 0, 6.29);
  ctx.fill();
  ctx.fillStyle = PALETTE.wrenSkin;
  ctx.beginPath();
  ctx.arc(6, -106, 12, -0.9, 0.9);
  ctx.fill();
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.arc(10, -108, 2, 0, 6.29);
  ctx.fill();
  // The satchel at her hip (where the oil can and key go).
  ctx.fillStyle = '#6b4a2a';
  ctx.fillRect(-30, -52, 16, 20);
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 2;
  ctx.strokeRect(-30, -52, 16, 20);
  ctx.restore();
}

// --- hotspot affordances, dialogue, inventory, HUD ---

function drawHotspotHints(ctx, s, time, mouse) {
  // Hotspots twinkle: a small pulsing sparkle at each one's corner says it can be
  // used, without wireframing the painting. Only the hovered one gets an outline.
  for (const [id, r] of Object.entries(HOTSPOTS)) {
    const alpha = 0.3 + 0.22 * Math.sin(time / 600 + r.x);
    sparkle(ctx, r.x + r.w - 16, r.y + 16, 7, alpha);
    if (s.hover === id) {
      ctx.strokeStyle = 'rgba(255,233,168,0.95)';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
      ctx.stroke();
      sparkle(ctx, r.x + r.w / 2, r.y + 8, 9, 0.9);
    }
  }
  // Hover label follows the cursor — or, in a staged shot, the anchor the shot poses.
  if (s.hover && (mouse || s.hoverLabelAt)) {
    const at = s.hoverLabelAt || mouse;
    const label = HOTSPOTS[s.hover].label;
    ctx.font = `bold 15px ${UI_FONT}`;
    const w = ctx.measureText(label).width + 24;
    let lx = at.x + 16;
    let ly = at.y - 34;
    if (lx + w > FIELD.width - 8) lx = mouse.x - w - 16;
    if (ly < 48) ly = mouse.y + 20;
    ctx.fillStyle = 'rgba(20,14,8,0.92)';
    roundRect(ctx, lx, ly, w, 28, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 12, ly + 19);
  }
}

function drawDialogue(ctx, s) {
  if (!s.dialogueOpen) return;
  const line = s.dialogue[0];
  if (!line) return;
  // The bar sits on the floor band (y 556..648), below Wren's feet, so the whole
  // character stays visible above it while a line is showing.
  const x = 140;
  const y = 556;
  const w = 1000;
  const h = 92;
  // No full-screen dim: the parchment panel alone carries the line, and the painted
  // scene (and Wren, who stands above the panel) stays readable behind it.
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#6b3a1a';
  ctx.font = `bold 15px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText(line.who.toUpperCase(), x + 24, y + 24);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `19px ${FONT}`;
  const lines = wrapText(ctx, line.text, w - 48);
  lines.forEach((ln, i) => ctx.fillText(ln, x + 24, y + 52 + i * 24));
  ctx.fillStyle = '#6b3a1a';
  ctx.font = `13px ${UI_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue ▸', x + w - 18, y + h - 10);
  ctx.textAlign = 'left';
}

function drawInventory(ctx, s, time) {
  const y = 648;
  ctx.fillStyle = '#241a10';
  ctx.fillRect(0, y, FIELD.width, 72);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(0, y, FIELD.width, 3);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `bold 13px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('SATCHEL', 24, y + 42);
  // Two slots, centred; empty slots show a faint outline and their hint.
  const slots = [
    { id: ITEM_OIL, label: 'Oil can', hint: 'oil can' },
    { id: ITEM_KEY, label: 'Brass key', hint: 'brass key' },
  ];
  slots.forEach((slot, i) => {
    const sx = 540 + i * 140;
    const sy = y + 7;
    const has = s.inventory.includes(slot.id);
    const selected = s.selected === slot.id;
    ctx.fillStyle = selected ? '#4a3a18' : '#31241a';
    roundRect(ctx, sx, sy, 120, 58, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.accent : 'rgba(244,234,210,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, sx, sy, 120, 58, 8);
    ctx.stroke();
    if (has) {
      if (slot.id === ITEM_OIL) drawOilCan(ctx, sx + 30, sy + 30, 0.6);
      else drawKey(ctx, sx + 28, sy + 30, 0.65, time);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `13px ${UI_FONT}`;
      ctx.textAlign = 'left';
      ctx.fillText(slot.label, sx + 64, sy + 34);
    } else {
      ctx.fillStyle = 'rgba(184,168,138,0.55)';
      ctx.font = `italic 12px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`(${slot.hint})`, sx + 60, sy + 34);
      ctx.textAlign = 'left';
    }
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${UI_FONT}`;
  ctx.textAlign = 'right';
  ctx.fillText('click an object, then click where to use it', FIELD.width - 24, y + 42);
  ctx.textAlign = 'left';
}

function drawHUD(ctx, s, audio) {
  ctx.fillStyle = 'rgba(16,10,6,0.72)';
  ctx.fillRect(0, 0, FIELD.width, 44);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `bold 15px ${UI_FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('GULLROCK LIGHTHOUSE — THE LAST LIGHT', 16, 28);
  ctx.textAlign = 'center';
  ctx.fillStyle = s.lampLit ? '#9fe08a' : PALETTE.accent;
  ctx.fillText(s.lampLit ? 'THE FLEET IS SAFE' : `FLEET: ${['3 leagues off', '2 leagues off', '1 league off', 'at the rocks!'][Math.min(s.fleetStep, 3)]}`, 640, 28);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.text;
  const mins = Math.floor(s.elapsed / 60);
  const secs = Math.floor(s.elapsed % 60);
  ctx.fillText(`SCORE ${s.score}   ${mins}:${String(secs).padStart(2, '0')}   ${audio.muted ? 'MUTED (M)' : 'SOUND ON (M)'}`, FIELD.width - 16, 28);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, s, time) {
  ctx.fillStyle = 'rgba(8,6,4,0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = `bold 64px ${FONT}`;
  ctx.fillText('WREN & THE', 640, 210);
  ctx.fillText('LAST LIGHT', 640, 282);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = `italic 22px ${FONT}`;
  ctx.fillText('A point-and-click night at Gullrock Lighthouse', 640, 326);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `17px ${UI_FONT}`;
  ctx.fillText('The festival fleet sails past the rocks tonight — and the lamp is dark.', 640, 372);
  ctx.fillText('Click to walk. Click the gull, the workbench, the lamp. Use what you carry.', 640, 400);
  ctx.fillText('Oil the wick. Key the fuse box. Strike the flint.', 640, 428);
  const pulse = 0.75 + 0.25 * Math.sin(time / 400);
  ctx.fillStyle = `rgba(201,151,63,${pulse})`;
  roundRect(ctx, TITLE_BEGIN.x, TITLE_BEGIN.y, TITLE_BEGIN.w, TITLE_BEGIN.h, 10);
  ctx.fill();
  ctx.fillStyle = '#241a08';
  ctx.font = `bold 24px ${UI_FONT}`;
  ctx.fillText('BEGIN THE NIGHT', 640, TITLE_BEGIN.y + 41);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `13px ${UI_FONT}`;
  if (s.best > 0) ctx.fillText(`Best score: ${s.best}`, 640, TITLE_BEGIN.y + 92);
  ctx.textAlign = 'left';
}

function drawWin(ctx, s) {
  ctx.fillStyle = 'rgba(8,6,4,0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.lampCore;
  ctx.font = `bold 56px ${FONT}`;
  ctx.fillText('THE LIGHT IS BACK', 640, 210);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `italic 21px ${FONT}`;
  ctx.fillText('The fleet passes the rocks, safe — and somewhere below, the gull approves.', 640, 252);
  ctx.fillStyle = PALETTE.parchment;
  roundRect(ctx, 440, 300, 400, 180, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = `bold 20px ${UI_FONT}`;
  ctx.fillText('SCORE', 640, 336);
  ctx.font = `bold 52px ${FONT}`;
  ctx.fillText(String(s.score), 640, 396);
  ctx.font = `19px ${FONT}`;
  ctx.fillText(`Rank: ${s.rank}`, 640, 432);
  ctx.font = `15px ${UI_FONT}`;
  ctx.fillStyle = '#6b3a1a';
  ctx.fillText(`Best: ${s.best}   ·   Time: ${Math.floor(s.elapsed / 60)}:${String(Math.floor(s.elapsed % 60)).padStart(2, '0')}   ·   Clicks: ${s.clicks}`, 640, 460);
  ctx.fillStyle = PALETTE.brass;
  roundRect(ctx, WIN_AGAIN.x, WIN_AGAIN.y, WIN_AGAIN.w, WIN_AGAIN.h, 10);
  ctx.fill();
  ctx.fillStyle = '#241a08';
  ctx.font = `bold 22px ${UI_FONT}`;
  ctx.fillText('PLAY AGAIN', 640, WIN_AGAIN.y + 39);
  ctx.textAlign = 'left';
}

// --- the frame ---

export function draw(ctx, world, audio, time, mouse) {
  const s = world.state;
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawWall(ctx, s, time);
  drawWindow(ctx, s, time);
  drawDoor(ctx);
  drawKeyHook(ctx, s, time);
  drawLamp(ctx, s, time);
  drawFuseBox(ctx, s, time);
  drawWorkbench(ctx, s, time);
  drawFloor(ctx);
  drawGull(ctx, s, time);
  drawWren(ctx, s, time);
  drawHotspotHints(ctx, s, time, mouse);
  drawInventory(ctx, s, time);
  drawHUD(ctx, s, audio);
  drawDialogue(ctx, s);
  if (s.screen === SCREEN_TITLE) drawTitle(ctx, s, time);
  if (s.screen === SCREEN_WIN) drawWin(ctx, s);
}
