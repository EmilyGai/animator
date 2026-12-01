//// Convert each shape into a list of points called a RenderPath.

import gleam/float
import gleam/int
import gleam/list
import shape.{
  type Path, type Point, Background, Circle, ColorLine, CosCurve, CubicCurve,
  Ellipse, Fill, Hold, Line, Outline, Path, Point, QuadraticCurve, QuarticCurve,
  Rectangle, RegularPolygon, Rotate, RotateAt, Scale, SinCurve, Text,
  Translate, Triangle,
}

/// One path as canvas.mjs setDrawing consumes it (field by field): the
/// polyline, colour/width, reveal window, and draw style — `"stroke"`,
/// `"fill"`, `"background"`, or `"text"`. Text paths also carry `text`,
/// `kind`, `font`, `angle` (degrees), and optional `box_color`.
pub type RenderPath {
  RenderPath(
    points: List(Point),
    thickness: Float,
    color: String,
    start: Float,
    end: Float,
    style: String,
    text: String,
    kind: String,
    font: String,
    box_color: String,
    angle: Float,
  )
}

// ── The canvas (canvas.mjs) ───────────────────────────────────────────────────

/// Replace the drawing being animated in the page's
/// `<canvas id="animation-canvas">` element. If that element doesn't appear within
/// about 10 seconds, this logs an error to the browser console. This keeps the
/// current time, so a drawing that replaces a finished one appears complete. To
/// animate it from the start, also call reset_clock.
@external(javascript, "./canvas.mjs", "setDrawing")
pub fn set_drawing(paths: List(RenderPath)) -> Nil

/// Set the animation's speed, as a multiple of its normal speed: 1.0 is normal and
/// is where it starts, 0.0 pauses, and a negative rate plays it backward.
/// Time stops at the start of the drawing and when its last path finishes, so
/// playing a finished drawing again takes a call to reset_clock.
@external(javascript, "./canvas.mjs", "setSpeed")
pub fn set_speed(rate: Float) -> Nil

/// When True, the canvas clock keeps advancing past the last path finish so
/// drawings that rotate with `clock` can spin continuously (Spin toggle).
@external(javascript, "./canvas.mjs", "setKeepClockRunning")
pub fn set_keep_clock_running(on: Bool) -> Nil

/// Camera zoom around the world origin. Background colour is not zoomed.
@external(javascript, "./canvas.mjs", "setZoom")
pub fn set_zoom(zoom: Float) -> Nil

/// Jump the animation back to its start, where the canvas is empty.
@external(javascript, "./canvas.mjs", "resetClock")
pub fn reset_clock() -> Nil

/// Restart for the current speed: clock 0 when playing forward, or the
/// finished drawing (end of the timeline) when speed is negative so reverse
/// playback rewinds from a complete image.
@external(javascript, "./canvas.mjs", "restartClock")
pub fn restart_clock() -> Nil

/// Register a callback invoked when the floored animation clock (tenths) changes.
@external(javascript, "./canvas.mjs", "onClock")
pub fn on_clock(callback: fn(Int) -> Nil) -> Nil

/// Download the current canvas frame as a PNG named after the drawing.
@external(javascript, "./canvas.mjs", "exportPng")
pub fn export_png(name: String) -> Nil

/// Download an animated GIF of the reveal from clock 0 through the last path
/// (loops forever).
@external(javascript, "./canvas.mjs", "exportGif")
pub fn export_gif(name: String) -> Nil

/// Start a spin GIF capture session (Gleam redraws each pose, then snapshots).
@external(javascript, "./canvas.mjs", "gifCaptureStart")
pub fn gif_capture_start(name: String, delay_cs: Int) -> Nil

/// Snapshot the current canvas into the open spin GIF capture.
@external(javascript, "./canvas.mjs", "gifCaptureFrame")
pub fn gif_capture_frame() -> Nil

