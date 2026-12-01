//# sourceMappingURL=shape.mjs.map
import { CustomType as $CustomType } from "./gleam.mjs";

export class Point extends $CustomType {
  constructor(x, y) {
    super();
    this.x = x;
    this.y = y;
  }
}
export const Point$Point = (x, y) => new Point(x, y);
export const Point$isPoint = (value) => value instanceof Point;
export const Point$Point$x = (value) => value.x;
export const Point$Point$0 = (value) => value.x;
export const Point$Point$y = (value) => value.y;
export const Point$Point$1 = (value) => value.y;

export class Line extends $CustomType {
  constructor(start, end) {
    super();
    this.start = start;
    this.end = end;
  }
}
export const Shape$Line = (start, end) => new Line(start, end);
export const Shape$isLine = (value) => value instanceof Line;
export const Shape$Line$start = (value) => value.start;
export const Shape$Line$0 = (value) => value.start;
export const Shape$Line$end = (value) => value.end;
export const Shape$Line$1 = (value) => value.end;

/**
 * Straight segment with an explicit RGB color (channels in [0, 255]).
 */
export class ColorLine extends $CustomType {
  constructor(start, end, r, g, b) {
    super();
    this.start = start;
    this.end = end;
    this.r = r;
    this.g = g;
    this.b = b;
  }
}
export const Shape$ColorLine = (start, end, r, g, b) =>
  new ColorLine(start, end, r, g, b);
export const Shape$isColorLine = (value) => value instanceof ColorLine;
export const Shape$ColorLine$start = (value) => value.start;
export const Shape$ColorLine$0 = (value) => value.start;
export const Shape$ColorLine$end = (value) => value.end;
export const Shape$ColorLine$1 = (value) => value.end;
export const Shape$ColorLine$r = (value) => value.r;
export const Shape$ColorLine$2 = (value) => value.r;
export const Shape$ColorLine$g = (value) => value.g;
export const Shape$ColorLine$3 = (value) => value.g;
export const Shape$ColorLine$b = (value) => value.b;
export const Shape$ColorLine$4 = (value) => value.b;

/**
 * Circle centred at `center` with the given radius.
 */
export class Circle extends $CustomType {
  constructor(center, radius) {
    super();
    this.center = center;
    this.radius = radius;
  }
}
export const Shape$Circle = (center, radius) => new Circle(center, radius);
export const Shape$isCircle = (value) => value instanceof Circle;
export const Shape$Circle$center = (value) => value.center;
export const Shape$Circle$0 = (value) => value.center;
export const Shape$Circle$radius = (value) => value.radius;
export const Shape$Circle$1 = (value) => value.radius;

/**
 * Ellipse with horizontal radius `rx` and vertical radius `ry` (semi-axes).
 */
export class Ellipse extends $CustomType {
  constructor(center, rx, ry) {
    super();
    this.center = center;
    this.rx = rx;
    this.ry = ry;
  }
}
export const Shape$Ellipse = (center, rx, ry) => new Ellipse(center, rx, ry);
export const Shape$isEllipse = (value) => value instanceof Ellipse;
export const Shape$Ellipse$center = (value) => value.center;
export const Shape$Ellipse$0 = (value) => value.center;
export const Shape$Ellipse$rx = (value) => value.rx;
export const Shape$Ellipse$1 = (value) => value.rx;
export const Shape$Ellipse$ry = (value) => value.ry;
export const Shape$Ellipse$2 = (value) => value.ry;

/**
 * Triangle through three corner points.
 */
export class Triangle extends $CustomType {
  constructor(a, b, c) {
    super();
    this.a = a;
    this.b = b;
    this.c = c;
  }
}
export const Shape$Triangle = (a, b, c) => new Triangle(a, b, c);
export const Shape$isTriangle = (value) => value instanceof Triangle;
export const Shape$Triangle$a = (value) => value.a;
export const Shape$Triangle$0 = (value) => value.a;
export const Shape$Triangle$b = (value) => value.b;
export const Shape$Triangle$1 = (value) => value.b;
export const Shape$Triangle$c = (value) => value.c;
export const Shape$Triangle$2 = (value) => value.c;

