//# sourceMappingURL=render.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import {
  setDrawing as set_drawing,
  setSpeed as set_speed,
  setKeepClockRunning as set_keep_clock_running,
  setZoom as set_zoom,
  resetClock as reset_clock,
  restartClock as restart_clock,
  onClock as on_clock,
  exportPng as export_png,
  exportGif as export_gif,
  gifCaptureStart as gif_capture_start,
  gifCaptureFrame as gif_capture_frame,
  gifCaptureFinish as gif_capture_finish,
  setClock as set_clock,
  getEndClock as get_end_clock,
} from "./canvas.mjs";
import {
  Ok,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  divideFloat,
} from "./gleam.mjs";
import { sin, cos, pi } from "./math_ffi.mjs";
import * as $shape from "./shape.mjs";
import {
  Background,
  Circle,
  ColorLine,
  CosCurve,
  CubicCurve,
  Ellipse,
  Fill,
  Hold,
  Line,
  Outline,
  Path,
  Point,
  QuadraticCurve,
  QuarticCurve,
  Rectangle,
  RegularPolygon,
  Rotate,
  RotateAt,
  Scale,
  SinCurve,
  Text,
  Translate,
  Triangle,
} from "./shape.mjs";

export {
  export_gif,
  export_png,
  get_end_clock,
  gif_capture_finish,
  gif_capture_frame,
  gif_capture_start,
  on_clock,
  reset_clock,
  restart_clock,
  set_clock,
  set_drawing,
  set_keep_clock_running,
  set_speed,
  set_zoom,
};

export class RenderPath extends $CustomType {
  constructor(points, thickness, color, start, end, style, text, kind, font, box_color, angle) {
    super();
    this.points = points;
    this.thickness = thickness;
    this.color = color;
    this.start = start;
    this.end = end;
    this.style = style;
    this.text = text;
    this.kind = kind;
    this.font = font;
    this.box_color = box_color;
    this.angle = angle;
  }
}
export const RenderPath$RenderPath = (points, thickness, color, start, end, style, text, kind, font, box_color, angle) =>
  new RenderPath(points,
  thickness,
  color,
  start,
  end,
  style,
  text,
  kind,
  font,
  box_color,
  angle);
export const RenderPath$isRenderPath = (value) => value instanceof RenderPath;
export const RenderPath$RenderPath$points = (value) => value.points;
export const RenderPath$RenderPath$0 = (value) => value.points;
export const RenderPath$RenderPath$thickness = (value) => value.thickness;
export const RenderPath$RenderPath$1 = (value) => value.thickness;
export const RenderPath$RenderPath$color = (value) => value.color;
export const RenderPath$RenderPath$2 = (value) => value.color;
export const RenderPath$RenderPath$start = (value) => value.start;
export const RenderPath$RenderPath$3 = (value) => value.start;
export const RenderPath$RenderPath$end = (value) => value.end;
export const RenderPath$RenderPath$4 = (value) => value.end;
export const RenderPath$RenderPath$style = (value) => value.style;
export const RenderPath$RenderPath$5 = (value) => value.style;
export const RenderPath$RenderPath$text = (value) => value.text;
export const RenderPath$RenderPath$6 = (value) => value.text;
export const RenderPath$RenderPath$kind = (value) => value.kind;
export const RenderPath$RenderPath$7 = (value) => value.kind;
export const RenderPath$RenderPath$font = (value) => value.font;
export const RenderPath$RenderPath$8 = (value) => value.font;
export const RenderPath$RenderPath$box_color = (value) => value.box_color;
export const RenderPath$RenderPath$9 = (value) => value.box_color;
export const RenderPath$RenderPath$angle = (value) => value.angle;
export const RenderPath$RenderPath$10 = (value) => value.angle;

function list_range_go(loop$lo, loop$hi, loop$acc) {
  while (true) {
    let lo = loop$lo;
    let hi = loop$hi;
    let acc = loop$acc;
    let $ = hi < lo;
    if ($) {
      return $list.reverse(acc);
    } else {
      loop$lo = lo;
      loop$hi = hi - 1;
      loop$acc = listPrepend(hi, acc);
    }
  }
}

