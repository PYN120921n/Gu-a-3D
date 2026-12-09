import { CanvasTexture, LinearFilter, RepeatWrapping, SRGBColorSpace, type Texture } from "three";
import { BASE_GROSOR, BASE_MARGEN, MAPA_H, MAPA_W } from "@/modules/config";
import type { EdificioIdx } from "@/modules/datos";
import type { Arbol } from "@/modules/datos";
import { planoEstacionamiento, rectOrientado } from "./estacionamiento";
import { aleatorioEn, crearPrng } from "./prng";

/**
 * Texturas procedurales (solo navegador): suelo, fachada, placa y sombra de la mesa.
 * Equivalen a Escena.crearSuelo / crearFachada / crearPlaca / crearSombra del original.
 */

type Ctx = CanvasRenderingContext2D;

function lienzo(w: number, h: number): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext("2d")! };
}

function textura(canvas: HTMLCanvasElement, repetir = false): Texture {
  const t = new CanvasTexture(canvas);
  t.colorSpace = SRGBColorSpace;
  t.minFilter = LinearFilter;
  t.generateMipmaps = false;
  if (repetir) {
    t.wrapS = RepeatWrapping;
    t.wrapT = RepeatWrapping;
    t.generateMipmaps = true;
    t.minFilter = 1008; // LinearMipmapLinearFilter
  }
  t.anisotropy = 8;
  return t;
}

/** Fachada de un piso: una crujía con ventana, marco y losa. Se repite en los muros. */
export function crearFachada(): Texture {
  const { canvas, ctx } = lienzo(128, 96);
  ctx.fillStyle = "#EAE6DB";
  ctx.fillRect(0, 0, 128, 96);
  ctx.fillStyle = "#6C7A86";
  ctx.fillRect(26, 16, 76, 56);
  const g = ctx.createLinearGradient(0, 19, 0, 69);
  g.addColorStop(0, "#A9CBDB");
  g.addColorStop(1, "#7FA3B8");
  ctx.fillStyle = g;
  ctx.fillRect(29, 19, 70, 50);
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.moveTo(29, 19); ctx.lineTo(62, 19); ctx.lineTo(40, 69); ctx.lineTo(29, 69); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#6C7A86";
  ctx.fillRect(63, 19, 2, 50);
  ctx.fillStyle = "#CFC9BA";
  ctx.fillRect(0, 84, 128, 12);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  ctx.fillRect(0, 84, 128, 2);
  return textura(canvas, true);
}

/** Placa frontal de la mesa. */
export function crearPlaca(texto: string): Texture {
  const { canvas, ctx } = lienzo(1600, 120);
  ctx.fillStyle = "#3C4650";
  ctx.fillRect(0, 0, 1600, 120);
  ctx.fillStyle = "#E3B04B";
  ctx.fillRect(0, 0, 1600, 8);
  ctx.fillStyle = "#F7F4EB";
  ctx.font = "700 46px Lato, system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(texto, 800, 64);
  return textura(canvas);
}

/** Sombra difusa bajo la mesa. */
export function crearSombra(): Texture {
  const { canvas, ctx } = lienzo(256, 256);
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.38)");
  g.addColorStop(0.6, "rgba(0,0,0,0.14)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return textura(canvas);
}

const trazarPoligono = (ctx: Ctx, pts: ReadonlyArray<readonly [number, number]>, s: number, dx = 0, dy = 0) => {
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo((x + dx) * s, (y + dy) * s) : ctx.lineTo((x + dx) * s, (y + dy) * s)));
  ctx.closePath();
};

function pintarCancha(ctx: Ctx, b: EdificioIdx, s: number): void {
  const r = rectOrientado(b.poligono);
  const baloncesto = b.codigo === "CBAS";
  ctx.save();
  ctx.translate(r.cx * s, r.cy * s);
  ctx.rotate(r.ang);
  const L = r.largo * s;
  const A = r.ancho * s;
  ctx.fillStyle = baloncesto ? "#C46B4F" : "#5FA86B";
  ctx.fillRect(-L / 2, -A / 2, L, A);
  ctx.strokeStyle = "rgba(255,255,255,0.92)";
  ctx.lineWidth = 1.6 * s;
  ctx.strokeRect(-L / 2 + 3 * s, -A / 2 + 3 * s, L - 6 * s, A - 6 * s);
  ctx.beginPath();
  ctx.moveTo(0, -A / 2 + 3 * s);
  ctx.lineTo(0, A / 2 - 3 * s);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, Math.min(A, L) * 0.14, 0, Math.PI * 2);
  ctx.stroke();
  for (const sg of [-1, 1]) {
    const w = L * (baloncesto ? 0.2 : 0.16);
    const h = A * (baloncesto ? 0.36 : 0.5);
    ctx.strokeRect(sg < 0 ? -L / 2 + 3 * s : L / 2 - 3 * s - w, -h / 2, w, h);
  }
  ctx.restore();
}

