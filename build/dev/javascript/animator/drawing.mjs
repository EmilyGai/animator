//# sourceMappingURL=drawing.mjs.map
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $errors from "./errors.mjs";
import { BadDrawing, EvalError$PathLimit$const } from "./errors.mjs";
import * as $evaluator from "./evaluator.mjs";
import { VBool, VData, VInt, VList, VString } from "./evaluator.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
} from "./gleam.mjs";
import * as $limits from "./limits.mjs";
import * as $mutable_dict from "./mutable_dict.mjs";
import * as $shape from "./shape.mjs";
import {
  Background,
  Circle,
  ColorLine,
  CosCurve,
  CubicCurve,
  Ellipse,
  Fill,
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
  SinCurve,
  Text,
  Scale,
  Translate,
  Triangle,
  Shape$Hold$const,
} from "./shape.mjs";

function int_max(a, b) {
  let $ = a > b;
  if ($) {
    return a;
  } else {
    return b;
  }
}

function to_point(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("expected a Point"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(new BadDrawing("expected a Point"));
      } else if ($1.tail instanceof $Empty) {
        let $2 = $.head;
        if ($2 instanceof VInt) {
          let $3 = $1.head;
          if ($3 instanceof VInt && v.tag === "Point") {
            let x = $2[0];
            let y = $3[0];
            return new Ok(new Point($int.to_float(x), $int.to_float(y)));
          } else {
            return new Error(new BadDrawing("expected a Point"));
          }
        } else {
          return new Error(new BadDrawing("expected a Point"));
        }
      } else {
        return new Error(new BadDrawing("expected a Point"));
      }
    }
  } else {
    return new Error(new BadDrawing("expected a Point"));
  }
}

