// The World in a Day - Sunday 29 November 2026
//
// A one-image summary of the day's world news, drawn entirely by this
// program with the Node.js standard library: a small bitmap font, a
// software canvas and a hand-rolled PNG encoder. No network, no image
// files, no randomness and no clock, so every run writes the same bytes.
//
// Run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Writes entry.png into MAKEFUN_OUTPUT_DIR (default /output).

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- font
// A 5x7 bitmap font. Only the glyphs the page uses are defined; any
// other character renders as a space. Text is set in capitals, in the
// manner of a newspaper nameplate.

type Glyph = string[];

const FONT: Record<string, Glyph> = {
  A: [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  B: ["####.", "#...#", "#...#", "####.", "#...#", "#...#", "####."],
  C: [".####", "#....", "#....", "#....", "#....", "#....", ".####"],
  D: ["####.", "#...#", "#...#", "#...#", "#...#", "#...#", "####."],
  E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
  F: ["#####", "#....", "#....", "####.", "#....", "#....", "#...."],
  G: [".####", "#....", "#....", "#.###", "#...#", "#...#", ".###."],
  H: ["#...#", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
  I: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "#####"],
  J: ["..###", "...#.", "...#.", "...#.", "...#.", "#..#.", ".##.."],
  K: ["#...#", "#..#.", "#.#..", "##...", "#.#..", "#..#.", "#...#"],
  L: ["#....", "#....", "#....", "#....", "#....", "#....", "#####"],
  M: ["#...#", "##.##", "#.#.#", "#.#.#", "#...#", "#...#", "#...#"],
  N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
  O: [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  P: ["####.", "#...#", "#...#", "####.", "#....", "#....", "#...."],
  Q: [".###.", "#...#", "#...#", "#...#", "#.#.#", "#..#.", ".##.#"],
  R: ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
  S: [".####", "#....", "#....", ".###.", "....#", "....#", "####."],
  T: ["#####", "..#..", "..#..", "..#..", "..#..", "..#..", "..#.."],
  U: ["#...#", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
  V: ["#...#", "#...#", "#...#", "#...#", "#...#", ".#.#.", "..#.."],
  W: ["#...#", "#...#", "#...#", "#.#.#", "#.#.#", "##.##", "#...#"],
  X: ["#...#", ".#.#.", "..#..", "..#..", "..#..", ".#.#.", "#...#"],
  Y: ["#...#", "#...#", ".#.#.", "..#..", "..#..", "..#..", "..#.."],
  Z: ["#####", "....#", "...#.", "..#..", ".#...", "#....", "#####"],
  "0": [".###.", "#...#", "#..##", "#.#.#", "##..#", "#...#", ".###."],
  "1": ["..#..", ".##..", "..#..", "..#..", "..#..", "..#..", ".###."],
  "2": [".###.", "#...#", "....#", "...#.", "..#..", ".#...", "#####"],
  "3": ["####.", "....#", "....#", ".###.", "....#", "....#", "####."],
  "4": ["...#.", "..##.", ".#.#.", "#..#.", "#####", "...#.", "...#."],
  "5": ["#####", "#....", "####.", "....#", "....#", "#...#", ".###."],
  "6": [".###.", "#....", "#....", "####.", "#...#", "#...#", ".###."],
  "7": ["#####", "....#", "...#.", "..#..", ".#...", ".#...", ".#..."],
  "8": [".###.", "#...#", "#...#", ".###.", "#...#", "#...#", ".###."],
  "9": [".###.", "#...#", "#...#", ".####", "....#", "....#", ".###."],
  " ": [".....", ".....", ".....", ".....", ".....", ".....", "....."],
  ".": [".....", ".....", ".....", ".....", ".....", ".....", "..#.."],
  ",": [".....", ".....", ".....", ".....", ".....", "..#..", ".#..."],
  "'": ["..#..", "..#..", ".#...", ".....", ".....", ".....", "....."],
  "-": [".....", ".....", ".....", "#####", ".....", ".....", "....."],
  ":": [".....", "..#..", ".....", ".....", ".....", "..#..", "....."],
  ";": [".....", "..#..", ".....", ".....", ".....", "..#..", ".#..."],
  "!": ["..#..", "..#..", "..#..", "..#..", "..#..", ".....", "..#.."],
  "?": [".###.", "#...#", "....#", "...#.", "..#..", ".....", "..#.."],
  "(": ["..##.", ".#...", "#....", "#....", "#....", ".#...", "..##."],
  ")": [".##..", "...#.", "....#", "....#", "....#", "...#.", ".##.."],
  "/": ["....#", "....#", "...#.", "..#..", ".#...", "#....", "#...."],
  "&": [".##..", "#..#.", "#.#..", ".#...", "#.#.#", "#..#.", ".##.#"],
  "%": ["##..#", "##.#.", "....#", "...#.", "..#..", ".#...", "#.##."],
  "+": [".....", "..#..", "..#..", "#####", "..#..", "..#..", "....."],
  "*": [".....", "#.#.#", ".###.", "#####", ".###.", "#.#.#", "....."],
  "=": [".....", ".....", "#####", ".....", "#####", ".....", "....."],
  '"': [".#.#.", ".#.#.", ".....", ".....", ".....", ".....", "....."],
};

const GLYPH_W = 5;
const GLYPH_H = 7;
const ADVANCE = 6; // glyph width plus one column of tracking, in font units

function glyphFor(ch: string): Glyph {
  const g = FONT[ch.toUpperCase()];
  return g !== undefined ? g : FONT[" "];
}

// ---------------------------------------------------------------- canvas

const W = 1024;
const H = 1024;

type RGB = [number, number, number];

const PAPER: RGB = [246, 241, 229];
const PANEL: RGB = [255, 253, 246];
const LEAD_BG: RGB = [252, 246, 224];
const INK: RGB = [25, 21, 16];
const FAINT: RGB = [111, 106, 94];
const RULE: RGB = [178, 164, 128];
const RED: RGB = [167, 30, 22];
const BLUE: RGB = [32, 80, 126];
const GREEN: RGB = [46, 125, 70];
const GREY_BAR: RGB = [140, 134, 120];

const pixels = new Uint8Array(W * H * 3);

function setPixel(x: number, y: number, c: RGB): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  pixels[i] = c[0];
  pixels[i + 1] = c[1];
  pixels[i + 2] = c[2];
}

function fillRect(x: number, y: number, w: number, h: number, c: RGB): void {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      setPixel(i, j, c);
    }
  }
}

