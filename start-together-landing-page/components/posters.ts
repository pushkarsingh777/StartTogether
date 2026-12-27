import * as THREE from "three";
import { ACCENT, GREY, INK, MID, PALE, STRONG, WHITE } from "./palette";

const W = 640;
const H = 800;

type Ctx = CanvasRenderingContext2D;
type Draw = (c: Ctx, type: (size: number, weight?: number) => void) => void;

const fill = (c: Ctx, color: string) => { c.fillStyle = color; c.fillRect(0, 0, W, H); };
const block = (c: Ctx, color: string, x: number, y: number, w: number, h: number, r = 24) => {
  c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
};
const disc = (c: Ctx, color: string, x: number, y: number, r: number) => {
  c.fillStyle = color; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
};
const say = (c: Ctx, color: string, lines: string[], x: number, y: number, step: number) => {
  c.fillStyle = color; lines.forEach((line, i) => c.fillText(line, x, y + i * step));
};

// What the three agents make: judgements, products and posts. All sample content.
const POSTERS: Draw[] = [
  (c, type) => { // judgement: yes
    fill(c, ACCENT); disc(c, INK, 450, 560, 250);
    c.strokeStyle = ACCENT; c.lineWidth = 62; c.lineCap = c.lineJoin = "round";
    c.beginPath(); c.moveTo(335, 565); c.lineTo(425, 655); c.lineTo(575, 465); c.stroke();
    type(168); say(c, INK, ["Worth", "it."], 36, 178, 146);
  },
  (c, type) => { // product: food subscription app
    fill(c, WHITE); block(c, MID, 40, 40, 560, 330, 40);
    disc(c, WHITE, 320, 205, 128); disc(c, ACCENT, 320, 205, 96); disc(c, PALE, 356, 176, 36); disc(c, INK, 280, 232, 26);
    type(76); say(c, INK, ["Pause lunch", "any day"], 40, 470, 78);
    block(c, INK, 40, 624, 560, 116, 58); type(44, 600); say(c, WHITE, ["Start for ₹699"], 164, 697, 0);
  },
  (c, type) => { // repeating type
    fill(c, STRONG); type(212);
    for (let i = 0; i < 6; i++) { c.save(); c.translate(24, 150 + i * 138); c.transform(1, 0, Math.sin(i * 1.1) * 0.35, 1, 0, 0); say(c, i % 2 ? PALE : WHITE, ["BUILD"], 0, 0, 0); c.restore(); }
  },
  (c, type) => { // the gap
    fill(c, PALE);
    for (let i = 9; i > 0; i--) disc(c, i % 2 ? INK : PALE, 320, 480, i * 42);
    disc(c, ACCENT, 320, 480, 40); type(150); say(c, INK, ["The gap"], 28, 146, 0);
  },
  (c, type) => { // code
    fill(c, "#17171c"); const rows: [string, number, number][] = [[PALE, 0, 150], [WHITE, 40, 300], [ACCENT, 40, 210], [GREY, 80, 330], [WHITE, 80, 180], [MID, 80, 260], [GREY, 40, 120], [ACCENT, 0, 230], [WHITE, 40, 350], [PALE, 40, 190]];
    rows.forEach(([color, x, w], i) => { block(c, color, 50 + x, 60 + i * 50, w, 24, 12); if (i % 3) block(c, "#4a4a55", 66 + x + w, 60 + i * 50, 110, 24, 12); });
    type(88); say(c, WHITE, ["First", "version"], 46, 672, 84);
  },
  (c, type) => { // launch post
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, MID); g.addColorStop(1, PALE); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(320, 330); c.fillStyle = ACCENT; c.beginPath();
    for (let i = 0; i < 32; i++) { const a = (i / 32) * Math.PI * 2, r = i % 2 ? 205 : 262; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
    c.fill(); c.rotate(-0.16); type(112); c.textAlign = "center"; say(c, INK, ["We’re", "live"], 0, -8, 100); c.restore();
    type(56, 600); say(c, INK, ["Tell a friend", "who needs this"], 44, 680, 62);
  },
  (c, type) => { // rivals chart
    fill(c, GREY); [560, 470, 400, 330, 250].forEach((h, i) => block(c, i === 4 ? ACCENT : INK, 40 + i * 114, H - h, 100, h + 40, 20));
    type(96); say(c, INK, ["10 rivals"], 36, 116, 0);
  },
  (c, type) => { // judgement: no
    fill(c, INK); c.strokeStyle = MID; c.lineWidth = 92; c.lineCap = "round";
    c.beginPath(); c.moveTo(130, 330); c.lineTo(510, 710); c.moveTo(510, 330); c.lineTo(130, 710); c.stroke();
    type(190); say(c, WHITE, ["Not yet"], 24, 200, 0); 
  },
  (c, type) => { // customer
    fill(c, MID); disc(c, WHITE, 210, 500, 170); disc(c, WHITE, 440, 500, 170); disc(c, INK, 260, 530, 84); disc(c, INK, 490, 530, 84); disc(c, WHITE, 288, 500, 24); disc(c, WHITE, 518, 500, 24);
    type(126); say(c, INK, ["Who wants", "this?"], 30, 136, 118);
  },
  (c, type) => { // founder post
    fill(c, WHITE); disc(c, STRONG, 104, 112, 60); block(c, INK, 192, 78, 210, 28, 14); block(c, "#b9b8b2", 192, 124, 140, 20, 10);
    type(190); say(c, STRONG, ["Day", "one."], 30, 392, 172); [560, 500, 330].forEach((w, i) => block(c, "#cfcec8", 40, 636 + i * 44, w, 22, 11));
  },
];

export async function makePosters() {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--display") || "sans-serif";
  await Promise.all([600, 800].map((w) => document.fonts.load(`${w} 40px ${family}`))).catch(() => {});
  return POSTERS.map((draw) => {
    const canvas = document.createElement("canvas");
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext("2d")!;
    draw(c, (size, weight = 800) => { c.font = `${weight} ${size}px ${family}`; c.letterSpacing = `${-size * 0.04}px`; });
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    return texture;
  });
}