function to_geometry(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(
        new BadDrawing("a Path's shape must be a recognized shape"),
      );
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("a Path's shape must be a recognized shape"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = v.tag;
          if ($3 === "Line") {
            let start = $.head;
            let end = $1.head;
            return $result.try$(
              to_point(start),
              (a) => {
                return $result.try$(
                  to_point(end),
                  (b) => { return new Ok(new Line(a, b)); },
                );
              },
            );
          } else if ($3 === "Circle") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let center = $.head;
              let radius = $4[0];
              return $result.try$(
                to_point(center),
                (c) => {
                  return new Ok(
                    new Circle(c, $int.to_float(int_max(radius, 0))),
                  );
                },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("a Path's shape must be a recognized shape"),
            );
          }
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = v.tag;
                if ($6 === "Ellipse") {
                  let center = $.head;
                  let rx = $4[0];
                  let ry = $5[0];
                  return $result.try$(
                    to_point(center),
                    (c) => {
                      return new Ok(
                        new Ellipse(
                          c,
                          $int.to_float(int_max(rx, 0)),
                          $int.to_float(int_max(ry, 0)),
                        ),
                      );
                    },
                  );
                } else if ($6 === "Triangle") {
                  let a = $.head;
                  let b = $4;
                  let c = $5;
                  return $result.try$(
                    to_point(a),
                    (pa) => {
                      return $result.try$(
                        to_point(b),
                        (pb) => {
                          return $result.try$(
                            to_point(c),
                            (pc) => { return new Ok(new Triangle(pa, pb, pc)); },
                          );
                        },
                      );
                    },
                  );
                } else if ($6 === "Rectangle") {
                  let center = $.head;
                  let width = $4[0];
                  let height = $5[0];
                  return $result.try$(
                    to_point(center),
                    (c) => {
                      return new Ok(
                        new Rectangle(
                          c,
                          $int.to_float(int_max(width, 0)),
                          $int.to_float(int_max(height, 0)),
                        ),
                      );
                    },
                  );
                } else if ($6 === "RegularPolygon") {
                  let center = $.head;
                  let sides = $4[0];
                  let radius = $5[0];
                  return $result.try$(
                    to_point(center),
                    (c) => {
                      return new Ok(
                        new RegularPolygon(
                          c,
                          $int.to_float(int_max(sides, 3)),
                          $int.to_float(int_max(radius, 0)),
                        ),
                      );
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              } else if (v.tag === "Triangle") {
                let a = $.head;
                let b = $4;
                let c = $5;
                return $result.try$(
                  to_point(a),
                  (pa) => {
                    return $result.try$(
                      to_point(b),
                      (pb) => {
                        return $result.try$(
                          to_point(c),
                          (pc) => { return new Ok(new Triangle(pa, pb, pc)); },
                        );
                      },
                    );
                  },
                );
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            } else if (v.tag === "Triangle") {
              let a = $.head;
              let b = $4;
              let c = $2.head;
              return $result.try$(
                to_point(a),
                (pa) => {
                  return $result.try$(
                    to_point(b),
                    (pb) => {
                      return $result.try$(
                        to_point(c),
                        (pc) => { return new Ok(new Triangle(pa, pb, pc)); },
                      );
                    },
                  );
                },
              );
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else if ($3.tail instanceof $Empty) {
            let $4 = $.head;
            if ($4 instanceof VInt) {
              let $5 = $1.head;
              if ($5 instanceof VInt) {
                let $6 = $2.head;
                if ($6 instanceof VInt) {
                  let $7 = $3.head;
                  if ($7 instanceof VInt) {
                    let $8 = v.tag;
                    if ($8 === "QuadraticCurve") {
                      let x0 = $4[0];
                      let x1 = $5[0];
                      let scale = $6[0];
                      let samples = $7[0];
                      return new Ok(
                        new QuadraticCurve(
                          $int.to_float(x0),
                          $int.to_float(x1),
                          $int.to_float(
                            (() => {
                              if (scale === 0) {
                                return 1;
                              } else {
                                return scale;
                              }
                            })(),
                          ),
                          $int.to_float(int_max(samples, 2)),
                        ),
                      );
                    } else if ($8 === "CubicCurve") {
                      let x0 = $4[0];
                      let x1 = $5[0];
                      let scale = $6[0];
                      let samples = $7[0];
                      return new Ok(
                        new CubicCurve(
                          $int.to_float(x0),
                          $int.to_float(x1),
                          $int.to_float(
                            (() => {
                              if (scale === 0) {
                                return 1;
                              } else {
                                return scale;
                              }
                            })(),
                          ),
                          $int.to_float(int_max(samples, 2)),
                        ),
                      );
                    } else if ($8 === "QuarticCurve") {
                      let x0 = $4[0];
                      let x1 = $5[0];
                      let scale = $6[0];
                      let samples = $7[0];
                      return new Ok(
                        new QuarticCurve(
                          $int.to_float(x0),
                          $int.to_float(x1),
                          $int.to_float(
                            (() => {
                              if (scale === 0) {
                                return 1;
                              } else {
                                return scale;
                              }
                            })(),
                          ),
                          $int.to_float(int_max(samples, 2)),
                        ),
                      );
                    } else if ($8 === "SinCurve") {
                      let x0 = $4[0];
                      let x1 = $5[0];
                      let amplitude = $6[0];
                      let samples = $7[0];
                      return new Ok(
                        new SinCurve(
                          $int.to_float(x0),
                          $int.to_float(x1),
                          $int.to_float(amplitude),
                          $int.to_float(int_max(samples, 2)),
                        ),
                      );
                    } else if ($8 === "CosCurve") {
                      let x0 = $4[0];
                      let x1 = $5[0];
                      let amplitude = $6[0];
                      let samples = $7[0];
                      return new Ok(
                        new CosCurve(
                          $int.to_float(x0),
                          $int.to_float(x1),
                          $int.to_float(amplitude),
                          $int.to_float(int_max(samples, 2)),
                        ),
                      );
                    } else {
                      return new Error(
                        new BadDrawing(
                          "a Path's shape must be a recognized shape",
                        ),
                      );
                    }
                  } else {
                    return new Error(
                      new BadDrawing(
                        "a Path's shape must be a recognized shape",
                      ),
                    );
                  }
                } else {
                  return new Error(
                    new BadDrawing("a Path's shape must be a recognized shape"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("a Path's shape must be a recognized shape"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("a Path's shape must be a recognized shape"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("a Path's shape must be a recognized shape"),
            );
          }
        }
      }
    }
  } else {
    return new Error(
      new BadDrawing("a Path's shape must be a recognized shape"),
    );
  }
}

function mix(a, b) {
  let n = ((a % 10_007) * 31 + (b % 997) * 17) + 13;
  let $ = n < 0;
  if ($) {
    return $int.negate(n) % 65_521;
  } else {
    return n % 65_521;
  }
}

/**
 * Stable pseudo-random RGB for random-color constructors from seed and path
 * index. Uses small modular arithmetic so values stay exact on JavaScript
 * numbers (huge multiplies overflow to floats and were collapsing to black).
 * 
 * @ignore
 */
function random_rgb(seed, index) {
  let s0 = mix(seed, index);
  let s1 = mix(s0, 1);
  let s2 = mix(s1, 2);
  return [
    $int.to_float(40 + (s0 % 216)),
    $int.to_float(40 + (s1 % 216)),
    $int.to_float(40 + (s2 % 216)),
  ];
}

function clamp_byte(n) {
  let $ = n < 0;
  if ($) {
    return 0;
  } else {
    let $1 = n > 255;
    if ($1) {
      return 255;
    } else {
      return n;
    }
  }
}

function to_rgb(v) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(
        new BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"),
      );
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return new Error(
            new BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"),
          );
        } else if ($2.tail instanceof $Empty) {
          let $3 = $.head;
          if ($3 instanceof VInt) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt && v.tag === "Color") {
                let r = $3[0];
                let g = $4[0];
                let b = $5[0];
                return new Ok(
                  [
                    $int.to_float(clamp_byte(r)),
                    $int.to_float(clamp_byte(g)),
                    $int.to_float(clamp_byte(b)),
                  ],
                );
              } else {
                return new Error(
                  new BadDrawing(
                    "expected a Color(r, g, b) with ints in [0, 255]",
                  ),
                );
              }
            } else {
              return new Error(
                new BadDrawing(
                  "expected a Color(r, g, b) with ints in [0, 255]",
                ),
              );
            }
          } else {
            return new Error(
              new BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"),
            );
          }
        } else {
          return new Error(
            new BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"),
          );
        }
      }
    }
  } else {
    return new Error(
      new BadDrawing("expected a Color(r, g, b) with ints in [0, 255]"),
    );
  }
}

