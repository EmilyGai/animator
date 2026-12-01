//// The drawings that a browser with no saved library starts with: each one's
//// name and source.

pub const all = [
  #(
    "fan",
    "fn draw(shape_slider: Int) -> List(Path) {
  // gap_slider spaces the ray tips; a fixed number like 10 would ignore the gap slider.
  fan(30, Point(-200, -200), gap_slider)
}

fn fan(n: Int, start: Point, gap: Int) -> List(Path) {
  case n > 0 {
    True -> [Path(Line(start, Point(n * gap, 200)), 0, 30, 3), ..fan(n - 1, start, gap)]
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
  // gap_slider sets segment scale; use a fixed Int instead to lock spacing.
  spiral(Point(0, 0), Point(1, 0), 0, turns, gap_slider)
}

fn spiral(p: Point, d: Point, i: Int, n: Int, gap: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * gap
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(RotateAt(Line(p, q), rotate_slider, Point(0, 0)), i * 3, i * 3 + 3, 3),
        ..spiral(q, Point(0 - d.y, d.x), i + 1, n, gap)
      ]
    }
  }
}
",
  ),
  #(
    "spinning_spiral",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Square spiral that spins only while the Spin toggle is on.
  // Each clock tick redraws the current pose (canvas clears; no trails).
  // Speed sets how fast clock advances; Spin keeps clock running after the reveal.
  let turns = 20 + shape_slider / 4
  let spin = case auto_spin {
    True -> clock * 240 + rotate_slider
    False -> rotate_slider
  }
  list.append(
    spinning(Point(0, 0), Point(1, 0), 0, turns, gap_slider, spin),
    [Path(Hold(), 0, 360, 1)],
  )
}

fn spinning(p: Point, d: Point, i: Int, n: Int, gap: Int, spin: Int) -> List(Path) {
  case i == n {
    True -> []
    False -> {
      let len = { i / 2 + 1 } * gap
      let q = Point(p.x + d.x * len, p.y + d.y * len)
      [
        Path(RotateAt(Line(p, q), spin, Point(0, 0)), i * 3, i * 3 + 3, 3),
        ..spinning(q, Point(0 - d.y, d.x), i + 1, n, gap, spin)
      ]
    }
  }
}
",
  ),
  #(
    "hypnosis",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Round hypnotic spiral with a circle hub (default canvas colors).
  // gap_slider sets coil spacing; shape_slider adds turns.
  // Tip develops from the center outward. Spins while Spin is on.
  let turns = 10 + shape_slider / 6
  let pitch = gap_slider
  let thick = 9
  let n = turns * 24
  let spin = case auto_spin {
    True -> clock * 18 + rotate_slider
    False -> rotate_slider
  }
  list.append(
    [
      Path(Rotate(Circle(Point(0, 0), thick / 2), spin), 0, 2, thick),
      ..coil(0, n, pitch, thick, spin)
    ],
    [Path(Hold(), 0, n * 2 + 200, 1)],
  )
}

fn dir(i: Int) -> Point {
  case i % 24 {
    0 -> Point(100, 0)
    1 -> Point(96, 26)
    2 -> Point(87, 50)
    3 -> Point(71, 71)
    4 -> Point(50, 87)
    5 -> Point(26, 96)
    6 -> Point(0, 100)
    7 -> Point(0 - 26, 96)
    8 -> Point(0 - 50, 87)
    9 -> Point(0 - 71, 71)
    10 -> Point(0 - 87, 50)
    11 -> Point(0 - 96, 26)
    12 -> Point(0 - 100, 0)
    13 -> Point(0 - 96, 0 - 26)
    14 -> Point(0 - 87, 0 - 50)
    15 -> Point(0 - 71, 0 - 71)
    16 -> Point(0 - 50, 0 - 87)
    17 -> Point(0 - 26, 0 - 96)
    18 -> Point(0, 0 - 100)
    19 -> Point(26, 0 - 96)
    20 -> Point(50, 0 - 87)
    21 -> Point(71, 0 - 71)
    22 -> Point(87, 0 - 50)
    _ -> Point(96, 0 - 26)
  }
}