/// Finish the spin GIF and download it (loops forever).
@external(javascript, "./canvas.mjs", "gifCaptureFinish")
pub fn gif_capture_finish() -> Nil

/// Set the canvas animation clock (tenths of a second).
@external(javascript, "./canvas.mjs", "setClock")
pub fn set_clock(t: Float) -> Nil

/// End time of the current drawing's reveal (tenths), or 0.
@external(javascript, "./canvas.mjs", "getEndClock")
pub fn get_end_clock() -> Float

@external(javascript, "./math_ffi.mjs", "sin")
fn sin(x: Float) -> Float

@external(javascript, "./math_ffi.mjs", "cos")
fn cos(x: Float) -> Float

@external(javascript, "./math_ffi.mjs", "pi")
fn pi() -> Float

pub fn render_path(path: Path, default_color: String) -> RenderPath {
  case path.shape {
    Background(r, g, b_chan) ->
      blank_path(rgb_css(r, g, b_chan), "background")
    Hold ->
      RenderPath(
        [],
        0.0,
        "",
        path.start,
        path.end,
        "hold",
        "",
        "",
        "",
        "",
        0.0,
      )
    Rotate(inner, degrees) -> {
      let base =
        render_path(Path(inner, path.start, path.end, path.thickness), default_color)
      apply_rotation(base, degrees, centroid(base.points))
    }
    RotateAt(inner, degrees, around) -> {
      let base =
        render_path(Path(inner, path.start, path.end, path.thickness), default_color)
      apply_rotation(base, degrees, around)
    }
    Translate(inner, dx, dy) -> {
      let base =
        render_path(Path(inner, path.start, path.end, path.thickness), default_color)
      apply_translation(base, dx, dy)
    }
    Scale(inner, factor) -> {
      let base =
        render_path(Path(inner, path.start, path.end, path.thickness), default_color)
      apply_scale(base, factor)
    }
    Text(content, kind, font, center, r, g, b_chan, box_filled, br, bg, bb) -> {
      let box = case box_filled {
        True -> rgb_css(br, bg, bb)
        False -> ""
      }
      RenderPath(
        [center, center],
        path.thickness,
        rgb_css(r, g, b_chan),
        path.start,
        path.end,
        "text",
        content,
        kind,
        font,
        box,
        0.0,
      )
    }
    Outline(inner, r, g, b_chan) ->
      styled(
        render_path(Path(inner, path.start, path.end, path.thickness), default_color),
        rgb_css(r, g, b_chan),
        "stroke",
      )
    Fill(inner, r, g, b_chan) ->
      styled(
        render_path(Path(inner, path.start, path.end, path.thickness), default_color),
        rgb_css(r, g, b_chan),
        "fill",
      )
    Line(a, b) ->
      RenderPath(
        [a, b],
        path.thickness,
        default_color,
        path.start,
        path.end,
        "stroke",
        "",
        "",
        "",
        "",
        0.0,
      )
    ColorLine(a, b, r, g, b_chan) ->
      RenderPath(
        [a, b],
        path.thickness,
        rgb_css(r, g, b_chan),
        path.start,
        path.end,
        "stroke",
        "",
        "",
        "",
        "",
        0.0,
      )
    Circle(center, radius) ->
      stroked(
        ellipse_points(center, radius, radius, 64),
        path,
        default_color,
      )
    Ellipse(center, rx, ry) ->
      stroked(ellipse_points(center, rx, ry, 64), path, default_color)
    Triangle(a, b, c) -> stroked(close([a, b, c]), path, default_color)
    Rectangle(center, width, height) ->
      stroked(rectangle_points(center, width, height), path, default_color)
    RegularPolygon(center, sides, radius) ->
      stroked(
        regular_polygon_points(center, float.round(sides), radius),
        path,
        default_color,
      )
    QuadraticCurve(x0, x1, scale, samples) ->
      stroked(
        poly_points(x0, x1, scale, float.round(samples), 2),
        path,
        default_color,
      )
    CubicCurve(x0, x1, scale, samples) ->
      stroked(
        poly_points(x0, x1, scale, float.round(samples), 3),
        path,
        default_color,
      )
    QuarticCurve(x0, x1, scale, samples) ->
      stroked(
        poly_points(x0, x1, scale, float.round(samples), 4),
        path,
        default_color,
      )
    SinCurve(x0, x1, amplitude, samples) ->
      stroked(
        wave_points(x0, x1, amplitude, float.round(samples), True),
        path,
        default_color,
      )
    CosCurve(x0, x1, amplitude, samples) ->
      stroked(
        wave_points(x0, x1, amplitude, float.round(samples), False),
        path,
        default_color,
      )
  }
}