/**
 * Axis-aligned rectangle centred at `center`.
 */
export class Rectangle extends $CustomType {
  constructor(center, width, height) {
    super();
    this.center = center;
    this.width = width;
    this.height = height;
  }
}
export const Shape$Rectangle = (center, width, height) =>
  new Rectangle(center, width, height);
export const Shape$isRectangle = (value) => value instanceof Rectangle;
export const Shape$Rectangle$center = (value) => value.center;
export const Shape$Rectangle$0 = (value) => value.center;
export const Shape$Rectangle$width = (value) => value.width;
export const Shape$Rectangle$1 = (value) => value.width;
export const Shape$Rectangle$height = (value) => value.height;
export const Shape$Rectangle$2 = (value) => value.height;

/**
 * Regular n-gon centred at `center` with the given outer radius.
 */
export class RegularPolygon extends $CustomType {
  constructor(center, sides, radius) {
    super();
    this.center = center;
    this.sides = sides;
    this.radius = radius;
  }
}
export const Shape$RegularPolygon = (center, sides, radius) =>
  new RegularPolygon(center, sides, radius);
export const Shape$isRegularPolygon = (value) =>
  value instanceof RegularPolygon;
export const Shape$RegularPolygon$center = (value) => value.center;
export const Shape$RegularPolygon$0 = (value) => value.center;
export const Shape$RegularPolygon$sides = (value) => value.sides;
export const Shape$RegularPolygon$1 = (value) => value.sides;
export const Shape$RegularPolygon$radius = (value) => value.radius;
export const Shape$RegularPolygon$2 = (value) => value.radius;

/**
 * Samples of y = (x^2) / scale between x0 and x1 (inclusive).
 */
export class QuadraticCurve extends $CustomType {
  constructor(x0, x1, scale, samples) {
    super();
    this.x0 = x0;
    this.x1 = x1;
    this.scale = scale;
    this.samples = samples;
  }
}
export const Shape$QuadraticCurve = (x0, x1, scale, samples) =>
  new QuadraticCurve(x0, x1, scale, samples);
export const Shape$isQuadraticCurve = (value) =>
  value instanceof QuadraticCurve;
export const Shape$QuadraticCurve$x0 = (value) => value.x0;
export const Shape$QuadraticCurve$0 = (value) => value.x0;
export const Shape$QuadraticCurve$x1 = (value) => value.x1;
export const Shape$QuadraticCurve$1 = (value) => value.x1;
export const Shape$QuadraticCurve$scale = (value) => value.scale;
export const Shape$QuadraticCurve$2 = (value) => value.scale;
export const Shape$QuadraticCurve$samples = (value) => value.samples;
export const Shape$QuadraticCurve$3 = (value) => value.samples;

/**
 * Samples of y = (x^3) / scale between x0 and x1 (inclusive).
 */
export class CubicCurve extends $CustomType {
  constructor(x0, x1, scale, samples) {
    super();
    this.x0 = x0;
    this.x1 = x1;
    this.scale = scale;
    this.samples = samples;
  }
}
export const Shape$CubicCurve = (x0, x1, scale, samples) =>
  new CubicCurve(x0, x1, scale, samples);
export const Shape$isCubicCurve = (value) => value instanceof CubicCurve;
export const Shape$CubicCurve$x0 = (value) => value.x0;
export const Shape$CubicCurve$0 = (value) => value.x0;
export const Shape$CubicCurve$x1 = (value) => value.x1;
export const Shape$CubicCurve$1 = (value) => value.x1;
export const Shape$CubicCurve$scale = (value) => value.scale;
export const Shape$CubicCurve$2 = (value) => value.scale;
export const Shape$CubicCurve$samples = (value) => value.samples;
export const Shape$CubicCurve$3 = (value) => value.samples;