fn coil(i: Int, n: Int, pitch: Int, thick: Int, spin: Int) -> List(Path) {
  case i >= n {
    True -> []
    False -> {
      let r0 = { i * pitch } / 24
      let r1 = { { i + 1 } * pitch } / 24
      let a = dir(i)
      let b = dir(i + 1)
      let p = Point(a.x * r0 / 100, a.y * r0 / 100)
      let q = Point(b.x * r1 / 100, b.y * r1 / 100)
      let t0 = 2 + i * 2
      [
        Path(RotateAt(Line(p, q), spin, Point(0, 0)), t0, t0 + 2, thick),
        ..coil(i + 1, n, pitch, thick, spin)
      ]
    }
  }
}
",
  ),
  #(
    "string_art",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Each string gets a random color (Reset picks a new palette).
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
      [Path(RandomColorLine(a, b), t, t + 8, 2), ..strings(i + 1, sx, sy, n, base)]
    }
  }
}
",
  ),
  #(
    "tree",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Green branches with cute round leaves at the tips.
  let depth = 4 + shape_slider / 20
  branch(Point(0, 420), Point(0, -220), 0, depth)
}

fn branch(p: Point, d: Point, level: Int, depth: Int) -> List(Path) {
  case level == depth {
    True -> leaf(p, level)
    False -> {
      let q = Point(p.x + d.x, p.y + d.y)
      let left = Point({ d.x - d.y } / 2, { d.y + d.x } / 2)
      let right = Point({ d.x + d.y } / 2, { d.y - d.x } / 2)
      let thick = case depth - level < 2 {
        True -> 3
        False -> depth - level + 2
      }
      [
        Path(ColorLine(p, q, Color(70, 140, 95)), level * 4, level * 4 + 4, thick),
        ..list.append(
          branch(q, left, level + 1, depth),
          branch(q, right, level + 1, depth),
        )
      ]
    }
  }
}

