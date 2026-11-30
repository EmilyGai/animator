//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  fan(30, Point(-200, -200))
}

fn fan(n: Int, start: Point) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * 10, 200)), 0, 30, 3), ..fan(n - 1, start)]
    False -> []
  }
}
",
  ),
  #(
    "color_lines",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  [
    Path(ColorLine(Point(0 - n * 20, 0), Point(n * 20, 0), Color(220, 60, 60)), 0, 10, 4),
    Path(ColorLine(Point(0, 0 - n * 20), Point(0, n * 20), Color(60, 140, 220)), 5, 15, 4),
    Path(ColorLine(Point(0 - n * 14, 0 - n * 14), Point(n * 14, n * 14), Color(60, 180, 100)), 10, 20, 4),
    Path(ColorLine(Point(0 - n * 14, n * 14), Point(n * 14, 0 - n * 14), Color(220, 160, 40)), 15, 25, 4),
  ]
}
",
  ),
  #(
    "square_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  let turns = 20 + shape_slider / 4
  spiral(Point(0, 0), Point(1, 0), 0, turns)
}

fn spiral(p: Point, d: Point, i: Int, n: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * 24
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(Line(p, q), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 8 + shape_slider / 10
  list.flatten([
    quadrant(1, 1, n, 0),
    quadrant(-1, 1, n, n + 1),
    quadrant(-1, -1, n, { n + 1 } * 2),
    quadrant(1, -1, n, { n + 1 } * 3),
  ])
}

fn quadrant(sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  strings(0, sx, sy, n, base)
}

fn strings(i: Int, sx: Int, sy: Int, n: Int, base: Int) -> List(Path) {
  case i > n {
    True -> []
    False -> {
      let a = Point(sx * 420 * i / n, 0)
      let b = Point(0, sy * 420 * { n - i } / n)
      let t = { base + i } * 2
      [Path(Line(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> []
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      [
        Path(Line(p, q), level * 4, level * 4 + 4, depth - level),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}
",
  ),
  #(
    "circles",
    "fn draw(shape_slider: Int) -> List(Path) {
  let r = 40 + shape_slider * 2
  let small = 30 + shape_slider / 4
  [
    Path(Fill(Circle(Point(0, 0), r), Color(60, 90, 160)), 0, 18, 2),
    Path(Outline(Circle(Point(0, 0), r), Color(180, 210, 255)), 0, 18, 4),
    Path(Ellipse(Point(0, 0), r + 80, r / 2 + 20), 8, 28, 3),
    Path(Fill(Circle(Point(0 - r, 0 - r / 2), small), Color(160, 70, 90)), 16, 36, 2),
    Path(Outline(Circle(Point(0 - r, 0 - r / 2), small), Color(255, 170, 120)), 16, 36, 3),
  ]
}
",
  ),
  #(
    "polygons",
    "fn draw(shape_slider: Int) -> List(Path) {
  let n = 3 + shape_slider / 20
  let w = 220 + shape_slider
  let h = 140 + shape_slider / 2
  let poly_r = 120 + shape_slider
  [
    Path(Fill(Triangle(Point(0 - 180, 120), Point(180, 120), Point(0, 0 - 160)), Color(90, 50, 120)), 0, 14, 2),
    Path(Outline(Triangle(Point(0 - 180, 120), Point(180, 120), Point(0, 0 - 160)), Color(230, 160, 255)), 0, 14, 4),
    Path(RegularPolygon(Point(0, 40), n, poly_r), 8, 26, 3),
    Path(Rectangle(Point(0, 20), w, h), 18, 38, 3),
  ]
}
",
  ),
  #(
    "polynomials",
    "fn draw(shape_slider: Int) -> List(Path) {
  let stretch = shape_slider
  let quad = 180 + stretch * 2
  let cube = 45000 + stretch * 800
  let quart = 7000000 + stretch * 80000
  [
    Path(Line(Point(0 - 420, 0), Point(420, 0)), 0, 8, 1),
    Path(Line(Point(0, 0 - 280), Point(0, 280)), 0, 8, 1),
    Path(QuadraticCurve(0 - 280, 280, quad, 90), 5, 25, 3),
    Path(CubicCurve(0 - 220, 220, cube, 100), 12, 35, 3),
    Path(QuarticCurve(0 - 180, 180, quart, 100), 20, 45, 4),
  ]
}
",
  ),
  #(
    "waves",
    "fn draw(shape_slider: Int) -> List(Path) {
  let amp = 40 + shape_slider * 2
  [
    Path(SinCurve(0 - 400, 400, amp, 100), 0, 30, 3),
    Path(CosCurve(0 - 400, 400, amp / 2 + 20, 100), 10, 40, 3),
  ]
}
",
  ),
  #(
    "filled",
    "fn draw(shape_slider: Int) -> List(Path) {
  let r = 50 + shape_slider
  [
    Path(Background(Color(18, 26, 52)), 0, 0, 1),
    Path(Fill(Circle(Point(0 - 170, 20), r), Color(220, 90, 110)), 0, 18, 2),
    Path(Outline(Circle(Point(170, 20), r), Color(90, 180, 230)), 5, 22, 5),
    Path(RandomFill(Rectangle(Point(0, 160), 200, 110)), 10, 28, 2),
    Path(RandomOutline(Triangle(Point(0 - 130, 0 - 40), Point(130, 0 - 40), Point(0, 0 - 200))), 14, 32, 4),
    Path(Fill(RegularPolygon(Point(0, 30), 6, 55 + shape_slider / 2), Color(110, 200, 140)), 18, 40, 2),
  ]
}
",
  ),
  #(
    "message",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Where the message block starts on the canvas. Change this Point to move
  // the whole card; (0, 0) is the usual writing start at the center.
  let start = Point(0, 0 - shape_slider)
  let sx = start.x
  let sy = start.y
  [
    Path(Background(Color(28, 36, 64)), 0, 0, 1),
    Path(Fill(Ellipse(Point(sx, sy - 180), 220, 70), Color(70, 90, 140)), 0, 12, 2),
    Path(Text(\"Happy Birthday\", \"title\", Point(sx, sy), Color(255, 230, 180)), 4, 18, 1),
    Path(BoxedText(\"with love from me\", \"caption\", Point(sx, sy + 70), Color(40, 36, 60), Color(230, 210, 160)), 10, 24, 1),
    Path(Text(\"See you soon!\", \"body\", Point(sx, sy + 150), Color(150, 210, 255)), 16, 32, 1),
    Path(Outline(Circle(Point(sx - 220, sy + 200), 28), Color(255, 170, 120)), 20, 36, 3),
    Path(Outline(Circle(Point(sx + 220, sy + 200), 28), Color(120, 220, 180)), 22, 38, 3),
  ]
}
",
  ),
]