/**
 * Samples of y = (x^4) / scale between x0 and x1 (inclusive).
 */
export class QuarticCurve extends $CustomType {
  constructor(x0, x1, scale, samples) {
    super();
    this.x0 = x0;
    this.x1 = x1;
    this.scale = scale;
    this.samples = samples;
  }
}
export const Shape$QuarticCurve = (x0, x1, scale, samples) =>
  new QuarticCurve(x0, x1, scale, samples);
export const Shape$isQuarticCurve = (value) => value instanceof QuarticCurve;
export const Shape$QuarticCurve$x0 = (value) => value.x0;
export const Shape$QuarticCurve$0 = (value) => value.x0;
export const Shape$QuarticCurve$x1 = (value) => value.x1;
export const Shape$QuarticCurve$1 = (value) => value.x1;
export const Shape$QuarticCurve$scale = (value) => value.scale;
export const Shape$QuarticCurve$2 = (value) => value.scale;
export const Shape$QuarticCurve$samples = (value) => value.samples;
export const Shape$QuarticCurve$3 = (value) => value.samples;

/**
 * Samples of y = amplitude * sin(2π * (x - x0) / (x1 - x0) * turns-ish);
 * here one full period spans [x0, x1].
 */
export class SinCurve extends $CustomType {
  constructor(x0, x1, amplitude, samples) {
    super();
    this.x0 = x0;
    this.x1 = x1;
    this.amplitude = amplitude;
    this.samples = samples;
  }
}
export const Shape$SinCurve = (x0, x1, amplitude, samples) =>
  new SinCurve(x0, x1, amplitude, samples);
export const Shape$isSinCurve = (value) => value instanceof SinCurve;
export const Shape$SinCurve$x0 = (value) => value.x0;
export const Shape$SinCurve$0 = (value) => value.x0;
export const Shape$SinCurve$x1 = (value) => value.x1;
export const Shape$SinCurve$1 = (value) => value.x1;
export const Shape$SinCurve$amplitude = (value) => value.amplitude;
export const Shape$SinCurve$2 = (value) => value.amplitude;
export const Shape$SinCurve$samples = (value) => value.samples;
export const Shape$SinCurve$3 = (value) => value.samples;

/**
 * Same as SinCurve but with cos.
 */
export class CosCurve extends $CustomType {
  constructor(x0, x1, amplitude, samples) {
    super();
    this.x0 = x0;
    this.x1 = x1;
    this.amplitude = amplitude;
    this.samples = samples;
  }
}
export const Shape$CosCurve = (x0, x1, amplitude, samples) =>
  new CosCurve(x0, x1, amplitude, samples);
export const Shape$isCosCurve = (value) => value instanceof CosCurve;
export const Shape$CosCurve$x0 = (value) => value.x0;
export const Shape$CosCurve$0 = (value) => value.x0;
export const Shape$CosCurve$x1 = (value) => value.x1;
export const Shape$CosCurve$1 = (value) => value.x1;
export const Shape$CosCurve$amplitude = (value) => value.amplitude;
export const Shape$CosCurve$2 = (value) => value.amplitude;
export const Shape$CosCurve$samples = (value) => value.samples;
export const Shape$CosCurve$3 = (value) => value.samples;

/**
 * Stroke `shape` in an explicit RGB color (outline only).
 */
export class Outline extends $CustomType {
  constructor(shape, r, g, b) {
    super();
    this.shape = shape;
    this.r = r;
    this.g = g;
    this.b = b;
  }
}
export const Shape$Outline = (shape, r, g, b) => new Outline(shape, r, g, b);
export const Shape$isOutline = (value) => value instanceof Outline;
export const Shape$Outline$shape = (value) => value.shape;
export const Shape$Outline$0 = (value) => value.shape;
export const Shape$Outline$r = (value) => value.r;
export const Shape$Outline$1 = (value) => value.r;
export const Shape$Outline$g = (value) => value.g;
export const Shape$Outline$2 = (value) => value.g;
export const Shape$Outline$b = (value) => value.b;
export const Shape$Outline$3 = (value) => value.b;