fn leaf(tip: Point, level: Int) -> List(Path) {
  let r = 10 + gap_slider / 8
  let t = level * 4
  [
    Path(Fill(Circle(tip, r), Color(90, 170, 110)), t, t + 6, 2),
    Path(Fill(Circle(Point(tip.x + r / 2, tip.y - r / 3), r / 2 + 2), Color(140, 210, 130)), t + 1, t + 7, 2),
    Path(Fill(Circle(Point(tip.x - r / 2, tip.y - r / 4), r / 2), Color(70, 150, 95)), t + 2, t + 8, 2),
  ]
}
",
  ),
  #(
    "circles",
    "fn draw(shape_slider: Int) -> List(Path) {
  let r = 40 + shape_slider * 2
  let small = 30 + shape_slider / 4
  [
    Path(Rotate(Fill(Circle(Point(0, 0), r), Color(60, 90, 160)), rotate_slider), 0, 18, 2),
    Path(Rotate(Outline(Circle(Point(0, 0), r), Color(180, 210, 255)), rotate_slider), 0, 18, 4),
    Path(Rotate(Ellipse(Point(0, 0), r + 80, r / 2 + 20), rotate_slider), 8, 28, 3),
    Path(Rotate(Fill(Circle(Point(0 - r, 0 - r / 2), small), Color(160, 70, 90)), rotate_slider), 16, 36, 2),
    Path(Rotate(Outline(Circle(Point(0 - r, 0 - r / 2), small), Color(255, 170, 120)), rotate_slider), 16, 36, 3),
  ]
}
",
  ),
  #(
    "polygons",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Party confetti / stars — good as a small import over a card scene.
  let n = 5 + shape_slider / 25
  let r = 28 + shape_slider / 4
  let spin = case auto_spin {
    True -> clock * 24 + rotate_slider
    False -> rotate_slider
  }
  list.append(
    [
      Path(Rotate(Fill(RegularPolygon(Point(0 - 90, 0 - 40), n, r), Color(255, 170, 90)), spin), 0, 12, 2),
      Path(Rotate(Fill(Triangle(Point(0 - 40, 50), Point(40, 50), Point(0, 0 - 30)), Color(255, 120, 160)), spin + 20), 4, 16, 2),
      Path(Rotate(Fill(RegularPolygon(Point(90, 0 - 20), 6, r - 6), Color(140, 200, 255)), spin + 40), 8, 20, 2),
      Path(Rotate(Outline(RegularPolygon(Point(0, 70), n, r / 2 + 8), Color(255, 230, 140)), spin + 60), 10, 24, 3),
    ],
    [Path(Hold(), 0, 360, 1)],
  )
}
",
  ),
  #(
    "polynomials",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Soft frosting-drip curves (no axes) — nice as a cake-topper import.
  let stretch = shape_slider
  let quad = 120 + stretch
  let cube = 35000 + stretch * 500
  let quart = 5000000 + stretch * 50000
  [
    Path(ColorLine(Point(0 - 160, 40), Point(160, 40), Color(255, 230, 200)), 0, 6, 2),
    Path(QuadraticCurve(0 - 160, 160, quad, 70), 4, 22, 4),
    Path(CubicCurve(0 - 120, 120, cube, 80), 10, 30, 3),
    Path(QuarticCurve(0 - 100, 100, quart, 70), 16, 36, 3),
  ]
}
",
  ),
  #(
    "waves",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Ribbon streamers for a party scene import.
  let amp = 18 + shape_slider
  [
    Path(SinCurve(0 - 220, 220, amp, 80), 0, 24, 3),
    Path(CosCurve(0 - 220, 220, amp / 2 + 8, 80), 6, 30, 3),
    Path(SinCurve(0 - 180, 180, amp / 3 + 6, 60), 12, 36, 2),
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
  // Floating greeting (no Background) so it imports cleanly onto other scenes.
  let start = Point(0, 0 - shape_slider)
  let stretch = shape_slider
  let sx = start.x
  let sy = -300
  let quart = 4800000 + stretch * 1000
  [
    Path(Text(\"happy birthday\", \"title\", \"cursive\", Point(sx, sy), Color(255, 240, 210)), 2, 14, 1),
    Path(Text(\"from me to you\", \"caption\", \"sans\", Point(sx, sy + 55), Color(200, 220, 255)), 8, 20, 1),
    Path(Outline(Circle(Point(sx - 140, sy + 150), 16), Color(255, 170, 120)), 12, 24, 3),
    Path(Outline(Circle(Point(sx + 140, sy + 150), 16), Color(120, 220, 180)), 14, 26, 3),
    Path(Translate(QuarticCurve(100, 0 - 100, 0 - quart, 20), sx, sy + 200), 16, 36, 3),
  ]
}
",
  ),
  #(
    "capy_birthday",
    "fn draw(shape_slider: Int) -> List(Path) {
  // Extra-cute capybara + cake. Default canvas background (no Background).
  // Import tree / waves / polygons / polynomials / message around it!
  let s = shape_slider
  list.flatten([
    capy(Point(0 - 150, 50 + s / 5), s),
    cake(Point(170, 70 + s / 8), s),
    [
      Path(Fill(Ellipse(Point(0, 275), 160, 28), Color(60, 50, 40)), 26, 38, 2),
      Path(Text(\"capy birthday\", \"title\", \"sans\", Point(0, 280), Color(255, 235, 190)), 28, 40, 1),
      Path(Hold(), 0, 220, 1),
    ],
  ])
}

fn capy(c: Point, s: Int) -> List(Path) {
  let cx = c.x
  let cy = c.y
  let body_r = 72 + s / 4
  [
    // soft ground shadow
    Path(Fill(Ellipse(Point(cx + 10, cy + 78), 95, 18), Color(40, 35, 30)), 0, 6, 2),
    // back feet
    Path(Fill(Ellipse(Point(cx - 50, cy + 58), 24, 16), Color(150, 105, 70)), 1, 10, 2),
    Path(Fill(Ellipse(Point(cx + 40, cy + 58), 24, 16), Color(150, 105, 70)), 1, 10, 2),
    // belly highlight layer under body
    Path(Fill(Ellipse(Point(cx + 5, cy + 25), body_r, body_r - 28), Color(220, 185, 150)), 2, 14, 2),
    // body
    Path(Fill(Ellipse(Point(cx, cy + 8), body_r + 22, body_r - 8), Color(198, 155, 115)), 3, 16, 2),
    Path(Outline(Ellipse(Point(cx, cy + 8), body_r + 22, body_r - 8), Color(110, 75, 48)), 3, 16, 5),
    // front feet tuck
    Path(Fill(Ellipse(Point(cx - 20, cy + 52), 18, 12), Color(165, 120, 85)), 4, 12, 2),
    Path(Fill(Ellipse(Point(cx + 25, cy + 52), 18, 12), Color(165, 120, 85)), 4, 12, 2),
    // head
    Path(Fill(Ellipse(Point(cx + 58, cy - 28), 52, 44), Color(198, 155, 115)), 6, 20, 2),
    Path(Outline(Ellipse(Point(cx + 58, cy - 28), 52, 44), Color(110, 75, 48)), 6, 20, 5),
    // cheek fluff
    Path(Fill(Ellipse(Point(cx + 48, cy - 8), 18, 14), Color(210, 170, 135)), 7, 18, 2),
    // snout
    Path(Fill(Ellipse(Point(cx + 92, cy - 8), 30, 22), Color(170, 125, 90)), 8, 20, 2),
    Path(Outline(Ellipse(Point(cx + 92, cy - 8), 30, 22), Color(110, 75, 48)), 8, 20, 3),
    // nose + nostrils
    Path(Fill(Ellipse(Point(cx + 108, cy - 12), 10, 8), Color(90, 60, 45)), 10, 20, 2),
    Path(Fill(Circle(Point(cx + 104, cy - 12), 2), Color(50, 35, 25)), 10, 20, 2),
    Path(Fill(Circle(Point(cx + 112, cy - 12), 2), Color(50, 35, 25)), 10, 20, 2),
    // mouth smile
    Path(ColorLine(Point(cx + 100, cy + 2), Point(cx + 112, cy + 6), Color(90, 60, 45)), 11, 20, 2),
    // ear
    Path(Fill(Ellipse(Point(cx + 28, cy - 58), 14, 18), Color(160, 115, 80)), 8, 18, 2),
    Path(Outline(Ellipse(Point(cx + 28, cy - 58), 14, 18), Color(110, 75, 48)), 8, 18, 3),
    Path(Fill(Ellipse(Point(cx + 28, cy - 58), 7, 10), Color(230, 170, 165)), 9, 18, 2),
    // eye (crescent-cute): white, iris, shine
    Path(Fill(Ellipse(Point(cx + 72, cy - 32), 9, 10), Color(255, 250, 240)), 11, 22, 2),
    Path(Fill(Circle(Point(cx + 73, cy - 31), 5), Color(55, 40, 30)), 11, 22, 2),
    Path(Fill(Circle(Point(cx + 75, cy - 33), 2), Color(255, 255, 255)), 12, 22, 2),
    // soft closed-lid smile line above eye
    Path(ColorLine(Point(cx + 64, cy - 40), Point(cx + 80, cy - 38), Color(110, 75, 48)), 12, 22, 2),
    // blush
    Path(Fill(Ellipse(Point(cx + 58, cy - 10), 12, 8), Color(245, 165, 175)), 12, 22, 2),
    // party hat
    Path(Fill(Triangle(Point(cx + 38, cy - 58), Point(cx + 95, cy - 58), Point(cx + 66, cy - 138)), Color(255, 252, 250)), 14, 28, 2),
    Path(Outline(Triangle(Point(cx + 38, cy - 58), Point(cx + 95, cy - 58), Point(cx + 66, cy - 138)), Color(110, 75, 48)), 14, 28, 4),
    Path(ColorLine(Point(cx + 46, cy - 72), Point(cx + 86, cy - 72), Color(255, 120, 165)), 16, 26, 5),
    Path(ColorLine(Point(cx + 50, cy - 92), Point(cx + 82, cy - 92), Color(255, 120, 165)), 16, 26, 5),
    Path(ColorLine(Point(cx + 54, cy - 112), Point(cx + 78, cy - 112), Color(255, 120, 165)), 16, 26, 5),
    // hat brim
    Path(Fill(Ellipse(Point(cx + 66, cy - 56), 32, 8), Color(255, 245, 240)), 15, 26, 2),
    Path(Outline(Ellipse(Point(cx + 66, cy - 56), 32, 8), Color(110, 75, 48)), 15, 26, 2),
    // star
    Path(Fill(RegularPolygon(Point(cx + 66, cy - 148), 5, 16), Color(255, 215, 80)), 18, 30, 2),
    Path(Outline(RegularPolygon(Point(cx + 66, cy - 148), 5, 16), Color(210, 150, 40)), 18, 30, 3),
    Path(Fill(Circle(Point(cx + 66, cy - 148), 4), Color(255, 245, 180)), 19, 30, 2),
  ]
}

fn cake(c: Point, s: Int) -> List(Path) {
  let cx = c.x
  let cy = c.y
  let w = 88 + s / 3
  [
    // plate shadow + plate
    Path(Fill(Ellipse(Point(cx + 4, cy + 82), w + 28, 14), Color(40, 35, 30)), 2, 12, 2),
    Path(Fill(Ellipse(Point(cx, cy + 72), w + 26, 16), Color(245, 245, 245)), 4, 14, 2),
    Path(Outline(Ellipse(Point(cx, cy + 72), w + 26, 16), Color(180, 180, 180)), 4, 14, 2),
    // cake layers (sponge)
    Path(Fill(Rectangle(Point(cx, cy + 28), w * 2, 70), Color(255, 205, 95)), 6, 18, 2),
    Path(Outline(Rectangle(Point(cx, cy + 28), w * 2, 70), Color(190, 140, 60)), 6, 18, 4),
    Path(Fill(Rectangle(Point(cx, cy + 8), w * 2 - 8, 18), Color(255, 185, 80)), 8, 18, 2),
    // cream frosting crown + drips
    Path(Fill(Ellipse(Point(cx, cy - 18), w + 6, 26), Color(255, 252, 248)), 10, 24, 2),
    Path(Fill(Circle(Point(cx - 48, cy - 2), 18), Color(255, 252, 248)), 10, 24, 2),
    Path(Fill(Circle(Point(cx - 12, cy + 4), 16), Color(255, 252, 248)), 10, 24, 2),
    Path(Fill(Circle(Point(cx + 28, cy), 17), Color(255, 252, 248)), 10, 24, 2),
    Path(Fill(Circle(Point(cx + 55, cy - 6), 15), Color(255, 252, 248)), 10, 24, 2),
    // strawberries with tiny leaves
    Path(Fill(Circle(Point(cx - 40, cy - 30), 13), Color(230, 75, 85)), 14, 26, 2),
    Path(Fill(Circle(Point(cx - 40, cy - 34), 5), Color(255, 120, 120)), 14, 26, 2),
    Path(Fill(Triangle(Point(cx - 46, cy - 42), Point(cx - 34, cy - 42), Point(cx - 40, cy - 52)), Color(90, 170, 100)), 15, 26, 2),
    Path(Fill(Circle(Point(cx + 2, cy - 36), 12), Color(230, 75, 85)), 14, 26, 2),
    Path(Fill(Circle(Point(cx + 2, cy - 40), 4), Color(255, 120, 120)), 14, 26, 2),
    Path(Fill(Triangle(Point(cx - 4, cy - 47), Point(cx + 8, cy - 47), Point(cx + 2, cy - 56)), Color(90, 170, 100)), 15, 26, 2),
    Path(Fill(Circle(Point(cx + 42, cy - 30), 13), Color(230, 75, 85)), 14, 26, 2),
    Path(Fill(Circle(Point(cx + 42, cy - 34), 5), Color(255, 120, 120)), 14, 26, 2),
    Path(Fill(Triangle(Point(cx + 36, cy - 42), Point(cx + 48, cy - 42), Point(cx + 42, cy - 52)), Color(90, 170, 100)), 15, 26, 2),
    // candle with stripe
    Path(Fill(Rectangle(Point(cx, cy - 72), 12, 48), Color(255, 190, 210)), 16, 30, 2),
    Path(Outline(Rectangle(Point(cx, cy - 72), 12, 48), Color(220, 140, 170)), 16, 30, 2),
    Path(ColorLine(Point(cx - 3, cy - 90), Point(cx - 3, cy - 52), Color(255, 255, 255)), 17, 30, 3),
    // flame
    Path(Fill(Ellipse(Point(cx, cy - 108), 11, 18), Color(255, 170, 50)), 18, 32, 2),
    Path(Fill(Ellipse(Point(cx, cy - 112), 6, 10), Color(255, 240, 150)), 18, 32, 2),
    Path(Fill(Circle(Point(cx, cy - 118), 3), Color(255, 255, 220)), 19, 32, 2),
    // sparkles
    Path(Fill(RegularPolygon(Point(cx - 48, cy - 115), 4, 9), Color(255, 235, 140)), 20, 34, 2),
    Path(Fill(RegularPolygon(Point(cx + 48, cy - 105), 4, 8), Color(255, 235, 140)), 20, 34, 2),
    Path(Fill(RegularPolygon(Point(cx + 20, cy - 130), 4, 6), Color(255, 245, 180)), 21, 34, 2),
  ]
}
",
  ),
]
