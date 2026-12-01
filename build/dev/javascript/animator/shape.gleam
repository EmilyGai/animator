//// The drawing Path types produced by the evaluator and rendered by the
//// animator.
////
//// The canvas maps a 1000-wide box centred on the origin onto its full size, and
//// x, y, and thickness are all in those units.

/// A point in world coordinates.
pub type Point {
  Point(x: Float, y: Float)
}

pub type Shape {
  Line(start: Point, end: Point)
  /// Straight segment with an explicit RGB color (channels in [0, 255]).
  ColorLine(start: Point, end: Point, r: Float, g: Float, b: Float)
  /// Circle centred at `center` with the given radius.
  Circle(center: Point, radius: Float)
  /// Ellipse with horizontal radius `rx` and vertical radius `ry` (semi-axes).
  Ellipse(center: Point, rx: Float, ry: Float)
  /// Triangle through three corner points.
  Triangle(a: Point, b: Point, c: Point)
  /// Axis-aligned rectangle centred at `center`.
  Rectangle(center: Point, width: Float, height: Float)
  /// Regular n-gon centred at `center` with the given outer radius.
  RegularPolygon(center: Point, sides: Float, radius: Float)
  /// Samples of y = (x^2) / scale between x0 and x1 (inclusive).
  QuadraticCurve(x0: Float, x1: Float, scale: Float, samples: Float)
  /// Samples of y = (x^3) / scale between x0 and x1 (inclusive).
  CubicCurve(x0: Float, x1: Float, scale: Float, samples: Float)
  /// Samples of y = (x^4) / scale between x0 and x1 (inclusive).
  QuarticCurve(x0: Float, x1: Float, scale: Float, samples: Float)
  /// Samples of y = amplitude * sin(2π * (x - x0) / (x1 - x0) * turns-ish);
  /// here one full period spans [x0, x1].
  SinCurve(x0: Float, x1: Float, amplitude: Float, samples: Float)
  /// Same as SinCurve but with cos.
  CosCurve(x0: Float, x1: Float, amplitude: Float, samples: Float)
  /// Stroke `shape` in an explicit RGB color (outline only).
  Outline(shape: Shape, r: Float, g: Float, b: Float)
  /// Fill a closed `shape` with an explicit RGB color (no outline).
  Fill(shape: Shape, r: Float, g: Float, b: Float)
  /// Solid canvas background colour drawn underneath every path.
  Background(r: Float, g: Float, b: Float)
  /// Readable text centred at `center`. `kind` is "title", "caption", or "body";
  /// `font` is "serif", "sans", "mono", or "cursive". Optional box fill sits
  /// behind the glyphs when `box_filled` is True.
  Text(
    content: String,
    kind: String,
    font: String,
    center: Point,
    r: Float,
    g: Float,
    b: Float,
    box_filled: Bool,
    box_r: Float,
    box_g: Float,
    box_b: Float,
  )
  /// Rotate `shape` by `degrees` around its geometric centre. Does not apply
  /// to Background. Fill and Outline rotate with the wrapped geometry.
  Rotate(shape: Shape, degrees: Float)
  /// Like Rotate, but around an explicit pivot point.
  RotateAt(shape: Shape, degrees: Float, around: Point)
  /// Shift `shape` by `(dx, dy)` in world units. Does not apply to Background.
  /// Fill, Outline, Text, and nested geometry move together.
  Translate(shape: Shape, dx: Float, dy: Float)
  /// Uniform scale of `shape` about the world origin by `factor` (1.0 = unchanged).
  /// Thickness scales with the geometry. Does not apply to Background.
  Scale(shape: Shape, factor: Float)
  /// Extends the animation timeline without drawing. Use
  /// `Path(Hold(), 0, t, 1)` so `clock` can keep advancing to `t`.
  Hold
}

pub type Path {
  // start and end are the times (in tenths of a second) between which the path is
  // drawn: the reveal runs linearly from nothing at start to the complete shape at
  // end. A path with end <= start appears complete the moment it starts.
  Path(shape: Shape, start: Float, end: Float, thickness: Float)
}