fn stroked(
  points: List(Point),
  path: Path,
  color: String,
) -> RenderPath {
  RenderPath(
    points,
    path.thickness,
    color,
    path.start,
    path.end,
    "stroke",
    "",
    "",
    "",
    "",
    0.0,
  )
}

fn blank_path(color: String, style: String) -> RenderPath {
  RenderPath([], 0.0, color, 0.0, 0.0, style, "", "", "", "", 0.0)
}

fn styled(base: RenderPath, color: String, style: String) -> RenderPath {
  RenderPath(
    base.points,
    base.thickness,
    color,
    base.start,
    base.end,
    style,
    base.text,
    base.kind,
    base.font,
    base.box_color,
    base.angle,
  )
}

fn apply_rotation(
  base: RenderPath,
  degrees: Float,
  pivot: Point,
) -> RenderPath {
  let pts = list.map(base.points, fn(p) { rotate_point(p, pivot, degrees) })
  RenderPath(
    pts,
    base.thickness,
    base.color,
    base.start,
    base.end,
    base.style,
    base.text,
    base.kind,
    base.font,
    base.box_color,
    base.angle +. degrees,
  )
}

fn apply_translation(base: RenderPath, dx: Float, dy: Float) -> RenderPath {
  let pts =
    list.map(base.points, fn(p) { Point(p.x +. dx, p.y +. dy) })
  RenderPath(
    pts,
    base.thickness,
    base.color,
    base.start,
    base.end,
    base.style,
    base.text,
    base.kind,
    base.font,
    base.box_color,
    base.angle,
  )
}

fn apply_scale(base: RenderPath, factor: Float) -> RenderPath {
  let f = case factor <=. 0.0 {
    True -> 0.01
    False -> factor
  }
  let pts =
    list.map(base.points, fn(p) { Point(p.x *. f, p.y *. f) })
  RenderPath(
    pts,
    base.thickness *. f,
    base.color,
    base.start,
    base.end,
    base.style,
    base.text,
    base.kind,
    base.font,
    base.box_color,
    base.angle,
  )
}

fn rotate_point(p: Point, pivot: Point, degrees: Float) -> Point {
  let rad = degrees *. pi() /. 180.0
  let dx = p.x -. pivot.x
  let dy = p.y -. pivot.y
  Point(
    pivot.x +. dx *. cos(rad) -. dy *. sin(rad),
    pivot.y +. dx *. sin(rad) +. dy *. cos(rad),
  )
}

fn centroid(points: List(Point)) -> Point {
  let unique = drop_closing_duplicate(points)
  case unique {
    [] -> Point(0.0, 0.0)
    _ -> {
      let n = int.to_float(list.length(unique))
      let #(sx, sy) =
        list.fold(unique, #(0.0, 0.0), fn(acc, p) {
          #(acc.0 +. p.x, acc.1 +. p.y)
        })
      Point(sx /. n, sy /. n)
    }
  }
}

fn drop_closing_duplicate(points: List(Point)) -> List(Point) {
  case points {
    [first, ..rest] ->
      case list.last(rest) {
        Ok(last) ->
          case last.x == first.x && last.y == first.y {
            True -> [first, ..list.take(rest, up_to: list.length(rest) - 1)]
            False -> points
          }
        Error(_) -> points
      }
    [] -> []
  }
}