function normalize_text_font(font) {
  let $ = $string.lowercase(font);
  if ($ === "serif") {
    return new Ok("serif");
  } else if ($ === "sans") {
    return new Ok("sans");
  } else if ($ === "mono") {
    return new Ok("mono");
  } else if ($ === "cursive") {
    return new Ok("cursive");
  } else {
    return new Error(
      new BadDrawing(
        "Text font must be \"serif\", \"sans\", \"mono\", or \"cursive\"",
      ),
    );
  }
}

function normalize_text_kind(kind) {
  let $ = $string.lowercase(kind);
  if ($ === "title") {
    return new Ok("title");
  } else if ($ === "caption") {
    return new Ok("caption");
  } else if ($ === "body") {
    return new Ok("body");
  } else {
    return new Error(
      new BadDrawing("Text kind must be \"title\", \"caption\", or \"body\""),
    );
  }
}

function reject_background_rotate(loop$s) {
  while (true) {
    let s = loop$s;
    if (s instanceof Outline) {
      let inner = s.shape;
      loop$s = inner;
    } else if (s instanceof Fill) {
      let inner = s.shape;
      loop$s = inner;
    } else if (s instanceof Background) {
      return new Error(
        new BadDrawing("Background cannot be rotated, translated, or scaled"),
      );
    } else if (s instanceof Rotate) {
      let inner = s.shape;
      loop$s = inner;
    } else if (s instanceof RotateAt) {
      let inner = s.shape;
      loop$s = inner;
    } else if (s instanceof Translate) {
      let inner = s.shape;
      loop$s = inner;
    } else if (s instanceof Scale) {
      let inner = s.shape;
      loop$s = inner;
    } else {
      return new Ok(undefined);
    }
  }
}

function require_fillable(s) {
  if (s instanceof Circle) {
    return new Ok(undefined);
  } else if (s instanceof Ellipse) {
    return new Ok(undefined);
  } else if (s instanceof Triangle) {
    return new Ok(undefined);
  } else if (s instanceof Rectangle) {
    return new Ok(undefined);
  } else if (s instanceof RegularPolygon) {
    return new Ok(undefined);
  } else {
    return new Error(
      new BadDrawing(
        "Fill needs a closed shape (Circle, Ellipse, Triangle, Rectangle, or RegularPolygon)",
      ),
    );
  }
}