/**
 * Inclusive integer range [lo, hi]. Empty when hi < lo.
 * 
 * @ignore
 */
function list_range(lo, hi) {
  let $ = hi < lo;
  if ($) {
    return $List$Empty$const;
  } else {
    return list_range_go(lo, hi, $List$Empty$const);
  }
}

function wave_points(x0, x1, amplitude, samples, use_sin) {
  let _block;
  let $ = samples < 2;
  if ($) {
    _block = 2;
  } else {
    _block = samples;
  }
  let n = _block;
  let span = x1 - x0;
  return $list.map(
    list_range(0, n - 1),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(n - 1));
      let x = x0 + (span * t);
      let angle = (t * 2.0) * pi();
      let _block$1;
      if (use_sin) {
        _block$1 = amplitude * sin(angle);
      } else {
        _block$1 = amplitude * cos(angle);
      }
      let y = _block$1;
      return new Point(x, y);
    },
  );
}

function stroked(points, path, color) {
  return new RenderPath(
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
  );
}

function pow_int(base, degree) {
  if (degree === 2) {
    return base * base;
  } else if (degree === 3) {
    return (base * base) * base;
  } else if (degree === 4) {
    let sq = base * base;
    return sq * sq;
  } else {
    return base;
  }
}

function poly_points(x0, x1, scale, samples, degree) {
  let _block;
  let $ = samples < 2;
  if ($) {
    _block = 2;
  } else {
    _block = samples;
  }
  let n = _block;
  let _block$1;
  let $1 = scale === 0.0;
  if ($1) {
    _block$1 = 1.0;
  } else {
    _block$1 = scale;
  }
  let s = _block$1;
  return $list.map(
    list_range(0, n - 1),
    (i) => {
      let t = divideFloat($int.to_float(i), $int.to_float(n - 1));
      let x = x0 + ((x1 - x0) * t);
      let y = divideFloat(pow_int(x, degree), s);
      return new Point(x, y);
    },
  );
}

function close(points) {
  if (points instanceof $Empty) {
    return points;
  } else {
    let first = points.head;
    return $list.append(points, listPrepend(first, $List$Empty$const));
  }
}

function regular_polygon_points(center, sides, radius) {
  let _block;
  let $ = sides < 3;
  if ($) {
    _block = 3;
  } else {
    _block = sides;
  }
  let n = _block;
  let pts = $list.map(
    list_range(0, n - 1),
    (i) => {
      let t = (divideFloat(($int.to_float(i) * (2.0 * pi())), $int.to_float(n))) - (pi() / 2.0);
      return new Point(
        center.x + (radius * cos(t)),
        center.y + (radius * sin(t)),
      );
    },
  );
  return close(pts);
}