function strokeRect(x: number, y: number, w: number, h: number, c: RGB, t: number): void {
  fillRect(x, y, w, t, c);
  fillRect(x, y + h - t, w, t, c);
  fillRect(x, y, t, h, c);
  fillRect(x + w - t, y, t, h, c);
}

// ---------------------------------------------------------------- PNG out

const CRC_TABLE: number[] = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table.push(c >>> 0);
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type, "ascii"), data])), 0);
  return Buffer.concat([head, data, tail]);
}

function encodePng(): Buffer {
  const stride = W * 3 + 1;
  const raw = Buffer.alloc(stride * H);
  for (let y = 0; y < H; y++) {
    raw[y * stride] = 0; // filter: none
    Buffer.from(pixels.buffer, y * W * 3, W * 3).copy(raw, y * stride + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0);
  ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  return Buffer.concat([
    signature,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(raw, { level: 9 })),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

// ---------------------------------------------------------------- text

function textWidth(text: string, scale: number): number {
  if (text.length === 0) return 0;
  return text.length * ADVANCE * scale - scale;
}

function drawText(x: number, y: number, text: string, scale: number, c: RGB): void {
  let cx = x;
  for (const ch of text) {
    const glyph = glyphFor(ch);
    for (let row = 0; row < GLYPH_H; row++) {
      const line = glyph[row];
      for (let col = 0; col < GLYPH_W; col++) {
        if (line[col] === "#") {
          fillRect(cx + col * scale, y + row * scale, scale, scale, c);
        }
      }
    }
    cx += ADVANCE * scale;
  }
}

function drawTextBold(x: number, y: number, text: string, scale: number, c: RGB): void {
  drawText(x, y, text, scale, c);
  drawText(x + Math.max(1, Math.floor(scale / 2)), y, text, scale, c);
}

function drawCentered(text: string, y: number, scale: number, c: RGB): void {
  drawText(Math.round((W - textWidth(text, scale)) / 2), y, text, scale, c);
}

// Greedy word wrap on the monospace measure: a line holds at most
// maxChars characters, counting the spaces between words.
function wrapText(text: string, scale: number, maxWidth: number): string[] {
  const maxChars = Math.max(1, Math.floor(maxWidth / (ADVANCE * scale)));
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if (line === "") {
      line = word;
    } else if (line.length + 1 + word.length <= maxChars) {
      line += " " + word;
    } else {
      lines.push(line);
      line = word;
    }
  }
  if (line !== "") lines.push(line);
  return lines;
}

function drawWrapped(
  x: number,
  y: number,
  text: string,
  scale: number,
  maxWidth: number,
  c: RGB,
  lineHeight: number,
): number {
  const lines = wrapText(text, scale, maxWidth);
  for (let i = 0; i < lines.length; i++) {
    drawText(x, y + i * lineHeight, lines[i], scale, c);
  }
  return y + lines.length * lineHeight;
}

// ---------------------------------------------------------------- content
// The day's news as reported on Sunday 29 November 2026 and the weekend
// just ended. Every figure below is as reported by the outlet credited
// on the card; where a toll rests on witnesses or officials and has not
// been independently verified, the card says so or the credit shows it.

interface Story {
  tag: string;
  headline: string;
  body: string;
  credit: string;
}

const LEAD_HEADLINE = "BEIJING SAYS REUNIFICATION CANNOT BE STOPPED";
const LEAD_BODY =
  "CHINA'S TAIWAN AFFAIRS OFFICE SAID SUNDAY THAT REUNIFICATION CANNOT BE " +
  "STOPPED, HOURS AFTER FINAL RESULTS GAVE THE RULING DPP 10 OF 22 CITY " +
  "AND COUNTY RACES - DOUBLE ITS 2022 TALLY - WHILE THE KMT TOOK 11 AND " +
  "KEPT TAIPEI. TAIPEI URGED TALKS WITHOUT PRECONDITIONS.";

const STORIES: Story[] = [
  {
    tag: "MYANMAR",
    headline: "AIRSTRIKES KILL DOZENS AT SCHOOL, WEDDING",
    body: "30+ DIED AT A MAGWAY SCHOOL, 21 AT A MOE BYE WEDDING, RESCUERS SAY.",
    credit: "REUTERS - AFP",
  },
  {
    tag: "AFGHANISTAN",
    headline: "SCHOOL BLAST TOLL RISES TO 10 DEAD, 110 HURT",
    body: "MOST VICTIMS WERE CHILDREN IN ASADABAD, KUNAR. DEPOT BLAMED.",
    credit: "AP - CNN",
  },
  {
    tag: "ISRAEL",
    headline: "NETANYAHU OFFERS RIVAL FIRST TURN AS PM",
    body: "EISENKOT WOULD LEAD FIRST IN A ROTATION DEAL; TALKS SUNDAY.",
    credit: "REUTERS - CNN",
  },
  {
    tag: "GAZA",
    headline: "MSF: STRIKE KILLS TWO GUARDS AT ITS CLINIC",
    body: "MSF GAZA DEATH TOLL REACHES 17. ISRAEL DISPUTES THE ACCOUNT.",
    credit: "MSF - CNN",
  },
  {
    tag: "RUSSIA - FAR EAST",
    headline: "MAGNITUDE 6.7 QUAKE SHAKES KAMCHATKA",
    body: "DEEP QUAKE, 62 KM FROM YELIZOVO, AT 01:15 LOCAL. NO TSUNAMI THREAT.",
    credit: "USGS - FOX WEATHER",
  },
  {
    tag: "HONDURAS",
    headline: "BUS FALLS INTO RAVINE: 9 DEAD, 28 HURT",
    body: "IT HIT A PICKUP ON A STEEP COMAYAGUA ROAD TO LA ESPERANZA.",
    credit: "REUTERS",
  },
];

const BRIEFS: string[] = [
  "ADEN: GUNMEN BOARD CARGO SHIP MARSA VIRGO, THEN LEAVE; CREW SAFE - UKMTO",
  "AMAZON STAFF STRIKE IN 20+ COUNTRIES ON PEAK WEEKEND - UNI GLOBAL UNION",
];

// ---------------------------------------------------------------- layout

const MARGIN = 40;
const CONTENT_W = W - MARGIN * 2;
const CARD_W = (CONTENT_W - 16) / 2;
const CARD_H = 118;

function drawMasthead(): void {
  fillRect(MARGIN, 30, CONTENT_W, 4, INK);
  fillRect(MARGIN, 39, CONTENT_W, 1, INK);
  drawCentered("THE WORLD IN A DAY", 50, 8, INK);
  drawCentered("SUNDAY 29 NOVEMBER 2026", 120, 4, RED);
  drawCentered("THE DAY'S NEWS IN ONE IMAGE - FROM WIRE AND OUTLET REPORTS", 158, 2, FAINT);
  fillRect(MARGIN, 182, CONTENT_W, 2, INK);
  fillRect(MARGIN, 187, CONTENT_W, 1, INK);
}

function drawSeatChart(x: number, y: number): void {
  drawTextBold(x, y, "FINAL SEATS - 22 RACES", 2, INK);
  const rows: Array<[string, number, RGB]> = [
    ["KMT", 11, BLUE],
    ["DPP", 10, GREEN],
    ["IND", 1, GREY_BAR],
  ];
  for (let i = 0; i < rows.length; i++) {
    const yy = y + 30 + i * 30;
    drawText(x, yy + 3, rows[i][0], 2, INK);
    fillRect(x + 48, yy, rows[i][1] * 19, 20, rows[i][2]);
    drawText(x + 56 + rows[i][1] * 19, yy + 3, String(rows[i][1]), 2, INK);
  }
  fillRect(x, y + 108, 318, 1, RULE);
  drawText(x, y + 114, "22 SEATS IN ALL - 12 FOR A MAJORITY", 1, FAINT);
  const noteY = y + 126;
  drawWrapped(x, noteY, "TAIPEI: CHIANG WAN-AN OF THE KMT RE-ELECTED, 53.8%", 2, 318, INK, 17);
  drawWrapped(x, noteY + 44, "NUCLEAR POWER REFERENDUM: YES 7.4M, NO 4.6M", 2, 318, INK, 17);
}

function drawLead(): void {
  const y0 = 198;
  fillRect(MARGIN, y0, CONTENT_W, 312, LEAD_BG);
  strokeRect(MARGIN, y0, CONTENT_W, 312, RULE, 2);
  drawTextBold(MARGIN + 18, y0 + 14, "LEAD STORY - TAIWAN AND CHINA", 2, RED);
  drawWrapped(MARGIN + 18, y0 + 40, LEAD_HEADLINE, 5, 556, INK, 46);
  drawWrapped(MARGIN + 18, y0 + 190, LEAD_BODY, 2, 556, INK, 17);
  fillRect(624, y0 + 14, 2, 284, RULE);
  drawSeatChart(642, y0 + 14);
}

function drawCard(x: number, y: number, s: Story): void {
  fillRect(x, y, CARD_W, CARD_H, PANEL);
  strokeRect(x, y, CARD_W, CARD_H, RULE, 2);
  fillRect(x, y, 6, CARD_H, RED);
  drawTextBold(x + 16, y + 10, s.tag, 2, RED);
  drawWrapped(x + 16, y + 30, s.headline, 3, CARD_W - 32, INK, 23);
  drawWrapped(x + 16, y + 78, s.body, 2, CARD_W - 32, INK, 13);
  drawText(x + 16, y + 106, s.credit, 1, FAINT);
}

function drawBriefs(): void {
  fillRect(MARGIN, 518, CONTENT_W, 1, RULE);
  drawTextBold(MARGIN, 526, "WEEKEND BRIEFS", 1, RED);
  fillRect(MARGIN, 540, 8, 8, RED);
  drawText(MARGIN + 16, 536, BRIEFS[0], 2, INK);
  fillRect(MARGIN, 560, 8, 8, RED);
  drawText(MARGIN + 16, 556, BRIEFS[1], 2, INK);
}

function drawGrid(): void {
  const rowsY = [578, 704, 830];
  for (let i = 0; i < STORIES.length; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawCard(MARGIN + col * (CARD_W + 16), rowsY[row], STORIES[i]);
  }
}

function drawFooter(): void {
  fillRect(MARGIN, 958, CONTENT_W, 2, INK);
  drawCentered("SOURCES: REUTERS - AFP - AP - CNN - USGS - PTWC - UKMTO", 968, 2, FAINT);
  drawCentered("MSF - UNI GLOBAL UNION - FOX WEATHER", 986, 2, FAINT);
  drawCentered(
    "EVENTS OF SUNDAY 29 NOVEMBER 2026 AND THE WEEKEND JUST ENDED, AS REPORTED. DRAWN BY PROGRAM - NO IMAGE FILE.",
    1006,
    1,
    FAINT,
  );
}

function drawPage(): void {
  fillRect(0, 0, W, H, PAPER);
  strokeRect(13, 13, W - 26, H - 26, RULE, 2);
  strokeRect(20, 20, W - 40, H - 40, RULE, 1);
  drawMasthead();
  drawLead();
  drawBriefs();
  drawGrid();
  drawFooter();
}

function main(): void {
  drawPage();
  const png = encodePng();
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "entry.png"), png);
}

main();
