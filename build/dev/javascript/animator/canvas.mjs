// The canvas animation loop. The renderer is kept out of Lustre's virtual DOM:
// Gleam computes the full curve of every path once (whenever the code or
// `shape_slider` changes) and pushes it here via `setDrawing`. A single
// requestAnimationFrame loop owns the clock and, each frame, reveals a growing
// prefix of the precomputed points straight to the 2D context. So per frame
// there is no geometry work and no vdom diffing — just canvas strokes — which
// is what lets many paths animate at high frames per second.
//
// Values cross the Gleam/JS boundary directly — no JSON: a Gleam record arrives
// as an object with named fields, and a Gleam list is iterable.


let canvas = null;
let ctx = null;
// { paths: [{ pts, thickness, color, start, end, style }], endClock, background }
// background is an CSS color string or null (clear to the page behind the canvas).
let drawing = null;
let rate = 1; // a multiple of normal speed; negative plays the drawing backward
let clock = 0; // the drawing's time, in tenths of a second, in [0, endClock]
let lastTs = 0;
let running = false;
let framesWithoutCanvas = 0;
// Camera zoom around the world origin. Background fill is not zoomed.
let zoom = 1;

const TENTHS_PER_SECOND = 10;
// How many frames (about 10 seconds' worth) to wait for the canvas to appear
// before reporting that it hasn't.
const MAX_FRAMES_WITHOUT_CANVAS = 600;

// Replace the drawing being animated. `pathList` is the List(RenderPath) built
// by render.gleam; each path's points are packed into a flat Float64Array so
// the per-frame draw loop touches only contiguous numbers.
export function setDrawing(pathList) {
  const paths = [];
  // Last Background wins; drawn underneath every path.
  let background = null;
  for (const p of pathList) {
    const style = p.style || "stroke";
    if (style === "background") {
      background = p.color;
      continue;
    }
    const flat = [];
    for (const q of p.points) flat.push(q.x, q.y);
    paths.push({
      pts: new Float64Array(flat),
      thickness: p.thickness,
      color: p.color,
      start: p.start,
      end: p.end,
      style,
      text: p.text || "",
      kind: p.kind || "body",
      font: p.font || "sans",
      box_color: p.box_color || "",
      angle: p.angle || 0,
    });
  }
  // Keep the current clock across drawing swaps: dragging the shape slider on an
  // already-finished drawing shows the new shape complete, rather than restarting.
  // `endClock` is the moment the last path finishes drawing, past which the frame
  // loop holds time still (see frame).
  drawing = { paths, endClock: drawingEndClock(paths), background };
  if (!running) {
    running = true;
    lastTs = performance.now();
    requestAnimationFrame(frame);
  }
}

// The clock at which every path has fully drawn — the largest per-path finish
// time (u = 1). A path finishes at its `end` time, or right at `start` when it
// has no positive duration (end ≤ start, an instant path). An empty drawing
// has nothing to finish, so time runs on unbounded (Infinity).
function drawingEndClock(paths) {
  let end = Infinity;
  for (const p of paths) {
    const finish = Math.max(p.start, p.end);
    end = end === Infinity ? finish : Math.max(end, finish);
  }
  return end;
}

export function setSpeed(r) {
  rate = r;
}

// Scale all paths around the canvas centre. Background stays full-bleed.
export function setZoom(z) {
  const n = Number(z);
  zoom = Number.isFinite(n) && n > 0 ? n : 1;
}

// Jump the animation back to the start (empty canvas).
export function resetClock() {
  clock = 0;
}

// Restart playback for the current rate: forward starts empty (clock 0);
// reverse starts from the finished drawing (endClock) and rewinds.
export function restartClock() {
  if (
    rate < 0 &&
    drawing &&
    Number.isFinite(drawing.endClock)
  ) {
    clock = drawing.endClock;
  } else {
    clock = 0;
  }
}

function frame(ts) {
  // Cap dt so a backgrounded/paused tab can't jump the clock far ahead.
  const dt = Math.min((ts - lastTs) / 1000, 0.1);
  lastTs = ts;
  // The clock runs forward, each path drawing in over its window and then
  // staying; there is no loop back to an empty canvas. It is bounded at both
  // ends: reverse rewinds only as far as the start (0), and forward stops the
  // instant the last path has fully drawn (endClock), so time never runs on past
  // a finished drawing.
  clock += dt * rate * TENTHS_PER_SECOND;
  clock = clamp(clock, 0, drawing.endClock);
  render();
  requestAnimationFrame(frame);
}

// Match the backing store to the element's CSS size (× device pixel ratio) so
// the drawing stays crisp; only touched when the size actually changes.
function ensureSize() {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.round(canvas.clientWidth * dpr);
  const h = Math.round(canvas.clientHeight * dpr);
  if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
    canvas.width = w;
    canvas.height = h;
  }
}