function rectangle_points(center, width, height) {
  let hw = width / 2.0;
  let hh = height / 2.0;
  return close(
    listPrepend(
      new Point(center.x - hw, center.y - hh),
      listPrepend(
        new Point(center.x + hw, center.y - hh),
        listPrepend(
          new Point(center.x + hw, center.y + hh),
          listPrepend(
            new Point(center.x - hw, center.y + hh),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

function ellipse_points(center, rx, ry, samples) {
  let _block;
  let $ = samples < 3;
  if ($) {
    _block = 3;
  } else {
    _block = samples;
  }
  let n = _block;
  let pts = $list.map(
    list_range(0, n - 1),
    (i) => {
      let t = divideFloat(($int.to_float(i) * (2.0 * pi())), $int.to_float(n));
      return new Point(center.x + (rx * cos(t)), center.y + (ry * sin(t)));
    },
  );
  return close(pts);
}

function rgb_css(r, g, b) {
  return ((((("rgb(" + $int.to_string($float.round(r))) + ", ") + $int.to_string(
    $float.round(g),
  )) + ", ") + $int.to_string($float.round(b))) + ")";
}

function styled(base, color, style) {
  return new RenderPath(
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
  );
}

function apply_scale(base, factor) {
  let _block;
  let $ = factor <= 0.0;
  if ($) {
    _block = 0.01;
  } else {
    _block = factor;
  }
  let f = _block;
  let pts = $list.map(
    base.points,
    (p) => { return new Point(p.x * f, p.y * f); },
  );
  return new RenderPath(
    pts,
    base.thickness * f,
    base.color,
    base.start,
    base.end,
    base.style,
    base.text,
    base.kind,
    base.font,
    base.box_color,
    base.angle,
  );
}

function apply_translation(base, dx, dy) {
  let pts = $list.map(
    base.points,
    (p) => { return new Point(p.x + dx, p.y + dy); },
  );
  return new RenderPath(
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
  );
}

function rotate_point(p, pivot, degrees) {
  let rad = ((degrees * pi())) / 180.0;
  let dx = p.x - pivot.x;
  let dy = p.y - pivot.y;
  return new Point(
    (pivot.x + (dx * cos(rad))) - (dy * sin(rad)),
    (pivot.y + (dx * sin(rad))) + (dy * cos(rad)),
  );
}

function apply_rotation(base, degrees, pivot) {
  let pts = $list.map(
    base.points,
    (p) => { return rotate_point(p, pivot, degrees); },
  );
  return new RenderPath(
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
    base.angle + degrees,
  );
}

function drop_closing_duplicate(points) {
  if (points instanceof $Empty) {
    return points;
  } else {
    let first = points.head;
    let rest = points.tail;
    let $ = $list.last(rest);
    if ($ instanceof Ok) {
      let last = $[0];
      let $1 = (last.x === first.x) && (last.y === first.y);
      if ($1) {
        return listPrepend(first, $list.take(rest, $list.length(rest) - 1));
      } else {
        return points;
      }
    } else {
      return points;
    }
  }
}

function centroid(points) {
  let unique = drop_closing_duplicate(points);
  if (unique instanceof $Empty) {
    return new Point(0.0, 0.0);
  } else {
    let n = $int.to_float($list.length(unique));
    let $ = $list.fold(
      unique,
      [0.0, 0.0],
      (acc, p) => { return [acc[0] + p.x, acc[1] + p.y]; },
    );
    let sx = $[0];
    let sy = $[1];
    return new Point(divideFloat(sx, n), divideFloat(sy, n));
  }
}

function blank_path(color, style) {
  return new RenderPath(
    $List$Empty$const,
    0.0,
    color,
    0.0,
    0.0,
    style,
    "",
    "",
    "",
    "",
    0.0,
  );
}

export function render_path(path, default_color) {
  let $ = path.shape;
  if ($ instanceof Line) {
    let a = $.start;
    let b = $.end;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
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
    );
  } else if ($ instanceof ColorLine) {
    let a = $.start;
    let b = $.end;
    let r = $.r;
    let g = $.g;
    let b_chan = $.b;
    return new RenderPath(
      listPrepend(a, listPrepend(b, $List$Empty$const)),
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
    );
  } else if ($ instanceof Circle) {
    let center = $.center;
    let radius = $.radius;
    return stroked(
      ellipse_points(center, radius, radius, 64),
      path,
      default_color,
    );
  } else if ($ instanceof Ellipse) {
    let center = $.center;
    let rx = $.rx;
    let ry = $.ry;
    return stroked(ellipse_points(center, rx, ry, 64), path, default_color);
  } else if ($ instanceof Triangle) {
    let a = $.a;
    let b = $.b;
    let c = $.c;
    return stroked(
      close(listPrepend(a, listPrepend(b, listPrepend(c, $List$Empty$const)))),
      path,
      default_color,
    );
  } else if ($ instanceof Rectangle) {
    let center = $.center;
    let width = $.width;
    let height = $.height;
    return stroked(rectangle_points(center, width, height), path, default_color);
  } else if ($ instanceof RegularPolygon) {
    let center = $.center;
    let sides = $.sides;
    let radius = $.radius;
    return stroked(
      regular_polygon_points(center, $float.round(sides), radius),
      path,
      default_color,
    );
  } else if ($ instanceof QuadraticCurve) {
    let x0 = $.x0;
    let x1 = $.x1;
    let scale = $.scale;
    let samples = $.samples;
    return stroked(
      poly_points(x0, x1, scale, $float.round(samples), 2),
      path,
      default_color,
    );
  } else if ($ instanceof CubicCurve) {
    let x0 = $.x0;
    let x1 = $.x1;
    let scale = $.scale;
    let samples = $.samples;
    return stroked(
      poly_points(x0, x1, scale, $float.round(samples), 3),
      path,
      default_color,
    );
  } else if ($ instanceof QuarticCurve) {
    let x0 = $.x0;
    let x1 = $.x1;
    let scale = $.scale;
    let samples = $.samples;
    return stroked(
      poly_points(x0, x1, scale, $float.round(samples), 4),
      path,
      default_color,
    );
  } else if ($ instanceof SinCurve) {
    let x0 = $.x0;
    let x1 = $.x1;
    let amplitude = $.amplitude;
    let samples = $.samples;
    return stroked(
      wave_points(x0, x1, amplitude, $float.round(samples), true),
      path,
      default_color,
    );
  } else if ($ instanceof CosCurve) {
    let x0 = $.x0;
    let x1 = $.x1;
    let amplitude = $.amplitude;
    let samples = $.samples;
    return stroked(
      wave_points(x0, x1, amplitude, $float.round(samples), false),
      path,
      default_color,
    );
  } else if ($ instanceof Outline) {
    let inner = $.shape;
    let r = $.r;
    let g = $.g;
    let b_chan = $.b;
    return styled(
      render_path(
        new Path(inner, path.start, path.end, path.thickness),
        default_color,
      ),
      rgb_css(r, g, b_chan),
      "stroke",
    );
  } else if ($ instanceof Fill) {
    let inner = $.shape;
    let r = $.r;
    let g = $.g;
    let b_chan = $.b;
    return styled(
      render_path(
        new Path(inner, path.start, path.end, path.thickness),
        default_color,
      ),
      rgb_css(r, g, b_chan),
      "fill",
    );
  } else if ($ instanceof Background) {
    let r = $.r;
    let g = $.g;
    let b_chan = $.b;
    return blank_path(rgb_css(r, g, b_chan), "background");
  } else if ($ instanceof Text) {
    let content = $.content;
    let kind = $.kind;
    let font = $.font;
    let center = $.center;
    let r = $.r;
    let g = $.g;
    let b_chan = $.b;
    let box_filled = $.box_filled;
    let br = $.box_r;
    let bg = $.box_g;
    let bb = $.box_b;
    let _block;
    if (box_filled) {
      _block = rgb_css(br, bg, bb);
    } else {
      _block = "";
    }
    let box = _block;
    return new RenderPath(
      listPrepend(center, listPrepend(center, $List$Empty$const)),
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
    );
  } else if ($ instanceof Rotate) {
    let inner = $.shape;
    let degrees = $.degrees;
    let base = render_path(
      new Path(inner, path.start, path.end, path.thickness),
      default_color,
    );
    return apply_rotation(base, degrees, centroid(base.points));
  } else if ($ instanceof RotateAt) {
    let inner = $.shape;
    let degrees = $.degrees;
    let around = $.around;
    let base = render_path(
      new Path(inner, path.start, path.end, path.thickness),
      default_color,
    );
    return apply_rotation(base, degrees, around);
  } else if ($ instanceof Translate) {
    let inner = $.shape;
    let dx = $.dx;
    let dy = $.dy;
    let base = render_path(
      new Path(inner, path.start, path.end, path.thickness),
      default_color,
    );
    return apply_translation(base, dx, dy);
  } else if ($ instanceof Scale) {
    let inner = $.shape;
    let factor = $.factor;
    let base = render_path(
      new Path(inner, path.start, path.end, path.thickness),
      default_color,
    );
    return apply_scale(base, factor);
  } else {
    return new RenderPath(
      $List$Empty$const,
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
    );
  }
}