fn rgb_css(r: Float, g: Float, b: Float) -> String {
  "rgb("
  <> int.to_string(float.round(r))
  <> ", "
  <> int.to_string(float.round(g))
  <> ", "
  <> int.to_string(float.round(b))
  <> ")"
}

fn close(points: List(Point)) -> List(Point) {
  case points {
    [first, ..] -> list.append(points, [first])
    [] -> []
  }
}

fn ellipse_points(
  center: Point,
  rx: Float,
  ry: Float,
  samples: Int,
) -> List(Point) {
  let n = case samples < 3 {
    True -> 3
    False -> samples
  }
  let pts =
    list.map(list_range(0, n - 1), fn(i) {
      let t = int.to_float(i) *. { 2.0 *. pi() } /. int.to_float(n)
      Point(center.x +. rx *. cos(t), center.y +. ry *. sin(t))
    })
  close(pts)
}

fn rectangle_points(center: Point, width: Float, height: Float) -> List(Point) {
  let hw = width /. 2.0
  let hh = height /. 2.0
  close([
    Point(center.x -. hw, center.y -. hh),
    Point(center.x +. hw, center.y -. hh),
    Point(center.x +. hw, center.y +. hh),
    Point(center.x -. hw, center.y +. hh),
  ])
}

fn regular_polygon_points(
  center: Point,
  sides: Int,
  radius: Float,
) -> List(Point) {
  let n = case sides < 3 {
    True -> 3
    False -> sides
  }
  let pts =
    list.map(list_range(0, n - 1), fn(i) {
      // Start at the top of the canvas (negative y is up visually? y grows down,
      // so -pi/2 points upward on screen).
      let t =
        int.to_float(i) *. { 2.0 *. pi() } /. int.to_float(n) -. { pi() /. 2.0 }
      Point(center.x +. radius *. cos(t), center.y +. radius *. sin(t))
    })
  close(pts)
}

fn poly_points(
  x0: Float,
  x1: Float,
  scale: Float,
  samples: Int,
  degree: Int,
) -> List(Point) {
  let n = case samples < 2 {
    True -> 2
    False -> samples
  }
  let s = case scale == 0.0 {
    True -> 1.0
    False -> scale
  }
  list.map(list_range(0, n - 1), fn(i) {
    let t = int.to_float(i) /. int.to_float(n - 1)
    let x = x0 +. { x1 -. x0 } *. t
    let y = { pow_int(x, degree) } /. s
    Point(x, y)
  })
}

fn pow_int(base: Float, degree: Int) -> Float {
  case degree {
    2 -> base *. base
    3 -> base *. base *. base
    4 -> {
      let sq = base *. base
      sq *. sq
    }
    _ -> base
  }
}

fn wave_points(
  x0: Float,
  x1: Float,
  amplitude: Float,
  samples: Int,
  use_sin: Bool,
) -> List(Point) {
  let n = case samples < 2 {
    True -> 2
    False -> samples
  }
  let span = x1 -. x0
  list.map(list_range(0, n - 1), fn(i) {
    let t = int.to_float(i) /. int.to_float(n - 1)
    let x = x0 +. span *. t
    let angle = t *. 2.0 *. pi()
    let y = case use_sin {
      True -> amplitude *. sin(angle)
      False -> amplitude *. cos(angle)
    }
    Point(x, y)
  })
}

/// Inclusive integer range [lo, hi]. Empty when hi < lo.
fn list_range(lo: Int, hi: Int) -> List(Int) {
  case hi < lo {
    True -> []
    False -> list_range_go(lo, hi, [])
  }
}

fn list_range_go(lo: Int, hi: Int, acc: List(Int)) -> List(Int) {
  case hi < lo {
    True -> list.reverse(acc)
    False -> list_range_go(lo, hi - 1, [hi, ..acc])
  }
}
