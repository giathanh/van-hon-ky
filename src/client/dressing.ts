// Builds the dressed frames as canvases, for the map and for the preview in the panel.
import { figureCode, heldWeapon, itemsOf, isRare, parseLook } from '../server/fashion-rules';
import { FIGURE_SCALE, FOOT } from './fx';
import { artUrl } from './repo-art';
import { CROWN_SPOT, FIST, HELD, LAYER, WEAPON_SPOT, dress, dressedKey, readDressed, treasureFor, wingsFor, type Dir, type Fist, type Held, type Spot } from './wardrobe';

const pictures = new Map<string, Promise<HTMLImageElement>>();
const picture = (key: string) => {
  let wait = pictures.get(key);
  if (!wait) {
    wait = new Promise((done, fail) => { const img = new Image(); img.onload = () => done(img); img.onerror = () => { pictures.delete(key); fail(new Error('No art: ' + key)); }; img.src = artUrl(key); });
    pictures.set(key, wait);
  }
  return wait;
};
const canvasOf = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const pixelsOf = (img: HTMLImageElement) => {
  const c = canvasOf(img.width, img.height), ctx = c.getContext('2d', { willReadFrequently: true })!; ctx.drawImage(img, 0, 0);
  return { c, ctx, px: ctx.getImageData(0, 0, img.width, img.height) };
};
function place(ctx: CanvasRenderingContext2D, img: CanvasImageSource & { width: number; height: number }, s: Spot) {
  const { width: w, height: h } = ctx.canvas, high = s.h * h, wide = img.width * high / img.height;
  ctx.save(); ctx.translate(s.x * w, s.y * h); ctx.rotate(s.angle * Math.PI / 180); if (s.flip) ctx.scale(-1, 1);
  ctx.drawImage(img, -wide / 2, -high / 2, wide, high); ctx.restore();
}
/** Puts the grip of a class weapon into the fist: behind the body, or over the robe with the fingers closed around it. */
function wield(ctx: CanvasRenderingContext2D, img: HTMLImageElement, held: Held, fist: Fist, step: number, hand: () => HTMLCanvasElement) {
  ctx.save();
  if (fist.under) ctx.globalCompositeOperation = 'destination-over';
  const [x, y] = fist.at[step]; ctx.translate(x, y); ctx.rotate((held.tilt + (fist.lean ?? 0)) * fist.side * Math.PI / 180); ctx.scale(fist.side, 1);
  ctx.drawImage(img, -held.grip[0] * img.width, -held.grip[1] * img.height);
  ctx.restore();
  if (!fist.under) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, 14, 0, 7); ctx.clip(); ctx.drawImage(hand(), 0, 0); ctx.restore(); } // the fingers, not the face
}

/** The frame of a dressedKey(): same size as the plain frame, with every body slot painted in. */
export async function composeFrame(key: string): Promise<HTMLCanvasElement> {
  const { code, frame } = readDressed(key)!, items = itemsOf(code), held = HELD[heldWeapon(code) ?? ''], [, kind, dir, step] = /^(charf?)-(down|left|right|up)-(\d)/.exec(frame)! as unknown as [string, 'char' | 'charf', Dir, string];
  const [base, layers, weapon, crown, carried] = await Promise.all([picture(frame), picture('lop/' + frame), items.vukhi?.art && picture(items.vukhi.art), items.toc?.art && picture(items.toc.art), held?.art && picture(held.art)]);
  const { c, ctx, px } = pixelsOf(base), mask = pixelsOf(layers).px.data.filter((_, i) => i % 4 === 0) as Uint8ClampedArray;
  dress(px, mask, items); ctx.putImageData(px, 0, 0);
  /** Only the pixels of one layer, to lay them over the weapon again. */
  const only = (layer: number) => {
    const part = canvasOf(c.width, c.height), over = new ImageData(new Uint8ClampedArray(px.data), c.width, c.height);
    mask.forEach((at, i) => { if (at !== layer) over.data[i * 4 + 3] = 0; });
    part.getContext('2d')!.putImageData(over, 0, 0);
    return part;
  };
  if (carried) wield(ctx, carried, held!, FIST[kind][dir], +step, () => only(LAYER.skin));
  if (weapon) {
    const spot = WEAPON_SPOT[dir];
    if (spot.under) { ctx.globalCompositeOperation = 'destination-over'; place(ctx, weapon, spot); ctx.globalCompositeOperation = 'source-over'; }
    else { // over the robe, under the long hair
      place(ctx, weapon, spot); ctx.drawImage(only(LAYER.toc), 0, 0);
    }
  }
  if (crown) place(ctx, crown, CROWN_SPOT[kind][dir]);
  return c;
}

const tinted = (img: HTMLImageElement, tint = 0xffffff) => {
  if (tint === 0xffffff) return img;
  const c = canvasOf(img.width, img.height), ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = '#' + tint.toString(16).padStart(6, '0'); ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'destination-in'; ctx.drawImage(img, 0, 0);
  return c;
};

/** One figure as it stands on the map, for the preview. `zoom` 1 is map size. */
export async function drawDoll(canvas: HTMLCanvasElement, gender: string, weapon: string, code: string, dir: Dir, zoom: number) {
  const items = itemsOf(code), frame = `${gender === 'nữ' ? 'charf' : 'char'}-${dir}-1`, body = figureCode(code, weapon);
  const [figure, right, left, ring, treasure, step] = await Promise.all([body ? composeFrame(dressedKey(body, frame)) : picture(frame),
    items.canh && picture('trang-suc/canh-phai'), items.canh && picture('trang-suc/canh-trai'), items.quang && picture(items.quang.art!), items.bao && picture(items.bao.art!), items.dau && picture('trang-suc/dau-chan')]);
  const ctx = canvas.getContext('2d')!, cx = canvas.width / 2, cy = canvas.height / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.setTransform(zoom, 0, 0, zoom, cx, cy); ctx.imageSmoothingQuality = 'high';
  if (ring) ctx.drawImage(tinted(ring, items.quang!.tint), -44, FOOT - 26, 88, 88 * ring.height / ring.width);
  if (step) for (const [x, y, a] of [[-26, 44, 0.9], [-34, 50, 0.6]]) { ctx.globalAlpha = a; ctx.drawImage(tinted(step, items.dau!.tint), x, y, 11, 8); ctx.globalAlpha = 1; }
  const { front, wings } = wingsFor(dir);
  const spread = () => { if (right && left) for (const w of wings) { ctx.save(); ctx.translate(w.x, w.y); ctx.rotate(w.angle * Math.PI / 180); ctx.drawImage(tinted(w.side > 0 ? right : left, items.canh!.tint), w.side > 0 ? 0 : -w.w, -w.h * 0.72, w.w, w.h); ctx.restore(); } };
  if (!front) spread();
  const w = figure.width * FIGURE_SCALE, h = figure.height * FIGURE_SCALE;
  ctx.imageSmoothingEnabled = zoom * FIGURE_SCALE < 1; ctx.drawImage(figure, -w / 2, -h / 2, w, h); ctx.imageSmoothingEnabled = true; // enlarged pixels keep hard edges
  if (front) spread();
  if (treasure) { const { x, y, h: high } = treasureFor(dir), wide = high * treasure.width / treasure.height; ctx.drawImage(treasure, x - wide / 2, y - high / 2, wide, high); }
}
export const rareLook = (code: string) => isRare(parseLook(code));
