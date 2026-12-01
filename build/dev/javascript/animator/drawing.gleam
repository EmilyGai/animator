//// Drawing a program: call its draw function on the shape slider's value and
//// convert the list it returns into the Paths the animator renders.
////
//// The user's integers become the Float fields the geometry needs.

import errors.{type EvalError, BadDrawing, PathLimit}
import evaluator.{
  type GlobalFrame, type Value, VBool, VData, VInt, VList, VString,
}
import gleam/int
import gleam/list
import gleam/result
import gleam/string
import limits
import mutable_dict
import shape.{
  type Path, type Point, type Shape, Background, Circle, ColorLine, CosCurve,
  CubicCurve, Ellipse, Fill, Hold, Line, Outline, Path, Point, QuadraticCurve,
  QuarticCurve, Rectangle, RegularPolygon, Rotate, RotateAt, SinCurve, Text,
  Scale, Translate, Triangle,
}

/// Call the program's draw function on shape_slider, returning its list of
/// paths or the evaluation error, so the app can show failures.
///
/// `color_seed` picks RandomColorLine / RandomFill / RandomOutline colors.
/// Keep the seed fixed so colors stay the same across shape-slider moves,
/// code edits, Restart, and Pause; Reset picks a new seed.
///
/// `rotate_slider` is bound in the global frame as `rotate_slider` so wrapped
/// `Rotate(..., rotate_slider)` shapes turn with the UI control (default 0).
///
/// `gap_slider` is bound the same way for line spacing in drawings that use it.
///
/// `clock` is animation time in tenths of a second (0 after Restart). The speed
/// slider advances it; Pause freezes it. Use it to auto-rotate with speed.
///
/// `auto_spin` is True while the Spin toggle is on — drawings can case on it
/// to add `clock` into a Rotate angle only when spinning.
pub fn try_draw(
  shape_slider: Int,
  global: GlobalFrame,
  color_seed: Int,
  rotate_slider: Int,
  gap_slider: Int,
  clock: Int,
  auto_spin: Bool,
) -> Result(List(Path), EvalError) {
  mutable_dict.insert(global, "rotate_slider", VInt(rotate_slider))
  mutable_dict.insert(global, "gap_slider", VInt(gap_slider))
  mutable_dict.insert(global, "clock", VInt(clock))
  mutable_dict.insert(global, "auto_spin", VBool(auto_spin))
  case evaluator.run("draw", [VInt(shape_slider)], global) {
    Ok(VList(items)) ->
      // The step allowance bounds what evaluation can build, but the
      // renderer redraws every path each frame, so a finished drawing is
      // also capped.
      case list.length(items) > limits.path_limit {
        True -> Error(PathLimit)
        False ->
          list.index_map(items, fn(item, index) { #(item, index) })
          |> list.try_map(fn(pair) { to_path(pair.0, color_seed, pair.1) })
      }
    Ok(_) -> Error(BadDrawing("return value of draw is not a list"))
    Error(err) -> Error(err)
  }
}

fn to_path(v: Value, color_seed: Int, index: Int) -> Result(Path, EvalError) {
  case v {
    VData("Path", [shape, VInt(start), VInt(end), VInt(thickness)]) -> {
      use s <- result.try(to_shape(shape, color_seed, index))
      Ok(Path(
        s,
        int.to_float(start),
        int.to_float(end),
        int.to_float(thickness),
      ))
    }
    _ -> Error(BadDrawing("some element is not a well-formed path"))
  }
}

fn to_shape(
  v: Value,
  color_seed: Int,
  index: Int,
) -> Result(Shape, EvalError) {
  case v {
    VData("Outline", [inner, color]) -> {
      use s <- result.try(to_geometry(inner))
      use #(r, g, blue) <- result.try(to_rgb(color))
      Ok(Outline(s, r, g, blue))
    }
    VData("Fill", [inner, color]) -> {
      use s <- result.try(to_geometry(inner))
      use _ <- result.try(require_fillable(s))
      use #(r, g, blue) <- result.try(to_rgb(color))
      Ok(Fill(s, r, g, blue))
    }
    // Deterministic from color_seed + path index so redraws keep the palette.
    VData("RandomOutline", [inner]) -> {
      use s <- result.try(to_geometry(inner))
      let #(r, g, blue) = random_rgb(color_seed, index)
      Ok(Outline(s, r, g, blue))
    }
    VData("RandomFill", [inner]) -> {
      use s <- result.try(to_geometry(inner))
      use _ <- result.try(require_fillable(s))
      let #(r, g, blue) = random_rgb(color_seed, index)
      Ok(Fill(s, r, g, blue))
    }
    VData("Background", [color]) -> {
      use #(r, g, blue) <- result.try(to_rgb(color))
      Ok(Background(r, g, blue))
    }
    VData("Hold", []) -> Ok(Hold)
    VData("Rotate", [inner, VInt(degrees)]) -> {
      use s <- result.try(to_shape(inner, color_seed, index))
      use _ <- result.try(reject_background_rotate(s))
      Ok(Rotate(s, int.to_float(degrees)))
    }
    VData("RotateAt", [inner, VInt(degrees), around]) -> {
      use s <- result.try(to_shape(inner, color_seed, index))
      use _ <- result.try(reject_background_rotate(s))
      use pivot <- result.try(to_point(around))
      Ok(RotateAt(s, int.to_float(degrees), pivot))
    }
    VData("Translate", [inner, VInt(dx), VInt(dy)]) -> {
      use s <- result.try(to_shape(inner, color_seed, index))
      use _ <- result.try(reject_background_rotate(s))
      Ok(Translate(s, int.to_float(dx), int.to_float(dy)))
    }
    VData("Scale", [inner, VInt(factor)]) -> {
      use s <- result.try(to_shape(inner, color_seed, index))
      use _ <- result.try(reject_background_rotate(s))
      // factor is percent (100 = unchanged) so draw code can stay in Ints.
      Ok(Scale(s, int.to_float(factor) /. 100.0))
    }
    VData("Text", [VString(content), VString(kind), VString(font), center, color]) -> {
      use c <- result.try(to_point(center))
      use #(r, g, blue) <- result.try(to_rgb(color))
      use k <- result.try(normalize_text_kind(kind))
      use f <- result.try(normalize_text_font(font))
      Ok(Text(content, k, f, c, r, g, blue, False, 0.0, 0.0, 0.0))
    }
    VData("BoxedText", [
      VString(content),
      VString(kind),
      VString(font),
      center,
      color,
      box_color,
    ]) -> {
      use c <- result.try(to_point(center))
      use #(r, g, blue) <- result.try(to_rgb(color))
      use #(br, bg, bb) <- result.try(to_rgb(box_color))
      use k <- result.try(normalize_text_kind(kind))
      use f <- result.try(normalize_text_font(font))
      Ok(Text(content, k, f, c, r, g, blue, True, br, bg, bb))
    }
    VData("ColorLine", [start, end, color]) -> {
      use a <- result.try(to_point(start))
      use c <- result.try(to_point(end))
      use #(r, g, blue) <- result.try(to_rgb(color))
      Ok(ColorLine(a, c, r, g, blue))
    }
    VData("RandomColorLine", [start, end]) -> {
      use a <- result.try(to_point(start))
      use c <- result.try(to_point(end))
      let #(r, g, blue) = random_rgb(color_seed, index)
      Ok(ColorLine(a, c, r, g, blue))
    }
    _ -> to_geometry(v)
  }
}

fn to_geometry(v: Value) -> Result(Shape, EvalError) {
  case v {
    VData("Line", [start, end]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(Line(a, b))
    }
    VData("Circle", [center, VInt(radius)]) -> {
      use c <- result.try(to_point(center))
      Ok(Circle(c, int.to_float(int_max(radius, 0))))
    }
    VData("Ellipse", [center, VInt(rx), VInt(ry)]) -> {
      use c <- result.try(to_point(center))
      Ok(Ellipse(c, int.to_float(int_max(rx, 0)), int.to_float(int_max(ry, 0))))
    }
    VData("Triangle", [a, b, c]) -> {
      use pa <- result.try(to_point(a))
      use pb <- result.try(to_point(b))
      use pc <- result.try(to_point(c))
      Ok(Triangle(pa, pb, pc))
    }
    VData("Rectangle", [center, VInt(width), VInt(height)]) -> {
      use c <- result.try(to_point(center))
      Ok(Rectangle(
        c,
        int.to_float(int_max(width, 0)),
        int.to_float(int_max(height, 0)),
      ))
    }
    VData("RegularPolygon", [center, VInt(sides), VInt(radius)]) -> {
      use c <- result.try(to_point(center))
      Ok(RegularPolygon(
        c,
        int.to_float(int_max(sides, 3)),
        int.to_float(int_max(radius, 0)),
      ))
    }
    VData("QuadraticCurve", [VInt(x0), VInt(x1), VInt(scale), VInt(samples)]) ->
      Ok(QuadraticCurve(
        int.to_float(x0),
        int.to_float(x1),
        int.to_float(case scale {
          0 -> 1
          s -> s
        }),
        int.to_float(int_max(samples, 2)),
      ))
    VData("CubicCurve", [VInt(x0), VInt(x1), VInt(scale), VInt(samples)]) ->
      Ok(CubicCurve(
        int.to_float(x0),
        int.to_float(x1),
        int.to_float(case scale {
          0 -> 1
          s -> s
        }),
        int.to_float(int_max(samples, 2)),
      ))
    VData("QuarticCurve", [VInt(x0), VInt(x1), VInt(scale), VInt(samples)]) ->
      Ok(QuarticCurve(
        int.to_float(x0),
        int.to_float(x1),
        int.to_float(case scale {
          0 -> 1
          s -> s
        }),
        int.to_float(int_max(samples, 2)),
      ))
    VData("SinCurve", [VInt(x0), VInt(x1), VInt(amplitude), VInt(samples)]) ->
      Ok(SinCurve(
        int.to_float(x0),
        int.to_float(x1),
        int.to_float(amplitude),
        int.to_float(int_max(samples, 2)),
      ))
    VData("CosCurve", [VInt(x0), VInt(x1), VInt(amplitude), VInt(samples)]) ->
      Ok(CosCurve(
        int.to_float(x0),
        int.to_float(x1),
        int.to_float(amplitude),
        int.to_float(int_max(samples, 2)),
      ))
    _ -> Error(BadDrawing("a Path's shape must be a recognized shape"))
  }
}

fn reject_background_rotate(s: Shape) -> Result(Nil, EvalError) {
  case s {
    Background(_, _, _) ->
      Error(BadDrawing("Background cannot be rotated, translated, or scaled"))
    Rotate(inner, _)
    | RotateAt(inner, _, _)
    | Translate(inner, _, _)
    | Scale(inner, _) -> reject_background_rotate(inner)
    Fill(inner, _, _, _) | Outline(inner, _, _, _) ->
      reject_background_rotate(inner)
    _ -> Ok(Nil)
  }
}

fn normalize_text_kind(kind: String) -> Result(String, EvalError) {
  case string.lowercase(kind) {
    "title" -> Ok("title")
    "caption" -> Ok("caption")
    "body" -> Ok("body")
    _ ->
      Error(BadDrawing(
        "Text kind must be \"title\", \"caption\", or \"body\"",
      ))
  }
}

fn normalize_text_font(font: String) -> Result(String, EvalError) {
  case string.lowercase(font) {
    "serif" -> Ok("serif")
    "sans" -> Ok("sans")
    "mono" -> Ok("mono")
    "cursive" -> Ok("cursive")
    _ ->
      Error(BadDrawing(
        "Text font must be \"serif\", \"sans\", \"mono\", or \"cursive\"",
      ))
  }
}

fn require_fillable(s: Shape) -> Result(Nil, EvalError) {
  case s {
    Circle(_, _) | Ellipse(_, _, _) | Triangle(_, _, _) | Rectangle(_, _, _)
    | RegularPolygon(_, _, _) -> Ok(Nil)
    _ ->
      Error(BadDrawing(
        "Fill needs a closed shape (Circle, Ellipse, Triangle, Rectangle, or RegularPolygon)",
      ))
  }
}

fn int_max(a: Int, b: Int) -> Int {
  case a > b {
    True -> a
    False -> b
  }
}

fn to_point(v: Value) -> Result(Point, EvalError) {
  case v {
    VData("Point", [VInt(x), VInt(y)]) ->
      Ok(Point(int.to_float(x), int.to_float(y)))
    _ -> Error(BadDrawing("expected a Point"))
  }
}

fn to_rgb(v: Value) -> Result(#(Float, Float, Float), EvalError) {
  case v {
    VData("Color", [VInt(r), VInt(g), VInt(b)]) ->
      Ok(#(
        int.to_float(clamp_byte(r)),
        int.to_float(clamp_byte(g)),
        int.to_float(clamp_byte(b)),
      ))
    _ -> Error(BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"))
  }
}

fn clamp_byte(n: Int) -> Int {
  case n < 0 {
    True -> 0
    False ->
      case n > 255 {
        True -> 255
        False -> n
      }
  }
}

/// Stable pseudo-random RGB for random-color constructors from seed and path
/// index. Uses small modular arithmetic so values stay exact on JavaScript
/// numbers (huge multiplies overflow to floats and were collapsing to black).
fn random_rgb(seed: Int, index: Int) -> #(Float, Float, Float) {
  let s0 = mix(seed, index)
  let s1 = mix(s0, 1)
  let s2 = mix(s1, 2)
  // Bias away from near-black so strokes stay visible on the dark canvas.
  #(
    int.to_float(40 + s0 % 216),
    int.to_float(40 + s1 % 216),
    int.to_float(40 + s2 % 216),
  )
}

fn mix(a: Int, b: Int) -> Int {
  let n = { a % 10_007 } * 31 + { b % 997 } * 17 + 13
  case n < 0 {
    True -> int.negate(n) % 65_521
    False -> n % 65_521
  }
}