function to_shape(v, color_seed, index) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      if (v.tag === "Hold") {
        return new Ok(Shape$Hold$const);
      } else {
        return to_geometry(v);
      }
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        let $2 = v.tag;
        if ($2 === "RandomOutline") {
          let inner = $.head;
          return $result.try$(
            to_geometry(inner),
            (s) => {
              let $3 = random_rgb(color_seed, index);
              let r = $3[0];
              let g = $3[1];
              let blue = $3[2];
              return new Ok(new Outline(s, r, g, blue));
            },
          );
        } else if ($2 === "RandomFill") {
          let inner = $.head;
          return $result.try$(
            to_geometry(inner),
            (s) => {
              return $result.try$(
                require_fillable(s),
                (_) => {
                  let $3 = random_rgb(color_seed, index);
                  let r = $3[0];
                  let g = $3[1];
                  let blue = $3[2];
                  return new Ok(new Fill(s, r, g, blue));
                },
              );
            },
          );
        } else if ($2 === "Background") {
          let color = $.head;
          return $result.try$(
            to_rgb(color),
            (_use0) => {
              let r = _use0[0];
              let g = _use0[1];
              let blue = _use0[2];
              return new Ok(new Background(r, g, blue));
            },
          );
        } else {
          return to_geometry(v);
        }
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          let $3 = v.tag;
          if ($3 === "Outline") {
            let inner = $.head;
            let color = $1.head;
            return $result.try$(
              to_geometry(inner),
              (s) => {
                return $result.try$(
                  to_rgb(color),
                  (_use0) => {
                    let r = _use0[0];
                    let g = _use0[1];
                    let blue = _use0[2];
                    return new Ok(new Outline(s, r, g, blue));
                  },
                );
              },
            );
          } else if ($3 === "Fill") {
            let inner = $.head;
            let color = $1.head;
            return $result.try$(
              to_geometry(inner),
              (s) => {
                return $result.try$(
                  require_fillable(s),
                  (_) => {
                    return $result.try$(
                      to_rgb(color),
                      (_use0) => {
                        let r = _use0[0];
                        let g = _use0[1];
                        let blue = _use0[2];
                        return new Ok(new Fill(s, r, g, blue));
                      },
                    );
                  },
                );
              },
            );
          } else if ($3 === "Rotate") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let inner = $.head;
              let degrees = $4[0];
              return $result.try$(
                to_shape(inner, color_seed, index),
                (s) => {
                  return $result.try$(
                    reject_background_rotate(s),
                    (_) => {
                      return new Ok(new Rotate(s, $int.to_float(degrees)));
                    },
                  );
                },
              );
            } else {
              return to_geometry(v);
            }
          } else if ($3 === "Scale") {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let inner = $.head;
              let factor = $4[0];
              return $result.try$(
                to_shape(inner, color_seed, index),
                (s) => {
                  return $result.try$(
                    reject_background_rotate(s),
                    (_) => {
                      return new Ok(new Scale(s, $int.to_float(factor) / 100.0));
                    },
                  );
                },
              );
            } else {
              return to_geometry(v);
            }
          } else if ($3 === "RandomColorLine") {
            let start = $.head;
            let end = $1.head;
            return $result.try$(
              to_point(start),
              (a) => {
                return $result.try$(
                  to_point(end),
                  (c) => {
                    let $4 = random_rgb(color_seed, index);
                    let r = $4[0];
                    let g = $4[1];
                    let blue = $4[2];
                    return new Ok(new ColorLine(a, c, r, g, blue));
                  },
                );
              },
            );
          } else {
            return to_geometry(v);
          }
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = v.tag;
              if ($5 === "RotateAt") {
                let inner = $.head;
                let around = $2.head;
                let degrees = $4[0];
                return $result.try$(
                  to_shape(inner, color_seed, index),
                  (s) => {
                    return $result.try$(
                      reject_background_rotate(s),
                      (_) => {
                        return $result.try$(
                          to_point(around),
                          (pivot) => {
                            return new Ok(
                              new RotateAt(s, $int.to_float(degrees), pivot),
                            );
                          },
                        );
                      },
                    );
                  },
                );
              } else if ($5 === "Translate") {
                let $6 = $2.head;
                if ($6 instanceof VInt) {
                  let inner = $.head;
                  let dx = $4[0];
                  let dy = $6[0];
                  return $result.try$(
                    to_shape(inner, color_seed, index),
                    (s) => {
                      return $result.try$(
                        reject_background_rotate(s),
                        (_) => {
                          return new Ok(
                            new Translate(
                              s,
                              $int.to_float(dx),
                              $int.to_float(dy),
                            ),
                          );
                        },
                      );
                    },
                  );
                } else {
                  return to_geometry(v);
                }
              } else if ($5 === "ColorLine") {
                let start = $.head;
                let end = $4;
                let color = $2.head;
                return $result.try$(
                  to_point(start),
                  (a) => {
                    return $result.try$(
                      to_point(end),
                      (c) => {
                        return $result.try$(
                          to_rgb(color),
                          (_use0) => {
                            let r = _use0[0];
                            let g = _use0[1];
                            let blue = _use0[2];
                            return new Ok(new ColorLine(a, c, r, g, blue));
                          },
                        );
                      },
                    );
                  },
                );
              } else {
                return to_geometry(v);
              }
            } else if (v.tag === "ColorLine") {
              let start = $.head;
              let end = $4;
              let color = $2.head;
              return $result.try$(
                to_point(start),
                (a) => {
                  return $result.try$(
                    to_point(end),
                    (c) => {
                      return $result.try$(
                        to_rgb(color),
                        (_use0) => {
                          let r = _use0[0];
                          let g = _use0[1];
                          let blue = _use0[2];
                          return new Ok(new ColorLine(a, c, r, g, blue));
                        },
                      );
                    },
                  );
                },
              );
            } else {
              return to_geometry(v);
            }
          } else {
            let $4 = $3.tail;
            if ($4 instanceof $Empty) {
              return to_geometry(v);
            } else {
              let $5 = $4.tail;
              if ($5 instanceof $Empty) {
                let $6 = $.head;
                if ($6 instanceof VString) {
                  let $7 = $1.head;
                  if ($7 instanceof VString) {
                    let $8 = $2.head;
                    if ($8 instanceof VString && v.tag === "Text") {
                      let center = $3.head;
                      let color = $4.head;
                      let content = $6[0];
                      let kind = $7[0];
                      let font = $8[0];
                      return $result.try$(
                        to_point(center),
                        (c) => {
                          return $result.try$(
                            to_rgb(color),
                            (_use0) => {
                              let r = _use0[0];
                              let g = _use0[1];
                              let blue = _use0[2];
                              return $result.try$(
                                normalize_text_kind(kind),
                                (k) => {
                                  return $result.try$(
                                    normalize_text_font(font),
                                    (f) => {
                                      return new Ok(
                                        new Text(
                                          content,
                                          k,
                                          f,
                                          c,
                                          r,
                                          g,
                                          blue,
                                          false,
                                          0.0,
                                          0.0,
                                          0.0,
                                        ),
                                      );
                                    },
                                  );
                                },
                              );
                            },
                          );
                        },
                      );
                    } else {
                      return to_geometry(v);
                    }
                  } else {
                    return to_geometry(v);
                  }
                } else {
                  return to_geometry(v);
                }
              } else if ($5.tail instanceof $Empty) {
                let $6 = $.head;
                if ($6 instanceof VString) {
                  let $7 = $1.head;
                  if ($7 instanceof VString) {
                    let $8 = $2.head;
                    if ($8 instanceof VString && v.tag === "BoxedText") {
                      let center = $3.head;
                      let color = $4.head;
                      let box_color = $5.head;
                      let content = $6[0];
                      let kind = $7[0];
                      let font = $8[0];
                      return $result.try$(
                        to_point(center),
                        (c) => {
                          return $result.try$(
                            to_rgb(color),
                            (_use0) => {
                              let r = _use0[0];
                              let g = _use0[1];
                              let blue = _use0[2];
                              return $result.try$(
                                to_rgb(box_color),
                                (_use0) => {
                                  let br = _use0[0];
                                  let bg = _use0[1];
                                  let bb = _use0[2];
                                  return $result.try$(
                                    normalize_text_kind(kind),
                                    (k) => {
                                      return $result.try$(
                                        normalize_text_font(font),
                                        (f) => {
                                          return new Ok(
                                            new Text(
                                              content,
                                              k,
                                              f,
                                              c,
                                              r,
                                              g,
                                              blue,
                                              true,
                                              br,
                                              bg,
                                              bb,
                                            ),
                                          );
                                        },
                                      );
                                    },
                                  );
                                },
                              );
                            },
                          );
                        },
                      );
                    } else {
                      return to_geometry(v);
                    }
                  } else {
                    return to_geometry(v);
                  }
                } else {
                  return to_geometry(v);
                }
              } else {
                return to_geometry(v);
              }
            }
          }
        }
      }
    }
  } else {
    return to_geometry(v);
  }
}

