//// Drawing a program: call its draw function on the shape slider's value and
//// convert the list it returns into the Paths the animator renders.
////
//// The user's integers become the Float fields the geometry needs.

import errors.{type EvalError, BadDrawing, PathLimit}
import evaluator.{type GlobalFrame, type Value, VData, VInt, VList}
import gleam/int
import gleam/list
import gleam/result
import limits
import shape.{type Path, type Point, type Shape, ColorLine, Line, Path, Point}

/// Call the program's draw function on shape_slider, returning its list of
/// paths or the evaluation error, so the app can show failures.
pub fn try_draw(
  shape_slider: Int,
  global: GlobalFrame,
) -> Result(List(Path), EvalError) {
  case evaluator.run("draw", [VInt(shape_slider)], global) {
    Ok(VList(items)) ->
      // The step allowance bounds what evaluation can build, but the
      // renderer redraws every path each frame, so a finished drawing is
      // also capped.
      case list.length(items) > limits.path_limit {
        True -> Error(PathLimit)
        False -> list.try_map(items, to_path)
      }
    Ok(_) -> Error(BadDrawing("return value of draw is not a list"))
    Error(err) -> Error(err)
  }
}

fn to_path(v: Value) -> Result(Path, EvalError) {
  case v {
    VData("Path", [shape, VInt(start), VInt(end), VInt(thickness)]) -> {
      use s <- result.try(to_shape(shape))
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

fn to_shape(v: Value) -> Result(Shape, EvalError) {
  case v {
    VData("Line", [start, end]) -> {
      use a <- result.try(to_point(start))
      use b <- result.try(to_point(end))
      Ok(Line(a, b))
    }
    VData("ColorLine", [start, end, color]) -> {
      use a <- result.try(to_point(start))
      use c <- result.try(to_point(end))
      use #(r, g, blue) <- result.try(to_rgb(color))
      Ok(ColorLine(a, c, r, g, blue))
    }
    // Roll a fresh RGB once per draw() so each RandomColorLine is a new color
    // until the code or shape slider re-runs.
    VData("RandomColorLine", [start, end]) -> {
      use a <- result.try(to_point(start))
      use c <- result.try(to_point(end))
      Ok(ColorLine(
        a,
        c,
        int.to_float(int.random(256)),
        int.to_float(int.random(256)),
        int.to_float(int.random(256)),
      ))
    }
    _ -> Error(BadDrawing("a Path's shape must be a recognized shape"))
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
