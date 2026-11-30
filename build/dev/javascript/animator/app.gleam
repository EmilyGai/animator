//// Animator -- an application for program-generated drawings.

import builtins
import data
import drawing
import editor
import errors
import gleam/float
import gleam/int
import gleam/list
import gleam/option.{type Option, None, Some}
import gleam/result
import lustre
import lustre/attribute as attr
import lustre/effect.{type Effect}
import lustre/element.{type Element}
import lustre/element/html
import lustre/event
import parser
import render
import shape.{type Path}

/// Your app's public address, once you've deployed it in Problem 13, such as
/// "https://your-username.github.io/animator/".
pub const public_url = ""

/// Set to True if you would like your app's URL included in the course gallery.
pub const include_app_in_gallery = False

/// A link to your video from Problem 14, which anyone with the link can watch.
pub const video_url = ""

/// Set to True if you would like your video included in the course gallery.
pub const include_video_in_gallery = False

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n"

const path_color = "#d4c5a0"

const default_shape_slider = 10

/// Rotate slider default: 0° so wrapped shapes are unchanged until the user turns it.
const default_rotate_slider = 0

/// Gap slider default: matches the square_spiral step scale.
const default_gap_slider = 24

/// Camera zoom default: 1.0 leaves drawings at their natural size.
const default_zoom = 1.0

const min_zoom = 0.25

const max_zoom = 4.0

const zoom_step = 0.1

const default_speed = 1.0

/// Gradescope treats every non-empty option value as a drawing, so "New drawing…"
/// must use the empty string.
const new_drawing_option = ""

// ── Model ──────────────────────────────────────────────────────────────────────

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    output: String,
    // Value passed to draw as shape_slider, in [0, 100].
    shape_slider: Int,
    // Degrees bound as rotate_slider for Rotate(..., rotate_slider) wrappers.
    rotate_slider: Int,
    // Spacing bound as gap_slider for drawings that use gap_slider in code.
    gap_slider: Int,
    // Camera zoom around the canvas centre (Reset restores; Restart does not).
    zoom: Float,
    // Animation speed multiplier; negative plays backward.
    speed: Float,
    // When True, the clock is held still via set_speed(0.0).
    paused: Bool,
    // Named drawings available in the drop-down (name, source).
    drawings: List(#(String, String)),
    // Name of the drawing currently open in the editor.
    selected: String,
    // RandomColorLine palette seed. Stable across shape slider, code edits,
    // Restart, and Pause; Reset picks a new seed for a fresh palette.
    color_seed: Int,
  )
}

pub type Msg {
  SetCode(String)
  SetShapeSlider(String)
  SetRotateSlider(String)
  SetGapSlider(String)
  ZoomIn
  ZoomOut
  SetSpeed(String)
  TogglePause
  // Restore shape/speed/rotate/gap/zoom to their initial defaults.
  ResetSliders
  // Replay the current drawing from the start without changing the code.
  RestartAnimation
  // User picked a drawing (or "New drawing…") in the drop-down.
  SelectDrawing(String)
  // User confirmed a name for a newly created drawing.
  ConfirmNewDrawing(String)
  // Prompt cancelled: re-render so the <select> snaps back to `selected`.
  CancelNewDrawing

  // Layout controls
  ToggleCode
}

// ── Init ───────────────────────────────────────────────────────────────────────