function to_path(v, color_seed, index) {
  if (v instanceof VData) {
    let $ = v.fields;
    if ($ instanceof $Empty) {
      return new Error(new BadDrawing("some element is not a well-formed path"));
    } else {
      let $1 = $.tail;
      if ($1 instanceof $Empty) {
        return new Error(
          new BadDrawing("some element is not a well-formed path"),
        );
      } else {
        let $2 = $1.tail;
        if ($2 instanceof $Empty) {
          return new Error(
            new BadDrawing("some element is not a well-formed path"),
          );
        } else {
          let $3 = $2.tail;
          if ($3 instanceof $Empty) {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          } else if ($3.tail instanceof $Empty) {
            let $4 = $1.head;
            if ($4 instanceof VInt) {
              let $5 = $2.head;
              if ($5 instanceof VInt) {
                let $6 = $3.head;
                if ($6 instanceof VInt && v.tag === "Path") {
                  let shape = $.head;
                  let start = $4[0];
                  let end = $5[0];
                  let thickness = $6[0];
                  return $result.try$(
                    to_shape(shape, color_seed, index),
                    (s) => {
                      return new Ok(
                        new Path(
                          s,
                          $int.to_float(start),
                          $int.to_float(end),
                          $int.to_float(thickness),
                        ),
                      );
                    },
                  );
                } else {
                  return new Error(
                    new BadDrawing("some element is not a well-formed path"),
                  );
                }
              } else {
                return new Error(
                  new BadDrawing("some element is not a well-formed path"),
                );
              }
            } else {
              return new Error(
                new BadDrawing("some element is not a well-formed path"),
              );
            }
          } else {
            return new Error(
              new BadDrawing("some element is not a well-formed path"),
            );
          }
        }
      }
    }
  } else {
    return new Error(new BadDrawing("some element is not a well-formed path"));
  }
}

