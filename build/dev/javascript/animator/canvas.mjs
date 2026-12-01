import { encodeGif } from "./gif_encoder.mjs";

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
// Pan offset in canvas backing-store pixels (applied after centering). Lets
// you scroll around a zoomed-in drawing; reset when zoom returns to 1×.
let panX = 0;
let panY = 0;
// Gleam callback: floored clock (tenths) whenever it changes, for live redraw.
let onClockTick = null;
let lastReportedClock = -1;
// When true (Spin toggle), clock keeps advancing past endClock so drawings
// that rotate with `clock` can spin continuously after the reveal finishes.
let keepClockRunning = false;

const TENTHS_PER_SECOND = 10;
// How many frames (about 10 seconds' worth) to wait for the canvas to appear
// before reporting that it hasn't.
const MAX_FRAMES_WITHOUT_CANVAS = 600;
// Opaque fill when a drawing has no Background (matches the app chrome).
const EXPORT_FALLBACK_BG = "#0f0f1e";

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

// Allow the animation clock to run past the last path's finish time.
// Used while auto-spin is on so `clock` in draw code never freezes.
export function setKeepClockRunning(on) {
  keepClockRunning = !!on;
}

// Scale all paths around the canvas centre. Background stays full-bleed.
// At 1× the view is recentered (pan cleared); above 1×, wheel/drag can pan.
export function setZoom(z) {
  const n = Number(z);
  zoom = Number.isFinite(n) && n > 0 ? n : 1;
  if (zoom <= 1) {
    panX = 0;
    panY = 0;
  } else {
    clampPan();
  }
  updateCanvasCursor();
}

function clampPan() {
  if (!canvas || zoom <= 1) {
    panX = 0;
    panY = 0;
    return;
  }
  // How far the zoomed world sticks out past the viewport on each side.
  const maxX = (canvas.width / 2) * (zoom - 1);
  const maxY = (canvas.height / 2) * (zoom - 1);
  panX = clamp(panX, -maxX, maxX);
  panY = clamp(panY, -maxY, maxY);
}

function updateCanvasCursor() {
  if (!canvas) return;
  canvas.style.cursor = zoom > 1 ? "grab" : "";
  canvas.title =
    zoom > 1
      ? "Scroll or drag to pan while zoomed in"
      : "";
}

/// Attach wheel (scroll) and drag listeners so a zoomed canvas can be panned.
function bindPanControls(el) {
  if (el._animatorPanBound) return;
  el._animatorPanBound = true;

  el.addEventListener(
    "wheel",
    (e) => {
      if (zoom <= 1) return;
      e.preventDefault();
      const dpr = window.devicePixelRatio || 1;
      // Scroll down → look at lower content → move world origin up on screen.
      let dx = e.deltaX * dpr;
      let dy = e.deltaY * dpr;
      // Shift+wheel: treat vertical wheel as horizontal pan.
      if (e.shiftKey && dx === 0 && dy !== 0) {
        dx = dy;
        dy = 0;
      }
      panX -= dx;
      panY -= dy;
      clampPan();
    },
    { passive: false },
  );

  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  el.addEventListener("pointerdown", (e) => {
    if (zoom <= 1 || e.button !== 0) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    el.style.cursor = "grabbing";
    try {
      el.setPointerCapture(e.pointerId);
    } catch (_) {
      /* ignore */
    }
  });
  el.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dpr = window.devicePixelRatio || 1;
    panX += (e.clientX - lastX) * dpr;
    panY += (e.clientY - lastY) * dpr;
    lastX = e.clientX;
    lastY = e.clientY;
    clampPan();
  });
  const endDrag = () => {
    if (!dragging) return;
    dragging = false;
    updateCanvasCursor();
  };
  el.addEventListener("pointerup", endDrag);
  el.addEventListener("pointercancel", endDrag);
}

// Subscribe to integer clock changes (animation time in tenths of a second).
export function onClock(callback) {
  onClockTick = typeof callback === "function" ? callback : null;
  lastReportedClock = -1;
}

function reportClock() {
  const t = Math.floor(clock);
  if (onClockTick && t !== lastReportedClock) {
    lastReportedClock = t;
    onClockTick(t);
  }
}

// Jump the animation back to the start (empty canvas).
export function resetClock() {
  clock = 0;
  lastReportedClock = -1;
  reportClock();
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
  lastReportedClock = -1;
  reportClock();
}