/**
 * Fill a closed `shape` with an explicit RGB color (no outline).
 */
export class Fill extends $CustomType {
  constructor(shape, r, g, b) {
    super();
    this.shape = shape;
    this.r = r;
    this.g = g;
    this.b = b;
  }
}
export const Shape$Fill = (shape, r, g, b) => new Fill(shape, r, g, b);
export const Shape$isFill = (value) => value instanceof Fill;
export const Shape$Fill$shape = (value) => value.shape;
export const Shape$Fill$0 = (value) => value.shape;
export const Shape$Fill$r = (value) => value.r;
export const Shape$Fill$1 = (value) => value.r;
export const Shape$Fill$g = (value) => value.g;
export const Shape$Fill$2 = (value) => value.g;
export const Shape$Fill$b = (value) => value.b;
export const Shape$Fill$3 = (value) => value.b;

/**
 * Solid canvas background colour drawn underneath every path.
 */
export class Background extends $CustomType {
  constructor(r, g, b) {
    super();
    this.r = r;
    this.g = g;
    this.b = b;
  }
}
export const Shape$Background = (r, g, b) => new Background(r, g, b);
export const Shape$isBackground = (value) => value instanceof Background;
export const Shape$Background$r = (value) => value.r;
export const Shape$Background$0 = (value) => value.r;
export const Shape$Background$g = (value) => value.g;
export const Shape$Background$1 = (value) => value.g;
export const Shape$Background$b = (value) => value.b;
export const Shape$Background$2 = (value) => value.b;

/**
 * Readable text centred at `center`. `kind` is "title", "caption", or "body";
 * `font` is "serif", "sans", "mono", or "cursive". Optional box fill sits
 * behind the glyphs when `box_filled` is True.
 */
export class Text extends $CustomType {
  constructor(content, kind, font, center, r, g, b, box_filled, box_r, box_g, box_b) {
    super();
    this.content = content;
    this.kind = kind;
    this.font = font;
    this.center = center;
    this.r = r;
    this.g = g;
    this.b = b;
    this.box_filled = box_filled;
    this.box_r = box_r;
    this.box_g = box_g;
    this.box_b = box_b;
  }
}
export const Shape$Text = (content, kind, font, center, r, g, b, box_filled, box_r, box_g, box_b) =>
  new Text(content, kind, font, center, r, g, b, box_filled, box_r, box_g, box_b);
export const Shape$isText = (value) => value instanceof Text;
export const Shape$Text$content = (value) => value.content;
export const Shape$Text$0 = (value) => value.content;
export const Shape$Text$kind = (value) => value.kind;
export const Shape$Text$1 = (value) => value.kind;
export const Shape$Text$font = (value) => value.font;
export const Shape$Text$2 = (value) => value.font;
export const Shape$Text$center = (value) => value.center;
export const Shape$Text$3 = (value) => value.center;
export const Shape$Text$r = (value) => value.r;
export const Shape$Text$4 = (value) => value.r;
export const Shape$Text$g = (value) => value.g;
export const Shape$Text$5 = (value) => value.g;
export const Shape$Text$b = (value) => value.b;
export const Shape$Text$6 = (value) => value.b;
export const Shape$Text$box_filled = (value) => value.box_filled;
export const Shape$Text$7 = (value) => value.box_filled;
export const Shape$Text$box_r = (value) => value.box_r;
export const Shape$Text$8 = (value) => value.box_r;
export const Shape$Text$box_g = (value) => value.box_g;
export const Shape$Text$9 = (value) => value.box_g;
export const Shape$Text$box_b = (value) => value.box_b;
export const Shape$Text$10 = (value) => value.box_b;

/**
 * Rotate `shape` by `degrees` around its geometric centre. Does not apply
 * to Background. Fill and Outline rotate with the wrapped geometry.
 */
