// Draws variant A: a clean newspaper front page for 29 November 2026.
// Pure Node stdlib: pixel buffer + zlib PNG encoder + 5x7 bitmap font.
import { deflateSync } from 'node:zlib';
import { writeFileSync } from 'node:fs';

const W = 1024, H = 1024;
const PAPER = [247, 243, 232];
const INK = [26, 26, 26];
const RED = [178, 35, 27];
const NAVY = [31, 58, 95];
const GOLD = [176, 124, 28];
const TEAL = [18, 110, 105];
const LIGHT = [255, 255, 255];

const buf = Buffer.alloc(W * H * 3);
function fillRect(x, y, w, h, c) {
  for (let j = Math.max(0, y); j < Math.min(H, y + h); j++)
    for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) {
      const o = (j * W + i) * 3; buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2];
    }
}
function px(x, y, c) { if (x >= 0 && x < W && y >= 0 && y < H) { const o = (y * W + x) * 3; buf[o] = c[0]; buf[o + 1] = c[1]; buf[o + 2] = c[2]; } }
function line(x0, y0, x1, y1, c, t = 1) {
  const dx = x1 - x0, dy = y1 - y0, n = Math.max(Math.abs(dx), Math.abs(dy));
  for (let s = 0; s <= n; s++) {
    const x = Math.round(x0 + dx * s / n), y = Math.round(y0 + dy * s / n);
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) px(x + a, y + b, c);
  }
}
function circle(cx, cy, r, c, filled = true) {
  for (let y = cy - r; y <= cy + r; y++) for (let x = cx - r; x <= cx + r; x++) {
    const d = Math.hypot(x - cx, y - cy);
    if (filled ? d <= r : (d <= r && d >= r - 2)) px(x, y, c);
  }
}

