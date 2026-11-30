//# sourceMappingURL=examples.mjs.map
import { toList } from "./gleam.mjs";

export const all = /* @__PURE__ */ toList([
  [
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {\n  // gap_slider spaces the ray tips; a fixed number like 10 would ignore the gap slider.\n  fan(30, Point(-200, -200), gap_slider)\n}\n\nfn fan(n: Int, start: Point, gap: Int) -> List(Path) {\n  case n > 0 {\n    True -> [Path(Line(start, Point(n * gap, 200)), 0, 30, 3), ..fan(n - 1, start, gap)]\n    False -> []\n  }\n}\n",
  ],
  [
    "color_lines",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  [\n    Path(ColorLine(Point(0 - n * 20, 0), Point(n * 20, 0), Color(220, 60, 60)), 0, 10, 4),\n    Path(ColorLine(Point(0, 0 - n * 20), Point(0, n * 20), Color(60, 140, 220)), 5, 15, 4),\n    Path(ColorLine(Point(0 - n * 14, 0 - n * 14), Point(n * 14, n * 14), Color(60, 180, 100)), 10, 20, 4),\n    Path(ColorLine(Point(0 - n * 14, n * 14), Point(n * 14, 0 - n * 14), Color(220, 160, 40)), 15, 25, 4),\n  ]\n}\n",
  ],
  [
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let turns = 20 + shape_slider / 4\n  // gap_slider sets segment scale; use a fixed Int instead to lock spacing.\n  spiral(Point(0, 0), Point(1, 0), 0, turns, gap_slider)\n}\n\nfn spiral(p: Point, d: Point, i: Int, n: Int, gap: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let len = { i / 2 + 1 } * gap\n      let q = Point(p.x + d.x * len, p.y + d.y * len)\n      [\n        Path(RotateAt(Line(p, q), rotate_slider, Point(0, 0)), i * 3, i * 3 + 3, 3),\n        ..spiral(q, Point(0 - d.y, d.x), i + 1, n, gap)\n      ]\n    }\n  }\n}\n",
  ],
  [
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  list.flatten([\n    quadrant(1, 1, n, 0),\n    quadrant(-1, 1, n, n + 1),\n    quadrant(-1, -1, n, { n + 1 } * 2),\n    quadrant(1, -1, n, { n + 1 } * 3),\n  ])\n}\n\nfn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  strings(0, sx, sy, n, base)\n}\n\nfn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  case i > n {\n    True -> []\n    False -> {\n      let a = Point(sx * 420 * i / n, 0)\n      let b = Point(0, sy * 420 * { n - i } / n)\n      let t = { base + i } * 2\n      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]\n    }\n  }\n}\n",
  ],
  [
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let depth = 4 + shape_slider / 20\n  branch(Point(0, 420), Point(0, -220), 0, depth)\n}\n\nfn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {\n  case level == depth {\n    True -> []\n    False -> {\n      let q = Point(p.x + d.x, p.y + d.y)\n      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)\n      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)\n      [\n        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),\n        ..list.append(\n          branch(q, left, level + 1, depth),\n          branch(q, right, level + 1, depth),\n        )\n      ]\n    }\n  }\n}\n",
  ],
  [
    "circles",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let r = 40 + shape_slider * 2\n  let small = 30 + shape_slider / 4\n  [\n    Path(Rotate(Fill(Circle(Point(0, 0), r), Color(60, 90, 160)), rotate_slider), 0, 18, 2),\n    Path(Rotate(Outline(Circle(Point(0, 0), r), Color(180, 210, 255)), rotate_slider), 0, 18, 4),\n    Path(Rotate(Ellipse(Point(0, 0), r + 80, r / 2 + 20), rotate_slider), 8, 28, 3),\n    Path(Rotate(Fill(Circle(Point(0 - r, 0 - r / 2), small), Color(160, 70, 90)), rotate_slider), 16, 36, 2),\n    Path(Rotate(Outline(Circle(Point(0 - r, 0 - r / 2), small), Color(255, 170, 120)), rotate_slider), 16, 36, 3),\n  ]\n}\n",
  ],
  [
    "polygons",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 3 + shape_slider / 20\n  let w = 220 + shape_slider\n  let h = 140 + shape_slider / 2\n  let poly_r = 120 + shape_slider\n  [\n    Path(Rotate(Fill(Triangle(Point(0 - 180, 120), Point(180, 120), Point(0, 0 - 160)), Color(90, 50, 120)), rotate_slider), 0, 14, 2),\n    Path(Rotate(Outline(Triangle(Point(0 - 180, 120), Point(180, 120), Point(0, 0 - 160)), Color(230, 160, 255)), rotate_slider), 0, 14, 4),\n    Path(Rotate(RegularPolygon(Point(0, 40), n, poly_r), rotate_slider), 8, 26, 3),\n    Path(Rotate(Rectangle(Point(0, 20), w, h), rotate_slider), 18, 38, 3),\n  ]\n}\n",
  ],
  [
    "polynomials",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let stretch = shape_slider\n  let quad = 180 + stretch * 2\n  let cube = 45000 + stretch * 800\n  let quart = 7000000 + stretch * 80000\n  [\n    Path(Line(Point(0 - 420, 0), Point(420, 0)), 0, 8, 1),\n    Path(Line(Point(0, 0 - 280), Point(0, 280)), 0, 8, 1),\n    Path(QuadraticCurve(0 - 280, 280, quad, 90), 5, 25, 3),\n    Path(CubicCurve(0 - 220, 220, cube, 100), 12, 35, 3),\n    Path(QuarticCurve(0 - 180, 180, quart, 100), 20, 45, 4),\n  ]\n}\n",
  ],
  [
    "waves",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let amp = 40 + shape_slider * 2\n  [\n    Path(SinCurve(0 - 400, 400, amp, 100), 0, 30, 3),\n    Path(CosCurve(0 - 400, 400, amp / 2 + 20, 100), 10, 40, 3),\n  ]\n}\n",
  ],
  [
    "filled",
    "fn draw(shape_slider: Int) -> List(Path) {\n  let r = 50 + shape_slider\n  [\n    Path(Background(Color(18, 26, 52)), 0, 0, 1),\n    Path(Fill(Circle(Point(0 - 170, 20), r), Color(220, 90, 110)), 0, 18, 2),\n    Path(Outline(Circle(Point(170, 20), r), Color(90, 180, 230)), 5, 22, 5),\n    Path(RandomFill(Rectangle(Point(0, 160), 200, 110)), 10, 28, 2),\n    Path(RandomOutline(Triangle(Point(0 - 130, 0 - 40), Point(130, 0 - 40), Point(0, 0 - 200))), 14, 32, 4),\n    Path(Fill(RegularPolygon(Point(0, 30), 6, 55 + shape_slider / 2), Color(110, 200, 140)), 18, 40, 2),\n  ]\n}\n",
  ],
  [
    "message",
    "fn draw(shape_slider: Int) -> List(Path) {\n  // Where the message block starts on the canvas. Change this Point to move\n  // the whole card; (0, 0) is the usual writing start at the center.\n  let start = Point(0, 0 - shape_slider)\n  let sx = start.x\n  let sy = start.y\n  [\n    Path(Background(Color(28, 36, 64)), 0, 0, 1),\n    Path(Fill(Ellipse(Point(sx, sy - 180), 220, 70), Color(70, 90, 140)), 0, 12, 2),\n    Path(Text(\"Happy Birthday\", \"title\", \"cursive\", Point(sx, sy), Color(255, 230, 180)), 4, 18, 1),\n    Path(BoxedText(\"with love from me\", \"caption\", \"serif\", Point(sx, sy + 70), Color(40, 36, 60), Color(230, 210, 160)), 10, 24, 1),\n    Path(Text(\"See you soon!\", \"body\", \"sans\", Point(sx, sy + 150), Color(150, 210, 255)), 16, 32, 1),\n    Path(Outline(Circle(Point(sx - 220, sy + 200), 28), Color(255, 170, 120)), 20, 36, 3),\n    Path(Outline(Circle(Point(sx + 220, sy + 200), 28), Color(120, 220, 180)), 22, 38, 3),\n  ]\n}\n",
  ],
]);