function frame(ts) {
  // Cap dt so a backgrounded/paused tab can't jump the clock far ahead.
  const dt = Math.min((ts - lastTs) / 1000, 0.1);
  lastTs = ts;
  // The clock runs forward, each path drawing in over its window and then
  // staying; there is no loop back to an empty canvas. Reverse rewinds only as
  // far as the start (0). Forward normally stops at endClock once every path
  // has finished — unless keepClockRunning (Spin), so live `clock` redraws
  // can keep rotating after the reveal. Each redraw replaces the previous
  // pose (canvas is cleared); nothing is accumulated as trails.
  clock += dt * rate * TENTHS_PER_SECOND;
  const hi =
    keepClockRunning || !Number.isFinite(drawing.endClock)
      ? Infinity
      : drawing.endClock;
  clock = clamp(clock, 0, hi);
  reportClock();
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
    bindPanControls(el);
    updateCanvasCursor();
  }
  return true;
}

function render() {
  if (!findCanvas() || !drawing) return;
  ensureSize();
  paint(ctx, canvas.width, canvas.height, false);
}

/// Paint the current drawing into any 2D context (live canvas or GIF export).
/// `opaque` forces a solid backdrop (needed for GIF/PNG so frames aren't blank).
function paint(target, w, h, opaque) {
  target.setTransform(1, 0, 0, 1, 0, 0);
  if (drawing.background) {
    target.fillStyle = drawing.background;
    target.fillRect(0, 0, w, h);
  } else if (opaque) {
    target.fillStyle = EXPORT_FALLBACK_BG;
    target.fillRect(0, 0, w, h);
  } else {
    target.clearRect(0, 0, w, h);
  }
  // Draw functions work in a 0..1000 world centred on the origin: scale it to
  // fill the canvas and translate (0, 0) to the middle, then apply zoom so
  // strokes/fills/text grow together while the background stays put. panX/panY
  // shift that centre so a zoomed view can be scrolled.
  const sx = (w / 1000) * zoom;
  const sy = (h / 1000) * zoom;
  target.setTransform(sx, 0, 0, sy, w / 2 + panX, h / 2 + panY);
  target.lineCap = "round";
  target.lineJoin = "round";
  for (const p of drawing.paths) {
    const u = penU(p);
    if (clock >= p.start && p.style !== "hold") {
      drawUpToU(target, p, u);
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
function drawUpToU(target, p, u) {
  if (p.style === "text") {
    drawText(target, p, u);
    return;
  }
  const pts = p.pts;
  const count = pts.length / 2;
  if (count < 2) return;
  const segs = count - 1;
  const f = u * segs;
  const k = Math.min(segs, Math.floor(f));
  target.beginPath();
  target.moveTo(pts[0], pts[1]);
  for (let i = 1; i <= k; i++) target.lineTo(pts[2 * i], pts[2 * i + 1]);
  const frac = f - k;
  if (k < segs && frac > 0) {
    const ax = pts[2 * k];
    const ay = pts[2 * k + 1];
    const bx = pts[2 * k + 2];
    const by = pts[2 * k + 3];
    target.lineTo(ax + (bx - ax) * frac, ay + (by - ay) * frac);
  }
  if (p.style === "fill") {
    target.closePath();
    target.fillStyle = p.color;
    target.fill();
  } else {
    target.lineWidth = p.thickness;
    target.strokeStyle = p.color;
    target.stroke();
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
function drawText(target, p, u) {
  if (u <= 0) return;
  const pts = p.pts;
  if (pts.length < 2) return;
  const x = pts[0];
  const y = pts[1];
  target.save();
  target.globalAlpha = u;
  target.translate(x, y);
  if (p.angle) target.rotate((p.angle * Math.PI) / 180);
  target.font = textFont(p.kind, p.font);
  target.textAlign = "center";
  target.textBaseline = "middle";
  const metrics = target.measureText(p.text || "");
  const ascent = metrics.actualBoundingBoxAscent || 20;
  const descent = metrics.actualBoundingBoxDescent || 8;
  const padX = 18;
  const padY = 12;
  const w = Math.max(metrics.width, 1) + padX * 2;
  const h = ascent + descent + padY * 2;
  if (p.box_color) {
    target.fillStyle = p.box_color;
    target.fillRect(-w / 2, -h / 2, w, h);
  }
  target.fillStyle = p.color;
  target.fillText(p.text || "", 0, 0);
  target.restore();
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function safeName(name) {
  const base = String(name || "drawing")
    .trim()
    .replace(/[^\w\-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return base || "drawing";
}

/// Snapshot the current canvas frame as a PNG download.
export function exportPng(name) {
  if (!findCanvas() || !drawing) return;
  render();
  // Composite onto an opaque backdrop so transparent areas aren't black in viewers.
  const out = document.createElement("canvas");
  out.width = canvas.width;
  out.height = canvas.height;
  const octx = out.getContext("2d");
  octx.fillStyle = drawing.background || EXPORT_FALLBACK_BG;
  octx.fillRect(0, 0, out.width, out.height);
  octx.drawImage(canvas, 0, 0);
  out.toBlob((blob) => {
    if (blob) downloadBlob(blob, safeName(name) + ".png");
  }, "image/png");
}

// Square GIF export size. Higher = sharper (and larger files).
const GIF_SIDE = 800;

// Lazy offscreen target so GIF frames do not depend on the live DOM canvas,
// and so importing this module under Node (gleam test) does not touch `document`.
let exportCanvas = null;
let exportCtx = null;

function ensureExportTarget() {
  if (typeof document === "undefined") return null;
  if (!exportCanvas) {
    exportCanvas = document.createElement("canvas");
    exportCtx = exportCanvas.getContext("2d", { willReadFrequently: true });
  }
  if (exportCanvas.width !== GIF_SIDE || exportCanvas.height !== GIF_SIDE) {
    exportCanvas.width = GIF_SIDE;
    exportCanvas.height = GIF_SIDE;
  }
  return exportCtx;
}

function snapshotSquareFrame() {
  const target = ensureExportTarget();
  if (!drawing || !target) {
    return new Uint8ClampedArray(GIF_SIDE * GIF_SIDE * 4);
  }
  paint(target, GIF_SIDE, GIF_SIDE, true);
  return target.getImageData(0, 0, GIF_SIDE, GIF_SIDE).data.slice();
}

function downloadGif(name, frames, delayCs) {
  if (!frames.length) return;
  try {
    const blob = encodeGif(frames, GIF_SIDE, GIF_SIDE, delayCs);
    downloadBlob(blob, safeName(name) + ".gif");
  } catch (err) {
    console.error("GIF export failed:", err);
  }
}

/// Record the reveal 0→end as one Forever-looping GIF (one canvas, moving picture).
export function exportGif(name) {
  if (!drawing) return;
  const end = Number.isFinite(drawing.endClock) ? drawing.endClock : 0;
  const savedClock = clock;
  const savedCallback = onClockTick;
  onClockTick = null;

  const maxFrames = 60;
  const step = end <= 0 ? 1 : Math.max(1, end / Math.max(1, maxFrames - 1));
  const delayCs = Math.max(3, Math.round((step / TENTHS_PER_SECOND) * 100));
  const frames = [];

  for (let t = 0; t <= end + 1e-6; t += step) {
    clock = Math.min(t, end);
    frames.push(snapshotSquareFrame());
  }

  clock = savedClock;
  onClockTick = savedCallback;
  reportClock();
  render();

  downloadGif(name, frames, delayCs);
}

// Spin GIF: Gleam redraws each rotated pose; we snapshot the full finished figure.
let spinGif = null;

/// Begin a Forever-looping spin GIF (one file / one canvas / moving picture).
export function gifCaptureStart(name, delayCs) {
  spinGif = {
    name: safeName(name),
    delayCs: Math.max(3, delayCs | 0),
    frames: [],
  };
}

/// Snapshot at the current animation clock (partial reveal or finished pose).
export function gifCaptureFrame() {
  if (!spinGif || !drawing) return;
  spinGif.frames.push(snapshotSquareFrame());
}

/// Jump the canvas clock (tenths). Used while sampling GIF frames from the start.
export function setClock(t) {
  const n = Number(t);
  clock = Number.isFinite(n) && n > 0 ? n : 0;
  lastReportedClock = -1;
}

/// End of the current drawing's reveal timeline (or 0 if unknown).
export function getEndClock() {
  return drawing && Number.isFinite(drawing.endClock) ? drawing.endClock : 0;
}

/// Encode and download one Forever-looping GIF file.
export function gifCaptureFinish() {
  if (!spinGif) return;
  const { name, delayCs, frames } = spinGif;
  spinGif = null;
  downloadGif(name, frames, delayCs);
}