function pintarEstacionamiento(ctx: Ctx, b: EdificioIdx, s: number): void {
  trazarPoligono(ctx, b.poligono, s);
  ctx.fillStyle = "#6A7178";
  ctx.fill();
  ctx.strokeStyle = "rgba(240,240,235,0.85)";
  ctx.lineWidth = 1.3 * s;
  ctx.beginPath();
  for (const [x0, y0, x1, y1] of planoEstacionamiento(b.codigo, b.poligono).segs) {
    ctx.moveTo(x0 * s, y0 * s);
    ctx.lineTo(x1 * s, y1 * s);
  }
  ctx.stroke();
}

export interface OpcionesSuelo {
  edificios: readonly EdificioIdx[];
  arboles: readonly Arbol[];
  /** URL de la capa de caminos (WebP con transparencia, 2× el croquis). */
  caminosUrl: string;
}

/**
 * Suelo de la maqueta a 2× el croquis: pasto con manchas, caminos, estacionamientos, canchas y
 * sombras horneadas de edificios y árboles.
 */
export async function crearSuelo(op: OpcionesSuelo): Promise<Texture> {
  const S = 2;
  const { canvas, ctx } = lienzo(MAPA_W * S, MAPA_H * S);
  const rnd = crearPrng(7);

  ctx.fillStyle = "#7EA864";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < 4200; i++) {
    const x = rnd() * canvas.width;
    const y = rnd() * canvas.height;
    const r = aleatorioEn(rnd, 10, 46);
    ctx.fillStyle = rnd() < 0.5 ? "rgba(96,146,78,0.10)" : "rgba(158,196,116,0.09)";
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * aleatorioEn(rnd, 0.55, 1), rnd() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 16000; i++) {
    const x = rnd() * canvas.width;
    const y = rnd() * canvas.height;
    ctx.strokeStyle = rnd() < 0.5 ? "rgba(88,138,72,0.35)" : "rgba(160,198,118,0.35)";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + aleatorioEn(rnd, -3, 3), y - aleatorioEn(rnd, 2, 6));
    ctx.stroke();
  }

  // Caminos (capa PNG/WebP con alfa). tint(212) del original ≈ oscurecer 17 %.
  try {
    const img = new Image();
    img.src = op.caminosUrl;
    await img.decode();
    ctx.save();
    if ("filter" in ctx) ctx.filter = "brightness(0.83)";
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    ctx.restore();
  } catch {
    // Sin la capa de caminos el suelo sigue siendo utilizable.
  }

  // Sombras horneadas (luz desde el suroeste: la sombra cae al este-norte).
  const sombra = lienzo(canvas.width, canvas.height);
  sombra.ctx.fillStyle = "rgba(20,30,40,0.30)";
  for (const b of op.edificios) {
    if (b.es_zona) continue;
    const k = b.alto * 0.56;
    for (let i = 0; i <= 6; i++) {
      trazarPoligono(sombra.ctx, b.poligono, S, k * (i / 6), -k * 0.78 * (i / 6));
      sombra.ctx.fill();
    }
  }
  sombra.ctx.fillStyle = "rgba(20,40,20,0.26)";
  for (const t of op.arboles) {
    sombra.ctx.beginPath();
    sombra.ctx.ellipse((t.x + t.r * 0.28) * S, (t.y - t.r * 0.2) * S, t.r * 0.95 * S, t.r * 0.7 * S, 0, 0, Math.PI * 2);
    sombra.ctx.fill();
  }

  for (const b of op.edificios) {
    if (b.codigo === "ESTA" || b.codigo === "ESTP") pintarEstacionamiento(ctx, b, S);
    else if (b.codigo === "CBAS" || b.codigo === "CDEP") pintarCancha(ctx, b, S);
  }

  ctx.save();
  if ("filter" in ctx) ctx.filter = "blur(2.2px)";
  ctx.drawImage(sombra.canvas, 0, 0);
  ctx.restore();

  return textura(canvas);
}

export const MARGEN_MESA = BASE_MARGEN;
export const GROSOR_MESA = BASE_GROSOR;