pub fn init(_flags: Nil) -> #(Model, Effect(Msg)) {
  let library = data.load_library()
  let source = case find_source(library.drawings, library.selected) {
    Ok(src) -> src
    Error(_) -> default_code
  }
  #(
    Model(
      source: source,
      code_open: True,
      output: "",
      shape_slider: default_shape_slider,
      rotate_slider: default_rotate_slider,
      gap_slider: default_gap_slider,
      zoom: default_zoom,
      speed: default_speed,
      paused: False,
      drawings: library.drawings,
      selected: library.selected,
      // One random seed per page load; never bumped afterward.
      color_seed: int.random(1_000_000_000),
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// Parse and evaluate a draw function at the given shape-slider value, returning
// the paths on success, or the error message and optional source line on failure.
fn run_source(
  shape_slider: Int,
  rotate_slider: Int,
  gap_slider: Int,
  source: String,
  color_seed: Int,
) -> Result(List(Path), #(String, Option(Int))) {
  case parser.parse_program(source, builtins.global_frame()) {
    Error(msg) -> Error(#(msg, errors.line_from_message(msg)))
    Ok(program) ->
      case
        drawing.try_draw(
          shape_slider,
          program,
          color_seed,
          rotate_slider,
          gap_slider,
        )
      {
        Ok(paths) -> Ok(paths)
        Error(err) ->
          Error(#(errors.error_message(err), errors.error_line(err)))
      }
  }
}

fn apply_drawing_result(
  model: Model,
  source: String,
  shape_slider: Int,
  on_ok: fn(List(Path)) -> Effect(Msg),
) -> #(Model, Effect(Msg)) {
  case
    run_source(
      shape_slider,
      model.rotate_slider,
      model.gap_slider,
      source,
      model.color_seed,
    )
  {
    Ok(paths) -> #(
      Model(..model, output: "", source: source, shape_slider: shape_slider),
      effect.batch([on_ok(paths), editor.clear_error()]),
    )
    // Broken drawings still open: show the code and error, and draw nothing.
    Error(#(msg, line)) -> #(
      Model(..model, output: msg, source: source, shape_slider: shape_slider),
      effect.batch([
        clear_drawing(),
        case line {
          Some(n) -> editor.set_error(n, msg)
          None -> editor.clear_error()
        },
      ]),
    )
  }
}

fn save_model_library(model: Model) -> Nil {
  data.save_library(data.Library(
    selected: model.selected,
    drawings: model.drawings,
  ))
}

fn upsert_source(
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> List(#(String, String)) {
  list.map(drawings, fn(drawing) {
    case drawing.0 == name {
      True -> #(name, source)
      False -> drawing
    }
  })
}

fn find_source(
  drawings: List(#(String, String)),
  name: String,
) -> Result(String, Nil) {
  case list.find(drawings, fn(drawing) { drawing.0 == name }) {
    Ok(#(_, source)) -> Ok(source)
    Error(_) -> Error(Nil)
  }
}

fn open_drawing(
  model: Model,
  drawings: List(#(String, String)),
  name: String,
  source: String,
) -> #(Model, Effect(Msg)) {
  let model =
    Model(..model, drawings: drawings, selected: name, source: source)
  save_model_library(model)
  #(
    model,
    effect.batch([
      editor.mount(source, SetCode),
      effect.from(fn(dispatch) { dispatch(SetCode(source)) }),
    ]),
  )
}

// ── Update ─────────────────────────────────────────────────────────────────────

pub fn update(model: Model, msg: Msg) -> #(Model, Effect(Msg)) {
  case msg {
    ToggleCode -> #(Model(..model, code_open: !model.code_open), effect.none())

    // After each keystroke, re-evaluate, keep the library entry in sync, and save.
    SetCode(text) -> {
      let drawings = upsert_source(model.drawings, model.selected, text)
      let model = Model(..model, drawings: drawings)
      save_model_library(model)
      apply_drawing_result(model, text, model.shape_slider, fn(paths) {
        effect.batch([push_drawing(paths), reset_clock()])
      })
    }

    // Shape slider: redraw at the same clock so a finished drawing stays complete.
    SetShapeSlider(raw) -> {
      let shape =
        int.parse(raw)
        |> result.unwrap(model.shape_slider)
      apply_drawing_result(model, model.source, shape, push_drawing)
    }

    // Rotate slider: only affects shapes wrapped in Rotate(..., rotate_slider).
    SetRotateSlider(raw) -> {
      let rotate =
        int.parse(raw)
        |> result.unwrap(model.rotate_slider)
      let model = Model(..model, rotate_slider: rotate)
      apply_drawing_result(model, model.source, model.shape_slider, push_drawing)
    }

    // Gap slider: only affects drawings that use gap_slider in their code.
    SetGapSlider(raw) -> {
      let gap =
        int.parse(raw)
        |> result.unwrap(model.gap_slider)
      let model = Model(..model, gap_slider: gap)
      apply_drawing_result(model, model.source, model.shape_slider, push_drawing)
    }

    // Zoom scales the whole drawing (not the background). Restart keeps zoom.
    ZoomIn -> {
      let zoom = clamp_zoom(model.zoom +. zoom_step)
      #(Model(..model, zoom: zoom), set_zoom(zoom))
    }

    ZoomOut -> {
      let zoom = clamp_zoom(model.zoom -. zoom_step)
      #(Model(..model, zoom: zoom), set_zoom(zoom))
    }

    SetSpeed(raw) -> {
      let speed = parse_speed(raw) |> result.unwrap(model.speed)
      let model = Model(..model, speed: speed)
      case model.paused {
        // Keep the clock frozen while paused; the new rate applies on resume.
        True -> #(model, effect.none())
        False -> #(model, set_speed(speed))
      }
    }

    // Pause freezes the clock (speed 0); click again to resume at the slider rate.
    TogglePause ->
      case model.paused {
        False -> #(Model(..model, paused: True), set_speed(0.0))
        True -> #(Model(..model, paused: False), set_speed(model.speed))
      }

    // Reset restores default sliders, picks a new RandomColorLine palette,
    // redraws, and replays from the start.
    ResetSliders -> {
      let model =
        Model(
          ..model,
          shape_slider: default_shape_slider,
          rotate_slider: default_rotate_slider,
          gap_slider: default_gap_slider,
          zoom: default_zoom,
          speed: default_speed,
          paused: False,
          color_seed: int.random(1_000_000_000),
        )
      let #(model, draw_effect) =
        apply_drawing_result(
          model,
          model.source,
          default_shape_slider,
          restart_drawing,
        )
      #(
        model,
        effect.batch([
          draw_effect,
          set_speed(default_speed),
          set_zoom(default_zoom),
        ]),
      )
    }

    // Restart replays immediately (no need to press Play). Forward speed
    // starts empty; negative speed starts from the finished full drawing.
    // Apply speed before seeking so a paused reverse rate (canvas speed 0)
    // still jumps to the end of the timeline.
    RestartAnimation -> #(
      Model(..model, paused: False),
      effect.from(fn(_dispatch) {
        render.set_speed(model.speed)
        render.restart_clock()
      }),
    )

    SelectDrawing(name) ->
      case name {
        // Empty value = "New drawing…" (not a real library entry).
        "" -> #(
          model,
          effect.from(fn(dispatch) {
            case data.prompt_drawing_name() {
              "" -> dispatch(CancelNewDrawing)
              new_name -> dispatch(ConfirmNewDrawing(new_name))
            }
          }),
        )
        n if n == model.selected -> #(model, effect.none())
        n -> {
          // Persist the outgoing edit before switching so round-trips keep it.
          let drawings =
            upsert_source(model.drawings, model.selected, model.source)
          case find_source(drawings, n) {
            Ok(source) -> open_drawing(model, drawings, n, source)
            Error(_) -> {
              let model = Model(..model, drawings: drawings)
              save_model_library(model)
              #(model, effect.none())
            }
          }
        }
      }

    CancelNewDrawing -> #(model, effect.none())

    ConfirmNewDrawing(name) ->
      case name {
        "" -> #(model, effect.none())
        n ->
          case find_source(model.drawings, n) {
            // Name already taken: open that drawing instead of duplicating.
            Ok(source) -> {
              let drawings =
                upsert_source(model.drawings, model.selected, model.source)
              open_drawing(model, drawings, n, source)
            }
            Error(_) -> {
              let drawings =
                upsert_source(model.drawings, model.selected, model.source)
                |> list.append([#(n, default_code)])
              open_drawing(model, drawings, n, default_code)
            }
          }
      }
  }
}

/// Push paths to the canvas without touching the clock or speed.
fn push_drawing(paths: List(Path)) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    let rendered =
      list.map(paths, fn(path) { render.render_path(path, path_color) })
    render.set_drawing(rendered)
  })
}

