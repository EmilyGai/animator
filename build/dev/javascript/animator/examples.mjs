//# sourceMappingURL=examples.mjs.map
import { List$Empty$const as $List$Empty$const, prepend as listPrepend } from "./gleam.mjs";

export const all = /* @__PURE__ */ listPrepend(
  [
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {\n  fan(30, Point(-200, -200))\n}\n\nfn fan(n: Int, start: Point) -> List(Path) {\n  case n > 0 {\n    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]\n    False -> []\n  }\n}\n",
  ],
  listPrepend(
    [
      "color_lines",
      "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  [\n    Path(ColorLine(Point(0 - n * 20, 0), Point(n * 20, 0), Color(220, 60, 60)), 0, 10, 4),\n    Path(ColorLine(Point(0, 0 - n * 20), Point(0, n * 20), Color(60, 140, 220)), 5, 15, 4),\n    Path(ColorLine(Point(0 - n * 14, 0 - n * 14), Point(n * 14, n * 14), Color(60, 180, 100)), 10, 20, 4),\n    Path(ColorLine(Point(0 - n * 14, n * 14), Point(n * 14, 0 - n * 14), Color(220, 160, 40)), 15, 25, 4),\n  ]\n}\n",
    ],
    listPrepend(
      [
        "square_spiral",
        "fn draw(shape_slider: Int) -> List(Path) {\n  let turns = 20 + shape_slider / 4\n  spiral(Point(0, 0), Point(1, 0), 0, turns)\n}\n\nfn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {\n  case i == n {\n    True -> []\n    False -> {\n      let len = { i / 2 + 1 } * 24\n      let q = Point(p.x + d.x * len, p.y + d.y * len)\n      [\n        Path(Line(p, q), i * 3, i * 3 + 3, 3),\n        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)\n      ]\n    }\n  }\n}\n",
      ],
      listPrepend(
        [
          "string_art",
          "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 8 + shape_slider / 10\n  list.flatten([\n    quadrant(1, 1, n, 0),\n    quadrant(-1, 1, n, n + 1),\n    quadrant(-1, -1, n, { n + 1 } * 2),\n    quadrant(1, -1, n, { n + 1 } * 3),\n  ])\n}\n\nfn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  strings(0, sx, sy, n, base)\n}\n\nfn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {\n  case i > n {\n    True -> []\n    False -> {\n      let a = Point(sx * 420 * i / n, 0)\n      let b = Point(0, sy * 420 * { n - i } / n)\n      let t = { base + i } * 2\n      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]\n    }\n  }\n}\n",
        ],
        listPrepend(
          [
            "tree",
            "fn draw(shape_slider: Int) -> List(Path) {\n  let depth = 4 + shape_slider / 20\n  branch(Point(0, 420), Point(0, -220), 0, depth)\n}\n\nfn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {\n  case level == depth {\n    True -> []\n    False -> {\n      let q = Point(p.x + d.x, p.y + d.y)\n      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)\n      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)\n      [\n        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),\n        ..list.append(\n          branch(q, left, level + 1, depth),\n          branch(q, right, level + 1, depth),\n        )\n      ]\n    }\n  }\n}\n",
          ],
          listPrepend(
            [
              "circles",
              "fn draw(shape_slider: Int) -> List(Path) {\n  let r = 40 + shape_slider * 2\n  [\n    Path(Circle(Point(0, 0), r), 0, 20, 3),\n    Path(Ellipse(Point(0, 0), r + 80, r / 2 + 20), 10, 30, 3),\n    Path(Circle(Point(0 - r, 0 - r / 2), 30 + shape_slider / 4), 20, 40, 2),\n  ]\n}\n",
            ],
            listPrepend(
              [
                "polygons",
                "fn draw(shape_slider: Int) -> List(Path) {\n  let n = 3 + shape_slider / 20\n  let w = 220 + shape_slider\n  let h = 140 + shape_slider / 2\n  [\n    Path(Triangle(Point(0 - 180, 120), Point(180, 120), Point(0, 0 - 160)), 0, 15, 3),\n    Path(RegularPolygon(Point(0, 40), n, 120 + shape_slider), 10, 30, 3),\n    Path(Rectangle(Point(0, 20), w, h), 20, 40, 3),\n  ]\n}\n",
              ],
              listPrepend(
                [
                  "polynomials",
                  "fn draw(shape_slider: Int) -> List(Path) {\n  let stretch = shape_slider\n  let quad = 180 + stretch * 2\n  let cube = 45000 + stretch * 800\n  let quart = 7000000 + stretch * 80000\n  [\n    Path(Line(Point(0 - 420, 0), Point(420, 0)), 0, 8, 1),\n    Path(Line(Point(0, 0 - 280), Point(0, 280)), 0, 8, 1),\n    Path(QuadraticCurve(0 - 280, 280, quad, 90), 5, 25, 3),\n    Path(CubicCurve(0 - 220, 220, cube, 100), 12, 35, 3),\n    Path(QuarticCurve(0 - 180, 180, quart, 100), 20, 45, 4),\n  ]\n}\n",
                ],
                listPrepend(
                  [
                    "waves",
                    "fn draw(shape_slider: Int) -> List(Path) {\n  let amp = 40 + shape_slider * 2\n  [\n    Path(SinCurve(0 - 400, 400, amp, 100), 0, 30, 3),\n    Path(CosCurve(0 - 400, 400, amp / 2 + 20, 100), 10, 40, 3),\n  ]\n}\n",
                  ],
                  $List$Empty$const,
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  ),
);
