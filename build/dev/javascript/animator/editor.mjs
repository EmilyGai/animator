//# sourceMappingURL=editor.mjs.map
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import {
  mountEditor as do_mount,
  setEditorError as do_set_error,
  clearEditorError as do_clear_error,
} from "./editor_ffi.mjs";
import {
  toList,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

class RefEntry extends $CustomType {
  constructor(signature, description) {
    super();
    this.signature = signature;
    this.description = description;
  }
}

/**
 * Mount a CodeMirror editor showing text, routing every edit through on_change.
 * Mounting tears down any previous editor itself, so re-mounting just calls this
 * again — there is no separate unmount.
 * Mounting an editor doesn't change the animation. To animate the text in a
 * new editor, the caller has to update the animation too.
 */
export function mount(text, on_change) {
  return $effect.from(
    (dispatch) => {
      return do_mount(text, (t) => { return dispatch(on_change(t)); });
    },
  );
}

/**
 * Underline the given 1-based source line in red and associate `message` with it.
 */
export function set_error(line, message) {
  return $effect.from((_) => { return do_set_error(line, message); });
}

/**
 * Clear any error underline in the editor.
 */
export function clear_error() {
  return $effect.from((_) => { return do_clear_error(); });
}

function list_functions() {
  return listPrepend(
    new RefEntry(
      "list.map(list, fn(a) -> b) -> List(b)",
      "each element through `fn`",
    ),
    listPrepend(
      new RefEntry(
        "list.filter(list, fn(a) -> Bool) -> List(a)",
        "only the elements `fn` says True to",
      ),
      listPrepend(
        new RefEntry(
          "list.append(list, list) -> List(a)",
          "one list after the other",
        ),
        listPrepend(
          new RefEntry("list.length(list) -> Int", "the number of elements"),
          listPrepend(
            new RefEntry(
              "list.flatten(List(List(a))) -> List(a)",
              "the inner lists, end to end",
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
}

function ref_group(title, entries) {
  return $html.div(
    listPrepend($attr.class$("reference-group"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("reference-group-title"), $List$Empty$const),
        listPrepend($html.text(title), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("reference-rows"), $List$Empty$const),
          $list.map(
            entries,
            (e) => {
              return $html.div(
                listPrepend($attr.class$("reference-row"), $List$Empty$const),
                listPrepend(
                  $html.code(
                    listPrepend(
                      $attr.class$("reference-sig"),
                      $List$Empty$const,
                    ),
                    listPrepend($html.text(e.signature), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("reference-desc"),
                        $List$Empty$const,
                      ),
                      listPrepend($html.text(e.description), $List$Empty$const),
                    ),
                    $List$Empty$const,
                  ),
                ),
              );
            },
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function functions() {
  return toList([
    new RefEntry(
      "random(min: Int, max: Int) -> Int",
      "a random int in [min, max)",
    ),
    new RefEntry("abs(n: Int) -> Int", "the absolute value of `n`"),
    new RefEntry(
      "rotate_slider: Int",
      "degrees from the rotate-all slider (default 0); pass into Rotate(..., rotate_slider) to turn wrapped shapes",
    ),
    new RefEntry(
      "gap_slider: Int",
      "spacing from the gap slider (default 24); use it in code to space lines — a fixed number will not follow the slider",
    ),
    new RefEntry(
      "Point(x: Int, y: Int)",
      "a point on the canvas: (0, 0) is the center, x and y run from -500 to 500, and y grows downward",
    ),
    new RefEntry(
      "Line(start: Point, end: Point)",
      "a straight-line shape (default color)",
    ),
    new RefEntry(
      "Color(r: Int, g: Int, b: Int)",
      "an RGB color; each channel is in [0, 255]",
    ),
    new RefEntry(
      "ColorLine(start: Point, end: Point, color: Color)",
      "a straight line stroked in that color",
    ),
    new RefEntry(
      "RandomColorLine(start: Point, end: Point)",
      "a straight line in a random color that stays put across redraws",
    ),
    new RefEntry(
      "Outline(shape, color: Color)",
      "draw `shape` as a coloured outline (not filled)",
    ),
    new RefEntry(
      "Fill(shape, color: Color)",
      "fill a closed shape (circle, ellipse, triangle, rectangle, polygon)",
    ),
    new RefEntry(
      "RandomOutline(shape)",
      "outline `shape` in a random color that stays put across redraws",
    ),
    new RefEntry(
      "RandomFill(shape)",
      "fill a closed shape in a random color that stays put across redraws",
    ),
    new RefEntry(
      "Background(color: Color)",
      "solid canvas colour underneath every path; last one wins",
    ),
    new RefEntry(
      "Text(content, kind, font, center: Point, color: Color)",
      "text at `center`; kind is \"title\"/\"caption\"/\"body\"; font is \"serif\"/\"sans\"/\"mono\"/\"cursive\"",
    ),
    new RefEntry(
      "BoxedText(content, kind, font, center, color, box_color: Color)",
      "like Text, with a filled box behind it (pick `box_color`; often match Background)",
    ),
    new RefEntry(
      "Rotate(shape, degrees: Int)",
      "turn a shape around its centre; use rotate_slider so the rotate-all control drives it (default 0°). Not for Background",
    ),
    new RefEntry(
      "RotateAt(shape, degrees: Int, around: Point)",
      "like Rotate, but around an explicit pivot",
    ),
    new RefEntry(
      "Translate(shape, dx: Int, dy: Int)",
      "move a shape by (dx, dy); wraps Circle/Line/Text/etc. Not for Background",
    ),
    new RefEntry(
      "Scale(shape, factor: Int)",
      "uniform size about the origin; factor is percent (100 = same size). Not for Background",
    ),
    new RefEntry(
      "Hold()",
      "extends the timeline without drawing; Path(Hold(), 0, t, 1) lets clock keep running to t",
    ),
    new RefEntry(
      "Circle(center: Point, radius: Int)",
      "a circle outline centred at `center`",
    ),
    new RefEntry(
      "Ellipse(center: Point, rx: Int, ry: Int)",
      "an ellipse; `rx` and `ry` are the horizontal and vertical semi-axes",
    ),
    new RefEntry(
      "Triangle(a: Point, b: Point, c: Point)",
      "a triangle through three corners",
    ),
    new RefEntry(
      "Rectangle(center: Point, width: Int, height: Int)",
      "an axis-aligned rectangle centred at `center`",
    ),
    new RefEntry(
      "RegularPolygon(center: Point, sides: Int, radius: Int)",
      "a regular polygon with at least 3 sides",
    ),
    new RefEntry(
      "QuadraticCurve(x0: Int, x1: Int, scale: Int, samples: Int)",
      "samples of y = x^2 / scale between x0 and x1",
    ),
    new RefEntry(
      "CubicCurve(x0: Int, x1: Int, scale: Int, samples: Int)",
      "samples of y = x^3 / scale between x0 and x1",
    ),
    new RefEntry(
      "QuarticCurve(x0: Int, x1: Int, scale: Int, samples: Int)",
      "samples of y = x^4 / scale between x0 and x1",
    ),
    new RefEntry(
      "SinCurve(x0: Int, x1: Int, amplitude: Int, samples: Int)",
      "one period of a sine wave from x0 to x1",
    ),
    new RefEntry(
      "CosCurve(x0: Int, x1: Int, amplitude: Int, samples: Int)",
      "one period of a cosine wave from x0 to x1",
    ),
    new RefEntry(
      "Path(shape, start: Int, end: Int, thickness: Int)",
      "draws a shape between times `start` and `end`, in 1/10 s (end <= start draws it instantly)",
    ),
  ]);
}

function inputs() {
  return listPrepend(
    new RefEntry("shape_slider: Int", "the shape slider value, in [0, 100]"),
    listPrepend(
      new RefEntry(
        "clock: Int",
        "animation time in tenths of a second; advances with the speed slider, freezes on Pause; keeps going past the reveal while Spin is on",
      ),
      listPrepend(
        new RefEntry(
          "auto_spin: Bool",
          "True while the Spin toggle is on; case on it to add clock into a Rotate angle; Spin also keeps clock running so rotation never freezes",
        ),
        $List$Empty$const,
      ),
    ),
  );
}

function view_reference_panel() {
  return $html.details(
    listPrepend($attr.class$("reference"), $List$Empty$const),
    listPrepend(
      $html.summary(
        listPrepend($attr.class$("reference-summary"), $List$Empty$const),
        listPrepend($html.text("Built-ins"), $List$Empty$const),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("reference-body"), $List$Empty$const),
          listPrepend(
            ref_group("Inputs", inputs()),
            listPrepend(
              ref_group("Functions", functions()),
              listPrepend(
                ref_group("Lists", list_functions()),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        $List$Empty$const,
      ),
    ),
  );
}

/**
 * The code panel that sits beside the drawing: the live editor and a reference
 * of the built-in inputs and functions. The latest code that runs is rendered
 * continuously, so there is no explicit apply step. `drawing_select` sits in
 * the header next to the "draw code" title (the library menu from the app).
 */
export function view_panel(on_collapse, drawing_select) {
  return $html.div(
    listPrepend($attr.class$("code-panel"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-header"), $List$Empty$const),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("code-title"), $List$Empty$const),
            listPrepend($html.text("draw code"), $List$Empty$const),
          ),
          listPrepend(
            drawing_select,
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$("icon-btn"),
                  listPrepend(
                    $attr.attribute("title", "Hide code"),
                    listPrepend($event.on_click(on_collapse), $List$Empty$const),
                  ),
                ),
                listPrepend($html.text("⟨"), $List$Empty$const),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("code-editor-wrap"), $List$Empty$const),
          listPrepend(
            $element.unsafe_raw_html(
              "",
              "div",
              listPrepend(
                $attr.id("code-editor"),
                listPrepend($attr.class$("code-editor"), $List$Empty$const),
              ),
              "",
            ),
            $List$Empty$const,
          ),
        ),
        listPrepend(view_reference_panel(), $List$Empty$const),
      ),
    ),
  );
}