/// Replace the drawing and jump the clock to 0 so the reveal plays again.
fn restart_drawing(paths: List(Path)) -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    let rendered =
      list.map(paths, fn(path) { render.render_path(path, path_color) })
    render.set_drawing(rendered)
    render.reset_clock()
  })
}

fn clear_drawing() -> Effect(Msg) {
  effect.from(fn(_dispatch) {
    render.set_drawing([])
    render.reset_clock()
  })
}

fn reset_clock() -> Effect(Msg) {
  effect.from(fn(_dispatch) { render.reset_clock() })
}

fn set_speed(rate: Float) -> Effect(Msg) {
  effect.from(fn(_dispatch) { render.set_speed(rate) })
}

fn set_zoom(zoom: Float) -> Effect(Msg) {
  effect.from(fn(_dispatch) { render.set_zoom(zoom) })
}

fn clamp_zoom(z: Float) -> Float {
  case z <. min_zoom {
    True -> min_zoom
    False ->
      case z >. max_zoom {
        True -> max_zoom
        False -> z
      }
  }
}

/// Parse a range-input value as a Float. HTML often yields integers like "2"
/// or "-2" at the ends; Gleam's float.parse only accepts a decimal point, so
/// fall back to int.parse for those.
fn parse_speed(raw: String) -> Result(Float, Nil) {
  case float.parse(raw) {
    Ok(n) -> Ok(n)
    Error(_) ->
      case int.parse(raw) {
        Ok(n) -> Ok(int.to_float(n))
        Error(_) -> Error(Nil)
      }
  }
}