// ---- 5x7 font ----
const FONT = {
  A: ['01110','10001','10001','11111','10001','10001','10001'],
  B: ['11110','10001','10001','11110','10001','10001','11110'],
  C: ['01110','10001','10000','10000','10000','10001','01110'],
  D: ['11110','10001','10001','10001','10001','10001','11110'],
  E: ['11111','10000','10000','11110','10000','10000','11111'],
  F: ['11111','10000','10000','11110','10000','10000','10000'],
  G: ['01110','10001','10000','10111','10001','10001','01111'],
  H: ['10001','10001','10001','11111','10001','10001','10001'],
  I: ['01110','00100','00100','00100','00100','00100','01110'],
  J: ['00111','00010','00010','00010','00010','10010','01100'],
  K: ['10001','10010','10100','11000','10100','10010','10001'],
  L: ['10000','10000','10000','10000','10000','10000','11111'],
  M: ['10001','11011','10101','10101','10001','10001','10001'],
  N: ['10001','11001','10101','10011','10001','10001','10001'],
  O: ['01110','10001','10001','10001','10001','10001','01110'],
  P: ['11110','10001','10001','11110','10000','10000','10000'],
  Q: ['01110','10001','10001','10001','10101','10010','01101'],
  R: ['11110','10001','10001','11110','10100','10010','10001'],
  S: ['01111','10000','10000','01110','00001','00001','11110'],
  T: ['11111','00100','00100','00100','00100','00100','00100'],
  U: ['10001','10001','10001','10001','10001','10001','01110'],
  V: ['10001','10001','10001','10001','10001','01010','00100'],
  W: ['10001','10001','10001','10101','10101','11011','10001'],
  X: ['10001','10001','01010','00100','01010','10001','10001'],
  Y: ['10001','10001','01010','00100','00100','00100','00100'],
  Z: ['11111','00001','00010','00100','01000','10000','11111'],
  '0': ['01110','10001','10011','10101','11001','10001','01110'],
  '1': ['00100','01100','00100','00100','00100','00100','01110'],
  '2': ['01110','10001','00001','00110','01000','10000','11111'],
  '3': ['11111','00010','00100','00010','00001','10001','01110'],
  '4': ['00010','00110','01010','10010','11111','00010','00010'],
  '5': ['11111','10000','11110','00001','00001','10001','01110'],
  '6': ['00110','01000','10000','11110','10001','10001','01110'],
  '7': ['11111','00001','00010','00100','01000','01000','01000'],
  '8': ['01110','10001','10001','01110','10001','10001','01110'],
  '9': ['01110','10001','10001','01111','00001','00010','01100'],
  ' ': ['00000','00000','00000','00000','00000','00000','00000'],
  '-': ['00000','00000','00000','01110','00000','00000','00000'],
  '.': ['00000','00000','00000','00000','00000','01100','01100'],
  ',': ['00000','00000','00000','00000','01100','00100','01000'],
  "'": ['00100','00100','01000','00000','00000','00000','00000'],
  '(': ['00010','00100','01000','01000','01000','00100','00010'],
  ')': ['01000','00100','00010','00010','00010','00100','01000'],
  '/': ['00001','00010','00010','00100','01000','01000','10000'],
  '%': ['11001','11010','00010','00100','01000','01011','10011'],
  '!': ['00100','00100','00100','00100','00100','00000','00100'],
  '?': ['01110','10001','00001','00110','00100','00000','00100'],
  '+': ['00000','00100','00100','01110','00100','00100','00000'],
  ':': ['00000','01100','00000','00000','00000','01100','00000'],
  ';': ['00000','01100','00000','01100','00100','01000','00000'],
  '&': ['01100','10010','10100','01000','10101','10010','01101'],
  '=': ['00000','00000','11111','00000','11111','00000','00000'],
  '"': ['01010','01010','00000','00000','00000','00000','00000'],
  '*': ['00000','00100','10101','01110','10101','00100','00000'],
};
function textWidth(s, sc) { return s.length * 6 * sc - sc; }
function drawText(x, y, s, sc, c) {
  s = s.toUpperCase();
  let cx = x;
  for (const ch of s) {
    const g = FONT[ch] ?? FONT['?'];
    for (let r = 0; r < 7; r++) for (let col = 0; col < 5; col++)
      if (g[r][col] === '1') fillRect(cx + col * sc, y + r * sc, sc, sc, c);
    cx += 6 * sc;
  }
  return cx;
}
function drawTextCentered(cx, y, s, sc, c) { drawText(cx - Math.floor(textWidth(s, sc) / 2), y, s, sc, c); }
function wrapText(s, sc, maxW) {
  const words = s.split(' '); const lines = []; let cur = '';
  for (const w of words) {
    const t = cur ? cur + ' ' + w : w;
    if (textWidth(t, sc) <= maxW) cur = t;
    else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function drawPara(x, y, s, sc, c, maxW, lh) {
  const lines = wrapText(s, sc, maxW);
  lines.forEach((ln, i) => drawText(x, y + i * lh, ln, sc, c));
  return y + lines.length * lh;
}

// ---- background ----
fillRect(0, 0, W, H, PAPER);
fillRect(0, 0, W, 8, RED);
fillRect(0, H - 8, W, 8, RED);

// ---- masthead ----
drawTextCentered(512, 26, 'THE WORLD IN ONE DAY', 3, NAVY);
drawTextCentered(512, 58, '29 NOVEMBER 2026', 9, INK);
drawTextCentered(512, 148, 'SUNDAY  -  SIX STORIES FROM AROUND THE GLOBE', 3, RED);
line(40, 178, 984, 178, INK, 3);
line(40, 184, 984, 184, INK, 1);

// ---- icons ----
function iconBallot(x, y, s) { // ballot box
  fillRect(x, y + 18 * s, 30 * s, 22 * s, NAVY);
  fillRect(x + 3 * s, y + 10 * s, 24 * s, 8 * s, NAVY);
  fillRect(x + 12 * s, y + 12 * s, 6 * s, 4 * s, PAPER);
  line(x + 6 * s, y + 26 * s, x + 12 * s, y + 33 * s, LIGHT, 2 * s);
  line(x + 12 * s, y + 33 * s, x + 24 * s, y + 21 * s, LIGHT, 2 * s);
  fillRect(x + 22 * s, y, 8 * s, 12 * s, RED);
}
function iconAtom(x, y, s) { // nuclear atom
  circle(x + 15 * s, y + 15 * s, 4 * s, RED);
  for (let k = 0; k < 3; k++) {
    const a = k * Math.PI / 3;
    for (let t = 0; t <= 40; t++) {
      const th = t / 40 * Math.PI * 2;
      const ex = x + 15 * s + Math.round(Math.cos(th) * 14 * s * Math.cos(a));
      const ey = y + 15 * s + Math.round(Math.sin(th) * 14 * s * Math.sin(a) * 0.9 + Math.cos(th) * 0 * s);
      px(ex, ey, NAVY);
      px(ex, ey + 1, NAVY);
    }
  }
  circle(x + 15 * s, y + 15 * s, 13 * s, NAVY, false);
}
function iconBlast(x, y, s) { // explosion starburst
  const cx = x + 15 * s, cy = y + 15 * s;
  for (let k = 0; k < 12; k++) {
    const a = k * Math.PI / 6;
    const r1 = k % 2 ? 8 * s : 15 * s;
    line(cx, cy, cx + Math.round(Math.cos(a) * r1), cy + Math.round(Math.sin(a) * r1), RED, 3 * s);
  }
  circle(cx, cy, 5 * s, GOLD);
}
function iconQuake(x, y, s) { // seismic zigzag
  line(x, y + 15 * s, x + 6 * s, y + 15 * s, INK, 2 * s);
  line(x + 6 * s, y + 15 * s, x + 10 * s, y + 2 * s, RED, 2 * s);
  line(x + 10 * s, y + 2 * s, x + 14 * s, y + 28 * s, RED, 2 * s);
  line(x + 14 * s, y + 28 * s, x + 18 * s, y + 8 * s, RED, 2 * s);
  line(x + 18 * s, y + 8 * s, x + 22 * s, y + 22 * s, RED, 2 * s);
  line(x + 22 * s, y + 22 * s, x + 30 * s, y + 15 * s, INK, 2 * s);
}
function iconTennis(x, y, s) { // tennis ball
  circle(x + 15 * s, y + 15 * s, 14 * s, [140, 190, 60]);
  circle(x + 15 * s, y + 15 * s, 14 * s, INK, false);
  for (let t = 0; t <= 20; t++) {
    const th = t / 20 * Math.PI;
    px(x + 15 * s + Math.round(Math.cos(th) * 6 * s) - 8 * s, y + 15 * s + Math.round(Math.sin(th) * 14 * s) - 0, LIGHT);
    px(x + 15 * s + Math.round(Math.cos(th) * 6 * s) + 8 * s, y + 15 * s - Math.round(Math.sin(th) * 14 * s), LIGHT);
  }
}
function iconFlag(x, y, s) { // two flags
  line(x + 6 * s, y + 2 * s, x + 6 * s, y + 30 * s, INK, 2 * s);
  fillRect(x + 8 * s, y + 2 * s, 14 * s, 10 * s, NAVY);
  line(x + 24 * s, y + 6 * s, x + 24 * s, y + 30 * s, INK, 2 * s);
  fillRect(x + 26 * s, y + 6 * s, 12 * s, 9 * s, RED);
  line(x, y + 30 * s, x + 40 * s, y + 30 * s, GOLD, 2 * s);
}

// ---- lead story: Spain ----
const LX = 40, LY = 200, LW = 944, LH = 230;
fillRect(LX, LY, LW, LH, LIGHT);
line(LX, LY, LX + LW, LY, RED, 4);
iconBallot(LX + 24, LY + 96, 2);
drawText(LX + 120, LY + 22, 'SPAIN  -  POLITICS', 3, RED);
drawText(LX + 120, LY + 52, 'SPAIN VOTES IN SNAP', 5, INK);
drawText(LX + 120, LY + 92, 'GENERAL ELECTION', 5, INK);
drawPara(LX + 120, LY + 142,
  '38.7M VOTERS CHOOSE A NEW PARLIAMENT. POLLS PUT THE PP AHEAD, BUT SHORT OF A MAJORITY - VOX MAY HOLD THE BALANCE.',
  3, INK, LW - 160, 24);

// ---- grid of 4 ----
function panel(x, y, w, h, kicker, kc, headline, body, icon) {
  fillRect(x, y, w, h, LIGHT);
  line(x, y, x + w, y, kc, 4);
  icon(x + 18, y + 46, 2);
  drawText(x + 108, y + 18, kicker, 3, kc);
  const hl = wrapText(headline, 3, w - 126);
  hl.forEach((ln, i) => drawText(x + 108, y + 46 + i * 26, ln, 3, INK));
  drawPara(x + 18, y + 46 + hl.length * 26 + 10, body, 2, INK, w - 36, 20);
}
const GX = 40, GY = 446, GW = 462, GH = 236, GAP = 16;
panel(GX, GY, GW, GH, 'TAIWAN  -  ELECTION', NAVY,
  'KMT HOLDS TAIPEI AS NUCLEAR VOTE PASSES',
  'Opposition KMT wins 11 of 22 local posts to the DPP\'s 10. Voters back nuclear power in a referendum, 7.4m yes to 4.6m no.', iconAtom);
panel(GX + GW + GAP, GY, GW, GH, 'AFGHANISTAN - BLAST', RED,
  'SCHOOL BLAST KILLS 10, WOUNDS 110',
  'An explosion at a mining-explosives depot beside a school in Asadabad, Kunar, kills 10 and wounds 110 - most of them children.', iconBlast);
panel(GX, GY + GH + GAP, GW, GH, 'USA  -  EARTHQUAKE', TEAL,
  'MAGNITUDE 5.0 QUAKE SHAKES LOS ANGELES',
  'A 5.0-magnitude quake strikes off Manhattan Beach, California. Tremors are felt across Los Angeles; no major damage reported.', iconQuake);
panel(GX + GW + GAP, GY + GH + GAP, GW, GH, 'SPORT  -  DAVIS CUP', GOLD,
  'SPAIN INTO DAVIS CUP FINAL',
  'Spain beat Great Britain 2-0 in Bologna - Alcaraz and Jodar win in straight sets - to reach the Davis Cup final.', iconTennis);

// ---- bottom strip: Israel + Myanmar ----
const BX = 40, BY = 950, BW = 944, BH = 58;
fillRect(BX, BY, BW, BH, NAVY);
drawText(BX + 16, BY + 8, 'ALSO: ISRAEL - NETANYAHU OFFERS EISENKOT FIRST TURN AS PM IN UNITY TALKS', 2, [255, 210, 90]);
drawText(BX + 16, BY + 32, 'MYANMAR - AIRSTRIKES KILL ABOUT 60, INCLUDING 21 AT A WEDDING IN MOE BYE', 2, LIGHT);

// ---- PNG encode ----
const raw = Buffer.alloc(H * (1 + W * 3));
for (let y = 0; y < H; y++) { raw[y * (1 + W * 3)] = 0; buf.copy(raw, y * (1 + W * 3) + 1, y * W * 3, (y + 1) * W * 3); }
function crc32(b) {
  let t = crc32.t;
  if (!t) { t = crc32.t = new Int32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c; } }
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
writeFileSync(process.argv[2], png);
console.log('wrote', process.argv[2], png.length, 'bytes');