/**
 * Call the program's draw function on shape_slider, returning its list of
 * paths or the evaluation error, so the app can show failures.
 *
 * `color_seed` picks RandomColorLine / RandomFill / RandomOutline colors.
 * Keep the seed fixed so colors stay the same across shape-slider moves,
 * code edits, Restart, and Pause; Reset picks a new seed.
 *
 * `rotate_slider` is bound in the global frame as `rotate_slider` so wrapped
 * `Rotate(..., rotate_slider)` shapes turn with the UI control (default 0).
 *
 * `gap_slider` is bound the same way for line spacing in drawings that use it.
 *
 * `clock` is animation time in tenths of a second (0 after Restart). The speed
 * slider advances it; Pause freezes it. Use it to auto-rotate with speed.
 *
 * `auto_spin` is True while the Spin toggle is on — drawings can case on it
 * to add `clock` into a Rotate angle only when spinning.
 */
export function try_draw(
  shape_slider,
  global,
  color_seed,
  rotate_slider,
  gap_slider,
  clock,
  auto_spin
) {
  $mutable_dict.insert(global, "rotate_slider", new VInt(rotate_slider));
  $mutable_dict.insert(global, "gap_slider", new VInt(gap_slider));
  $mutable_dict.insert(global, "clock", new VInt(clock));
  $mutable_dict.insert(global, "auto_spin", new VBool(auto_spin));
  let $ = $evaluator.run(
    "draw",
    listPrepend(new VInt(shape_slider), $List$Empty$const),
    global,
  );
  if ($ instanceof Ok) {
    let $1 = $[0];
    if ($1 instanceof VList) {
      let items = $1[0];
      let $2 = $list.length(items) > $limits.path_limit;
      if ($2) {
        return new Error(EvalError$PathLimit$const);
      } else {
        let _pipe = $list.index_map(
          items,
          (item, index) => { return [item, index]; },
        );
        return $list.try_map(
          _pipe,
          (pair) => { return to_path(pair[0], color_seed, pair[1]); },
        );
      }
    } else {
      return new Error(new BadDrawing("return value of draw is not a list"));
    }
  } else {
    return $;
  }
}