// ── View ──────────────────────────────────────────────────────────────────
//
// Two side-by-side panes: the code editor on the left and its rendered output on
// the right. The code column can be hidden to expand the right pane.

pub fn view(model: Model) -> Element(Msg) {
  let app_class = case model.code_open {
    True -> "app"
    False -> "app code-hidden"
  }
  // The code column still exists even when hidden (CSS collapses it) so the
  // mounted CodeMirror editor keeps its state across show/hide.
  html.div([attr.class(app_class)], [
    html.div([attr.class("code-col")], [
      editor.view_panel(ToggleCode, view_drawing_select(model)),
    ]),
    view_anim(model),
  ])
}

fn view_anim(model: Model) -> Element(Msg) {
  html.div([attr.class("canvas-area")], [
    view_reveal_code(model),
    view_zoom_controls(model),
    view_controls(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    case model.output {
      "" -> element.none()
      _ -> html.pre([attr.class("output")], [html.text(model.output)])
    },
  ])
}

/// Comic-reader style + | − zoom at the top-right of the animation pane.
fn view_zoom_controls(model: Model) -> Element(Msg) {
  html.div(
    [
      attr.class("zoom-controls"),
      attr.attribute("title", "Zoom drawings (background stays put). Default 1.0×"),
    ],
    [
      html.button(
        [
          attr.class("zoom-btn"),
          attr.attribute("data-test-id", "zoom-out"),
          event.on_click(ZoomOut),
        ],
        [html.text("−")],
      ),
      html.span([attr.class("zoom-divider")], [html.text("|")]),
      html.button(
        [
          attr.class("zoom-btn"),
          attr.attribute("data-test-id", "zoom-in"),
          event.on_click(ZoomIn),
        ],
        [html.text("+")],
      ),
      html.span([attr.class("zoom-readout")], [
        html.text(float.to_string(float.to_precision(model.zoom, 1)) <> "×"),
      ]),
    ],
  )
}

/// Drawing library menu for the code-panel header (next to "draw code").
/// Mark the open drawing with option `selected`. Setting `value` on <select>
/// alone is applied before the options exist, so the browser keeps the first
/// option (usually "fan") after a reload even when localStorage is correct.
fn view_drawing_select(model: Model) -> Element(Msg) {
  let drawing_options =
    list.map(model.drawings, fn(drawing) {
      html.option(
        [
          attr.value(drawing.0),
          attr.selected(drawing.0 == model.selected),
        ],
        drawing.0,
      )
    })
    |> list.append([
      html.option(
        [attr.value(new_drawing_option), attr.selected(False)],
        "New drawing…",
      ),
    ])
  html.select(
    [
      attr.attribute("data-test-id", "drawing-select"),
      attr.class("drawing-select"),
      attr.value(model.selected),
      attr.attribute("title", "Choose a drawing"),
      event.on_change(SelectDrawing),
    ],
    drawing_options,
  )
}

fn view_controls(model: Model) -> Element(Msg) {
  let #(pause_label, pause_title) = case model.paused {
    True -> #("Play", "Resume animation")
    False -> #("Pause", "Pause animation")
  }
  html.div([attr.class("controls")], [
    html.div([attr.class("control-row")], [
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", pause_title),
          event.on_click(TogglePause),
        ],
        [html.text(pause_label)],
      ),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("title", "Restart animation from the start"),
          event.on_click(RestartAnimation),
        ],
        [html.text("Restart")],
      ),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute(
            "title",
            "Reset shape, rotate, gap, zoom, and speed to defaults and replay the animation",
          ),
          event.on_click(ResetSliders),
        ],
        [html.text("Reset")],
      ),
      html.label([attr.class("control")], [
        html.span([attr.class("control-label")], [html.text("speed")]),
        html.input([
          attr.type_("range"),
          attr.min("-2"),
          attr.max("2"),
          attr.step("0.1"),
          attr.value(float.to_string(model.speed)),
          attr.attribute("data-test-id", "speed-slider"),
          event.on_input(SetSpeed),
        ]),
        html.span([attr.class("control-value")], [
          html.text(float.to_string(float.to_precision(model.speed, 1))),
        ]),
      ]),
    ]),
    html.label([attr.class("control")], [
      html.span([attr.class("control-label")], [html.text("shape")]),
      html.input([
        attr.type_("range"),
        attr.min("0"),
        attr.max("100"),
        attr.step("1"),
        attr.value(int.to_string(model.shape_slider)),
        attr.attribute("data-test-id", "shape-slider"),
        event.on_input(SetShapeSlider),
      ]),
      html.span([attr.class("control-value")], [
        html.text(int.to_string(model.shape_slider)),
      ]),
    ]),
    html.label(
      [
        attr.class("control"),
        attr.attribute(
          "title",
          "Rotates every shape wrapped in Rotate(..., rotate_slider). Default 0°. Change degrees in code for a different angle on one shape.",
        ),
      ],
      [
        html.span([attr.class("control-label")], [html.text("rotate all")]),
        html.input([
          attr.type_("range"),
          attr.min("0"),
          attr.max("360"),
          attr.step("1"),
          attr.value(int.to_string(model.rotate_slider)),
          attr.attribute("data-test-id", "rotate-slider"),
          event.on_input(SetRotateSlider),
        ]),
        html.span([attr.class("control-value")], [
          html.text(int.to_string(model.rotate_slider) <> "°"),
        ]),
      ],
    ),
    html.label(
      [
        attr.class("control"),
        attr.attribute(
          "title",
          "Spacing for drawings that use gap_slider. Hardcoded gaps in code do not follow this slider.",
        ),
      ],
      [
        html.span([attr.class("control-label")], [html.text("gap")]),
        html.input([
          attr.type_("range"),
          attr.min("1"),
          attr.max("80"),
          attr.step("1"),
          attr.value(int.to_string(model.gap_slider)),
          attr.attribute("data-test-id", "gap-slider"),
          event.on_input(SetGapSlider),
        ]),
        html.span([attr.class("control-value")], [
          html.text(int.to_string(model.gap_slider)),
        ]),
      ],
    ),
  ])
}

// The button that brings the code column back, overlaid on the top-left of the
// right pane. Nothing is rendered while the column is already showing (its own
// header holds the button that hides it).
fn view_reveal_code(model: Model) -> Element(Msg) {
  case model.code_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-code"),
          attr.attribute("title", "Show code"),
          event.on_click(ToggleCode),
        ],
        [html.text("⟩")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