// Find the page's canvas, which Lustre can add to the page after the first drawing
// arrives. Returns whether it is there.
function findCanvas() {
  const el = document.getElementById("animation-canvas");
  if (!el) {
    framesWithoutCanvas += 1;
    if (framesWithoutCanvas === MAX_FRAMES_WITHOUT_CANVAS) {
      console.error('The page has no <canvas id="animation-canvas"> element to draw on.');
    }
    return false;
  }
  if (el !== canvas) {
    canvas = el;
    ctx = canvas.getContext("2d");
  }
  return true;
}

function render() {
  if (!findCanvas()) return;
  ensureSize();
  const w = canvas.width;
  const h = canvas.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (drawing.background) {
    ctx.fillStyle = drawing.background;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.clearRect(0, 0, w, h);
  }
  // Draw functions work in a 0..1000 world centred on the origin: scale it to
  // fill the canvas and translate (0, 0) to the middle, then apply zoom so
  // strokes/fills/text grow together while the background stays put.
  const s = { w: w / 1000, h: h / 1000 };
  ctx.setTransform(s.w * zoom, 0, 0, s.h * zoom, w / 2, h / 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const p of drawing.paths) {
    // Each path is revealed by a parameter u ∈ [0, 1] that advances at a steady
    // rate. A path is complete once u reaches 1.
    const u = penU(p);
    // `u` clamps to 0 both before a path starts and at the very instant it
    // does, so it can't tell "not yet" from "just begun". Gate on the start
    // time instead, so a just-begun path is shown at rest at u = 0
    // rather than staying hidden until the clock advances.
    if (clock >= p.start) {
      drawUpToU(p, u);
    }
  }
}

// How much of a path is revealed now: its parameter u ∈ [0, 1], advancing
// linearly from its start time to its end time — 0 before it starts, 1 once
// done. A path with no positive duration (end ≤ start) appears complete the
// moment it starts.
function penU(p) {
  const duration = p.end - p.start;
  if (duration <= 0) return clock >= p.start ? 1 : 0;
  const u = (clock - p.start) / duration;
  return u < 0 ? 0 : u > 1 ? 1 : u;
}

function clamp(x, lo, hi) {
  return x < lo ? lo : x > hi ? hi : x;
}

// Stroke the first `u` fraction of a path's polyline, interpolating the final
// partial segment so the curve reveals smoothly rather than a vertex at a time.
function drawUpToU(p, u) {
  if (p.style === "text") {
    drawText(p, u);
    return;
  }
  const pts = p.pts;
  const count = pts.length / 2;
  if (count < 2) return;
  const segs = count - 1;
  const f = u * segs;
  const k = Math.min(segs, Math.floor(f));
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 1; i <= k; i++) ctx.lineTo(pts[2 * i], pts[2 * i + 1]);
  const frac = f - k;
  if (k < segs && frac > 0) {
    const ax = pts[2 * k];
    const ay = pts[2 * k + 1];
    const bx = pts[2 * k + 2];
    const by = pts[2 * k + 3];
    ctx.lineTo(ax + (bx - ax) * frac, ay + (by - ay) * frac);
  }
  if (p.style === "fill") {
    ctx.closePath();
    ctx.fillStyle = p.color;
    ctx.fill();
  } else {
    ctx.lineWidth = p.thickness;
    ctx.strokeStyle = p.color;
    ctx.stroke();
  }
}

function typeface(font) {
  if (font === "serif") return 'Georgia, "Times New Roman", serif';
  if (font === "mono") return '"SF Mono", Menlo, Consolas, monospace';
  if (font === "cursive") return '"Segoe Script", "Apple Chancery", cursive';
  return '"Segoe UI", system-ui, sans-serif';
}

function textFont(kind, font) {
  const face = typeface(font);
  if (kind === "title") return `bold 56px ${face}`;
  if (kind === "caption") return `italic 24px ${face}`;
  return `32px ${face}`;
}

// Fade text in with u; optional box_color draws a padded rect behind the glyphs.
function drawText(p, u) {
  if (u <= 0) return;
  const pts = p.pts;
  if (pts.length < 2) return;
  const x = pts[0];
  const y = pts[1];
  ctx.save();
  ctx.globalAlpha = u;
  ctx.translate(x, y);
  if (p.angle) ctx.rotate((p.angle * Math.PI) / 180);
  ctx.font = textFont(p.kind, p.font);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const metrics = ctx.measureText(p.text || "");
  const ascent = metrics.actualBoundingBoxAscent || 20;
  const descent = metrics.actualBoundingBoxDescent || 8;
  const padX = 18;
  const padY = 12;
  const w = Math.max(metrics.width, 1) + padX * 2;
  const h = ascent + descent + padY * 2;
  if (p.box_color) {
    ctx.fillStyle = p.box_color;
    ctx.fillRect(-w / 2, -h / 2, w, h);
  }
  ctx.fillStyle = p.color;
  ctx.fillText(p.text || "", 0, 0);
  ctx.restore();
}