export class Rotate extends $CustomType {
  constructor(shape, degrees) {
    super();
    this.shape = shape;
    this.degrees = degrees;
  }
}
export const Shape$Rotate = (shape, degrees) => new Rotate(shape, degrees);
export const Shape$isRotate = (value) => value instanceof Rotate;
export const Shape$Rotate$shape = (value) => value.shape;
export const Shape$Rotate$0 = (value) => value.shape;
export const Shape$Rotate$degrees = (value) => value.degrees;
export const Shape$Rotate$1 = (value) => value.degrees;

/**
 * Like Rotate, but around an explicit pivot point.
 */
export class RotateAt extends $CustomType {
  constructor(shape, degrees, around) {
    super();
    this.shape = shape;
    this.degrees = degrees;
    this.around = around;
  }
}
export const Shape$RotateAt = (shape, degrees, around) =>
  new RotateAt(shape, degrees, around);
export const Shape$isRotateAt = (value) => value instanceof RotateAt;
export const Shape$RotateAt$shape = (value) => value.shape;
export const Shape$RotateAt$0 = (value) => value.shape;
export const Shape$RotateAt$degrees = (value) => value.degrees;
export const Shape$RotateAt$1 = (value) => value.degrees;
export const Shape$RotateAt$around = (value) => value.around;
export const Shape$RotateAt$2 = (value) => value.around;

/**
 * Shift `shape` by `(dx, dy)` in world units. Does not apply to Background.
 * Fill, Outline, Text, and nested geometry move together.
 */
export class Translate extends $CustomType {
  constructor(shape, dx, dy) {
    super();
    this.shape = shape;
    this.dx = dx;
    this.dy = dy;
  }
}
export const Shape$Translate = (shape, dx, dy) => new Translate(shape, dx, dy);
export const Shape$isTranslate = (value) => value instanceof Translate;
export const Shape$Translate$shape = (value) => value.shape;
export const Shape$Translate$0 = (value) => value.shape;
export const Shape$Translate$dx = (value) => value.dx;
export const Shape$Translate$1 = (value) => value.dx;
export const Shape$Translate$dy = (value) => value.dy;
export const Shape$Translate$2 = (value) => value.dy;

/**
 * Uniform scale of `shape` about the world origin by `factor` (1.0 = unchanged).
 * Thickness scales with the geometry. Does not apply to Background.
 */
export class Scale extends $CustomType {
  constructor(shape, factor) {
    super();
    this.shape = shape;
    this.factor = factor;
  }
}
export const Shape$Scale = (shape, factor) => new Scale(shape, factor);
export const Shape$isScale = (value) => value instanceof Scale;
export const Shape$Scale$shape = (value) => value.shape;
export const Shape$Scale$0 = (value) => value.shape;
export const Shape$Scale$factor = (value) => value.factor;
export const Shape$Scale$1 = (value) => value.factor;

/**
 * Extends the animation timeline without drawing. Use
 * `Path(Hold(), 0, t, 1)` so `clock` can keep advancing to `t`.
 */
export class Hold extends $CustomType {}
export const Shape$Hold$const = new Hold();
export const Shape$Hold = () => Shape$Hold$const;
export const Shape$isHold = (value) => value instanceof Hold;

export class Path extends $CustomType {
  constructor(shape, start, end, thickness) {
    super();
    this.shape = shape;
    this.start = start;
    this.end = end;
    this.thickness = thickness;
  }
}
export const Path$Path = (shape, start, end, thickness) =>
  new Path(shape, start, end, thickness);
export const Path$isPath = (value) => value instanceof Path;
export const Path$Path$shape = (value) => value.shape;
export const Path$Path$0 = (value) => value.shape;
export const Path$Path$start = (value) => value.start;
export const Path$Path$1 = (value) => value.start;
export const Path$Path$end = (value) => value.end;
export const Path$Path$2 = (value) => value.end;
export const Path$Path$thickness = (value) => value.thickness;
export const Path$Path$3 = (value) => value.thickness;
