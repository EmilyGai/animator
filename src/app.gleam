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
import shape.{
  type Path, Background, Hold, Path, Point, RotateAt, Scale, Translate,
}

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

/// Placeholder value for the live-layer picker (not a real drawing name).
const add_layer_option = ""

/// Default import offset range for the layer x/y sliders (world units).
const layer_offset_min = -400

const layer_offset_max = 400

/// Import size slider: percent of original (100 = unchanged).
const layer_size_min = 0

const layer_size_max = 400

const layer_size_default = 100

/// Import rotation slider degrees.
const layer_rotation_min = 0

const layer_rotation_max = 360

// ── Model ──────────────────────────────────────────────────────────────────────

/// A live-imported library drawing and its pose on the canvas.
/// Size/rotation/offset apply only to this import — never the open drawing.
/// `id` uniquely identifies this import instance (so the same `name` can
/// appear more than once); `name` is the library drawing to evaluate.
pub type Layer {
  Layer(id: String, name: String, x: Int, y: Int, size: Int, rotation: Int)
}

pub type Model {
  Model(
    // The code in the editor.
    source: String,
    // Whether the code editor is shown.
    code_open: Bool,
    // Whether the bottom animation controls panel is shown.
    controls_open: Bool,
    output: String,
    // Value passed to draw as shape_slider, in [0, 100].
    shape_slider: Int,
    // Degrees bound as rotate_slider for Rotate(..., rotate_slider) wrappers.
    rotate_slider: Int,
    // Spacing bound as gap_slider for drawings that use gap_slider in code.
    gap_slider: Int,
    // Camera zoom around the canvas centre (Reset restores; Restart does not).
    zoom: Float,
    // Animation time in tenths of a second, bound as clock in draw code.
    anim_clock: Int,
    // When True, drawings can use clock for auto-rotation (Spin toggle).
    auto_spin: Bool,
    // Animation speed multiplier; negative plays backward.
    speed: Float,
    // When True, the clock is held still via set_speed(0.0).
    paused: Bool,
    // Named drawings available in the drop-down (name, source).
    drawings: List(#(String, String)),
    // Name of the drawing currently open in the editor.
    selected: String,
    // Other library drawings live-composited under the current one (bottom→top
    // before the open drawing). Re-evaluated every redraw with the same
    // sliders / clock / Spin. Backgrounds from layers are dropped.
    layers: List(Layer),
    // Which import the layer pose sliders edit (None if no imports).
    layer_focus: Option(String),
    // When True, show Add drawing / chips / pose sliders. Submit hides them;
    // imports stay on the canvas at their last pose.
    layer_panel: Bool,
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
  // Toggle auto-spin: when on, drawings that case on auto_spin add clock to angle.
  ToggleAutoSpin
  // Floored animation clock from canvas; redraws so clock can drive rotation.
  ClockTick(Int)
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
  // Download the current canvas frame as a PNG.
  ExportPng
  // Download an animated GIF: reveal from the start (and spin, if Spin is on).
  ExportGif
  // One frame of a spin GIF export: (restore_clock, frame_index).
  ExportGifStep(Int, Int)
  // Live-import another library drawing onto the current canvas.
  AddLayer(String)
  // Remove a live-imported drawing from the canvas stack.
  RemoveLayer(String)
  // Select which import the layer pose sliders edit.
  FocusLayer(String)
  // Move / scale / rotate the focused import (main drawing unchanged).
  SetLayerX(String)
  SetLayerY(String)
  SetLayerSize(String)
  SetLayerRotation(String)
  // Hide import adjustment UI; keep imports drawn at their current pose.
  SubmitLayers
  // Show the import adjustment UI again (after Submit).
  EditLayers

  // Layout controls
  ToggleCode
  // Hide / show the bottom Pause/Spin/slider panel (like the code column).
  ToggleControls
}

/// Frames for GIF export: covers reveal from clock 0 through the timeline end.
const gif_frames = 80

/// Per-frame GIF delay in hundredths of a second at speed 1.0×.
const gif_delay_cs_at_1x = 4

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
      controls_open: True,
      output: "",
      shape_slider: default_shape_slider,
      rotate_slider: default_rotate_slider,
      gap_slider: default_gap_slider,
      zoom: default_zoom,
      anim_clock: 0,
      auto_spin: False,
      speed: default_speed,
      paused: False,
      drawings: library.drawings,
      selected: library.selected,
      layers: [],
      layer_focus: None,
      layer_panel: True,
      // One random seed per page load; never bumped afterward.
      color_seed: int.random(1_000_000_000),
    ),
    // Effects that happen automatically at the start go here.
    effect.batch([
      editor.mount(source, SetCode),
      listen_clock(),
      effect.from(fn(_dispatch) { render.set_keep_clock_running(False) }),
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
  anim_clock: Int,
  auto_spin: Bool,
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
          anim_clock,
          auto_spin,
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
    run_composed(
      model,
      source,
      shape_slider,
      model.anim_clock,
      model.auto_spin,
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

/// Evaluate live layers (bottom→top) then the open drawing. Layer backgrounds
/// are dropped so the current drawing owns the canvas color.
fn run_composed(
  model: Model,
  source: String,
  shape_slider: Int,
  anim_clock: Int,
  auto_spin: Bool,
) -> Result(List(Path), #(String, Option(Int))) {
  use layer_paths <- result.try(eval_layers(
    model,
    shape_slider,
    anim_clock,
    auto_spin,
  ))
  use current <- result.try(
    run_source(
      shape_slider,
      model.rotate_slider,
      model.gap_slider,
      anim_clock,
      auto_spin,
      source,
      model.color_seed,
    ),
  )
  Ok(list.append(layer_paths, current))
}

fn eval_layers(
  model: Model,
  shape_slider: Int,
  anim_clock: Int,
  auto_spin: Bool,
) -> Result(List(Path), #(String, Option(Int))) {
  list.try_fold(model.layers, [], fn(acc, layer) {
    case layer.name == model.selected {
      True -> Ok(acc)
      False ->
        case find_source(model.drawings, layer.name) {
          Error(_) ->
            Error(#("Unknown drawing to import: " <> layer.name, None))
          Ok(src) ->
            case
              run_source(
                shape_slider,
                model.rotate_slider,
                model.gap_slider,
                anim_clock,
                auto_spin,
                src,
                model.color_seed,
              )
            {
              Ok(paths) ->
                Ok(
                  list.append(
                    acc,
                    transform_layer_paths(without_background(paths), layer),
                  ),
                )
              Error(err) ->
                Error(#(
                  "Import \"" <> layer.name <> "\": " <> err.0,
                  err.1,
                ))
            }
        }
    }
  })
}

fn without_background(paths: List(Path)) -> List(Path) {
  list.filter(paths, fn(path) {
    case path.shape {
      Background(_, _, _) -> False
      _ -> True
    }
  })
}

/// Scale → rotate about origin → translate. Skips Hold. Never touches the
/// open drawing's paths.
fn transform_layer_paths(paths: List(Path), layer: Layer) -> List(Path) {
  list.map(paths, fn(path) {
    case path.shape {
      Hold -> path
      _ -> {
        let shaped = case layer.size == layer_size_default {
          True -> path.shape
          False ->
            Scale(path.shape, int.to_float(layer.size) /. 100.0)
        }
        let shaped = case layer.rotation == 0 {
          True -> shaped
          False ->
            RotateAt(
              shaped,
              int.to_float(layer.rotation),
              Point(0.0, 0.0),
            )
        }
        let shaped = case layer.x == 0 && layer.y == 0 {
          True -> shaped
          False ->
            Translate(
              shaped,
              int.to_float(layer.x),
              int.to_float(layer.y),
            )
        }
        Path(shaped, path.start, path.end, path.thickness)
      }
    }
  })
}

fn has_layer_id(layers: List(Layer), id: String) -> Bool {
  list.any(layers, fn(layer) { layer.id == id })
}

/// First copy keeps the drawing name; later copies get `name#2`, `name#3`, …
fn fresh_layer_id(layers: List(Layer), name: String) -> String {
  fresh_layer_id_from(layers, name, 1)
}

fn fresh_layer_id_from(layers: List(Layer), name: String, n: Int) -> String {
  let id = case n {
    1 -> name
    _ -> name <> "#" <> int.to_string(n)
  }
  case has_layer_id(layers, id) {
    True -> fresh_layer_id_from(layers, name, n + 1)
    False -> id
  }
}

fn focused_layer(model: Model) -> Result(Layer, Nil) {
  case model.layer_focus {
    None -> Error(Nil)
    Some(id) -> list.find(model.layers, fn(layer) { layer.id == id })
  }
}

fn replace_layer(layers: List(Layer), updated: Layer) -> List(Layer) {
  list.map(layers, fn(layer) {
    case layer.id == updated.id {
      True -> updated
      False -> layer
    }
  })
}

fn default_layer(id: String, name: String) -> Layer {
  Layer(
    id: id,
    name: name,
    x: 0,
    y: 0,
    size: layer_size_default,
    rotation: 0,
  )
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
  // Drop layers when switching drawings (and never layer a drawing onto itself).
  let model =
    Model(
      ..model,
      drawings: drawings,
      selected: name,
      source: source,
      layers: [],
      layer_focus: None,
      layer_panel: True,
    )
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

    ToggleControls -> #(
      Model(..model, controls_open: !model.controls_open),
      effect.none(),
    )

    // After each keystroke, re-evaluate, keep the library entry in sync, and save.
    SetCode(text) -> {
      let drawings = upsert_source(model.drawings, model.selected, text)
      let model = Model(..model, drawings: drawings, anim_clock: 0)
      save_model_library(model)
      apply_drawing_result(model, text, model.shape_slider, fn(paths) {
        effect.batch([push_drawing(paths), reset_clock()])
      })
    }

    ClockTick(t) ->
      case t == model.anim_clock {
        True -> #(model, effect.none())
        False -> {
          let model = Model(..model, anim_clock: t)
          apply_drawing_result(
            model,
            model.source,
            model.shape_slider,
            push_drawing,
          )
        }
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

    ToggleAutoSpin -> {
      let model = Model(..model, auto_spin: !model.auto_spin)
      let #(model, draw_effect) =
        apply_drawing_result(model, model.source, model.shape_slider, push_drawing)
      #(
        model,
        effect.batch([
          draw_effect,
          effect.from(fn(_dispatch) {
            render.set_keep_clock_running(model.auto_spin)
          }),
        ]),
      )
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
          anim_clock: 0,
          auto_spin: False,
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
          effect.from(fn(_dispatch) { render.set_keep_clock_running(False) }),
        ]),
      )
    }

    // Restart replays immediately (no need to press Play). Forward speed
    // starts empty; negative speed starts from the finished full drawing.
    // Apply speed before seeking so a paused reverse rate (canvas speed 0)
    // still jumps to the end of the timeline. Redraw at clock 0 for spins.
    RestartAnimation -> {
      let model = Model(..model, paused: False, anim_clock: 0)
      let #(model, draw_effect) =
        apply_drawing_result(
          model,
          model.source,
          model.shape_slider,
          push_drawing,
        )
      #(
        model,
        effect.batch([
          draw_effect,
          effect.from(fn(_dispatch) {
            render.set_speed(model.speed)
            render.restart_clock()
          }),
        ]),
      )
    }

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

    ExportPng -> #(
      model,
      effect.from(fn(_dispatch) { render.export_png(model.selected) }),
    )

    // GIF from clock 0→end using the user's shape / rotate / gap / Spin, with
    // frame delay scaled by the speed slider. Forever loop.
    ExportGif -> {
      let restore = model.anim_clock
      case
        run_composed(
          model,
          model.source,
          model.shape_slider,
          0,
          model.auto_spin,
        )
      {
        Ok(paths) -> #(
          Model(..model, anim_clock: 0),
          effect.from(fn(dispatch) {
            let rendered =
              list.map(paths, fn(path) {
                render.render_path(path, path_color)
              })
            render.set_drawing(rendered)
            render.gif_capture_start(
              model.selected,
              gif_delay_cs(model.speed),
            )
            dispatch(ExportGifStep(restore, 0))
          }),
        )
        Error(#(msg, line)) -> #(
          Model(..model, output: msg),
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

    ExportGifStep(restore_clock, i) ->
      case i >= gif_frames {
        True -> {
          // Restore the live clock and finish the Forever-looping GIF.
          let model = Model(..model, anim_clock: restore_clock)
          let #(model, draw_effect) =
            apply_drawing_result(
              model,
              model.source,
              model.shape_slider,
              push_drawing,
            )
          #(
            model,
            effect.batch([
              draw_effect,
              effect.from(fn(_dispatch) { render.gif_capture_finish() }),
            ]),
          )
        }
        False -> {
          // Sample evenly from clock 0 to the drawing end (reveal + spin window).
          let end = gif_timeline_end()
          let t = case gif_frames <= 1 {
            True -> 0
            False -> { i * end } / { gif_frames - 1 }
          }
          let model = Model(..model, anim_clock: t)
          case
            run_composed(
              model,
              model.source,
              model.shape_slider,
              t,
              model.auto_spin,
            )
          {
            Ok(paths) -> #(
              model,
              effect.from(fn(dispatch) {
                let rendered =
                  list.map(paths, fn(path) {
                    render.render_path(path, path_color)
                  })
                render.set_drawing(rendered)
                render.set_clock(int.to_float(t))
                render.gif_capture_frame()
                dispatch(ExportGifStep(restore_clock, i + 1))
              }),
            )
            Error(#(msg, line)) -> #(
              Model(..model, output: msg, anim_clock: restore_clock),
              effect.batch([
                clear_drawing(),
                effect.from(fn(_dispatch) { render.gif_capture_finish() }),
                case line {
                  Some(n) -> editor.set_error(n, msg)
                  None -> editor.clear_error()
                },
              ]),
            )
          }
        }
      }

    AddLayer(name) ->
      case name {
        "" -> #(model, effect.none())
        n if n == model.selected -> #(model, effect.none())
        n ->
          case find_source(model.drawings, n) {
            Error(_) -> #(model, effect.none())
            Ok(_) -> {
              let id = fresh_layer_id(model.layers, n)
              let model =
                Model(
                  ..model,
                  layers: list.append(model.layers, [default_layer(id, n)]),
                  layer_focus: Some(id),
                  layer_panel: True,
                )
              apply_drawing_result(
                model,
                model.source,
                model.shape_slider,
                push_drawing,
              )
            }
          }
      }

    RemoveLayer(id) -> {
      let layers = list.filter(model.layers, fn(layer) { layer.id != id })
      let layer_focus = case model.layer_focus {
        Some(focused) if focused == id ->
          case layers {
            [first, ..] -> Some(first.id)
            [] -> None
          }
        other -> other
      }
      let model = Model(..model, layers: layers, layer_focus: layer_focus)
      apply_drawing_result(
        model,
        model.source,
        model.shape_slider,
        push_drawing,
      )
    }

    FocusLayer(id) ->
      case has_layer_id(model.layers, id) {
        True -> #(
          Model(..model, layer_focus: Some(id), layer_panel: True),
          effect.none(),
        )
        False -> #(model, effect.none())
      }

    SetLayerX(raw) ->
      case focused_layer(model) {
        Error(_) -> #(model, effect.none())
        Ok(layer) -> {
          let x =
            int.parse(raw)
            |> result.unwrap(layer.x)
            |> clamp_layer_offset
          let model =
            Model(
              ..model,
              layers: replace_layer(model.layers, Layer(..layer, x: x)),
            )
          apply_drawing_result(
            model,
            model.source,
            model.shape_slider,
            push_drawing,
          )
        }
      }

    SetLayerY(raw) ->
      case focused_layer(model) {
        Error(_) -> #(model, effect.none())
        Ok(layer) -> {
          let y =
            int.parse(raw)
            |> result.unwrap(layer.y)
            |> clamp_layer_offset
          let model =
            Model(
              ..model,
              layers: replace_layer(model.layers, Layer(..layer, y: y)),
            )
          apply_drawing_result(
            model,
            model.source,
            model.shape_slider,
            push_drawing,
          )
        }
      }

    SetLayerSize(raw) ->
      case focused_layer(model) {
        Error(_) -> #(model, effect.none())
        Ok(layer) -> {
          let size =
            int.parse(raw)
            |> result.unwrap(layer.size)
            |> clamp_layer_size
          let model =
            Model(
              ..model,
              layers: replace_layer(model.layers, Layer(..layer, size: size)),
            )
          apply_drawing_result(
            model,
            model.source,
            model.shape_slider,
            push_drawing,
          )
        }
      }

    SetLayerRotation(raw) ->
      case focused_layer(model) {
        Error(_) -> #(model, effect.none())
        Ok(layer) -> {
          let rotation =
            int.parse(raw)
            |> result.unwrap(layer.rotation)
            |> clamp_layer_rotation
          let model =
            Model(
              ..model,
              layers: replace_layer(
                model.layers,
                Layer(..layer, rotation: rotation),
              ),
            )
          apply_drawing_result(
            model,
            model.source,
            model.shape_slider,
            push_drawing,
          )
        }
      }

    SubmitLayers ->
      case model.layers {
        [] -> #(model, effect.none())
        _ -> #(Model(..model, layer_panel: False, layer_focus: None), effect.none())
      }

    EditLayers -> #(Model(..model, layer_panel: True), effect.none())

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

fn listen_clock() -> Effect(Msg) {
  effect.from(fn(dispatch) { render.on_clock(fn(t) { dispatch(ClockTick(t)) }) })
}

/// Timeline length for GIF capture: drawing endClock, at least a short window.
fn gif_timeline_end() -> Int {
  let end = float.round(render.get_end_clock())
  case end < 20 {
    True -> 20
    False -> end
  }
}

/// GIF frame delay from the speed slider: 1.0× → `gif_delay_cs_at_1x`;
/// faster speed → shorter delay (quicker playback).
fn gif_delay_cs(speed: Float) -> Int {
  let s = float.absolute_value(speed)
  let s = case s <. 0.1 {
    True -> 0.1
    False -> s
  }
  let delay = float.round(int.to_float(gif_delay_cs_at_1x) /. s)
  case delay < 2 {
    True -> 2
    False ->
      case delay > 50 {
        True -> 50
        False -> delay
      }
  }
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

fn clamp_layer_offset(n: Int) -> Int {
  case n < layer_offset_min {
    True -> layer_offset_min
    False ->
      case n > layer_offset_max {
        True -> layer_offset_max
        False -> n
      }
  }
}

fn clamp_layer_size(n: Int) -> Int {
  case n < layer_size_min {
    True -> layer_size_min
    False ->
      case n > layer_size_max {
        True -> layer_size_max
        False -> n
      }
  }
}

fn clamp_layer_rotation(n: Int) -> Int {
  case n < layer_rotation_min {
    True -> layer_rotation_min
    False ->
      case n > layer_rotation_max {
        True -> layer_rotation_max
        False -> n
      }
  }
}

/// Parse a range-input value as a Float. HTML often yields integers like "5"
/// or "-5" at the ends; Gleam's float.parse only accepts a decimal point, so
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
    view_reveal_controls(model),
    html.canvas([attr.id("animation-canvas"), attr.class("canvas")]),
    case model.output {
      "" -> element.none()
      _ -> html.pre([attr.class("output")], [html.text(model.output)])
    },
  ])
}

/// Zoom + PNG/GIF export stacked at the top-right of the animation pane.
fn view_zoom_controls(model: Model) -> Element(Msg) {
  let gif_title = case model.auto_spin {
    True ->
      "Download a Forever-looping GIF using current speed, shape, rotate, gap, and Spin"
    False ->
      "Download a Forever-looping GIF using current speed, shape, rotate, and gap"
  }
  html.div([attr.class("top-right-controls")], [
    html.div(
      [
        attr.class("zoom-controls"),
        attr.attribute(
          "title",
          "Zoom drawings (background stays put). When zoomed in, scroll or drag the canvas to pan. Default 1.0×",
        ),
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
    ),
    html.div([attr.class("export-controls")], [
      html.button(
        [
          attr.class("icon-btn export-btn"),
          attr.attribute("title", "Download the current canvas frame as a PNG"),
          attr.attribute("data-test-id", "export-png"),
          event.on_click(ExportPng),
        ],
        [html.text("PNG")],
      ),
      html.button(
        [
          attr.class("icon-btn export-btn"),
          attr.attribute("title", gif_title),
          attr.attribute("data-test-id", "export-gif"),
          event.on_click(ExportGif),
        ],
        [html.text("GIF")],
      ),
    ]),
    view_layer_controls(model),
  ])
}

/// Pick another library drawing to live-import under the current canvas.
/// Click a chip to focus it; pose sliders adjust only that import.
/// Submit hides the adjustment UI; imports stay drawn.
fn view_layer_controls(model: Model) -> Element(Msg) {
  case model.layer_panel {
    False ->
      case model.layers {
        [] -> element.none()
        _ ->
          html.div([attr.class("layer-controls")], [
            html.button(
              [
                attr.class("layer-submit-btn layer-edit-btn"),
                attr.attribute("data-test-id", "layer-edit"),
                attr.attribute(
                  "title",
                  "Show import controls again (imports stay on the canvas)",
                ),
                event.on_click(EditLayers),
              ],
              [html.text("Edit imports")],
            ),
          ])
      }
    True -> view_layer_panel_open(model)
  }
}

fn view_layer_panel_open(model: Model) -> Element(Msg) {
  let choices =
    list.filter(model.drawings, fn(drawing) { drawing.0 != model.selected })
  let add_menu = case choices {
    [] -> element.none()
    _ ->
      html.select(
        [
          attr.attribute("data-test-id", "layer-select"),
          attr.class("layer-select"),
          attr.value(add_layer_option),
          attr.attribute(
            "title",
            "Live-import another drawing onto this canvas (same drawing can be added more than once)",
          ),
          event.on_change(AddLayer),
        ],
        list.append(
          [
            html.option(
              [attr.value(add_layer_option), attr.selected(True)],
              "Add drawing…",
            ),
          ],
          list.map(choices, fn(drawing) {
            html.option(
              [attr.value(drawing.0), attr.selected(False)],
              drawing.0,
            )
          }),
        ),
      )
  }
  let chips =
    list.map(model.layers, fn(layer) {
      let focused = model.layer_focus == Some(layer.id)
      let chip_class = case focused {
        True -> "layer-chip layer-chip-focused"
        False -> "layer-chip"
      }
      html.div([attr.class("layer-chip-row")], [
        html.button(
          [
            attr.class(chip_class),
            attr.attribute("data-test-id", "layer-focus-" <> layer.id),
            attr.attribute(
              "title",
              "Adjust import \""
                <> layer.id
                <> "\" (x/y/size/rotation) — main drawing stays put",
            ),
            event.on_click(FocusLayer(layer.id)),
          ],
          [html.text(layer.id)],
        ),
        html.button(
          [
            attr.class("layer-chip-remove"),
            attr.attribute("data-test-id", "layer-remove-" <> layer.id),
            attr.attribute("title", "Remove live import \"" <> layer.id <> "\""),
            event.on_click(RemoveLayer(layer.id)),
          ],
          [html.text("×")],
        ),
      ])
    })
  let pose_sliders = case focused_layer(model) {
    Error(_) -> element.none()
    Ok(layer) ->
      html.div(
        [
          attr.class("layer-offset"),
          attr.attribute(
            "title",
            "Pose for import \""
              <> layer.name
              <> "\" only — main drawing stays put",
          ),
        ],
        [
          html.label([attr.class("layer-offset-control")], [
            html.span([], [html.text("import x")]),
            html.input([
              attr.type_("range"),
              attr.min(int.to_string(layer_offset_min)),
              attr.max(int.to_string(layer_offset_max)),
              attr.step("10"),
              attr.value(int.to_string(layer.x)),
              attr.attribute("data-test-id", "layer-x-slider"),
              event.on_input(SetLayerX),
            ]),
            html.span([attr.class("layer-offset-value")], [
              html.text(int.to_string(layer.x)),
            ]),
          ]),
          html.label([attr.class("layer-offset-control")], [
            html.span([], [html.text("import y")]),
            html.input([
              attr.type_("range"),
              attr.min(int.to_string(layer_offset_min)),
              attr.max(int.to_string(layer_offset_max)),
              attr.step("10"),
              attr.value(int.to_string(layer.y)),
              attr.attribute("data-test-id", "layer-y-slider"),
              event.on_input(SetLayerY),
            ]),
            html.span([attr.class("layer-offset-value")], [
              html.text(int.to_string(layer.y)),
            ]),
          ]),
          html.label([attr.class("layer-offset-control")], [
            html.span([], [html.text("import size")]),
            html.input([
              attr.type_("range"),
              attr.min(int.to_string(layer_size_min)),
              attr.max(int.to_string(layer_size_max)),
              attr.step("5"),
              attr.value(int.to_string(layer.size)),
              attr.attribute("data-test-id", "layer-size-slider"),
              event.on_input(SetLayerSize),
            ]),
            html.span([attr.class("layer-offset-value")], [
              html.text(int.to_string(layer.size) <> "%"),
            ]),
          ]),
          html.label([attr.class("layer-offset-control")], [
            html.span([], [html.text("import rot")]),
            html.input([
              attr.type_("range"),
              attr.min(int.to_string(layer_rotation_min)),
              attr.max(int.to_string(layer_rotation_max)),
              attr.step("5"),
              attr.value(int.to_string(layer.rotation)),
              attr.attribute("data-test-id", "layer-rotation-slider"),
              event.on_input(SetLayerRotation),
            ]),
            html.span([attr.class("layer-offset-value")], [
              html.text(int.to_string(layer.rotation) <> "°"),
            ]),
          ]),
        ],
      )
  }
  let submit = case model.layers {
    [] -> element.none()
    _ ->
      html.button(
        [
          attr.class("layer-submit-btn"),
          attr.attribute("data-test-id", "layer-submit"),
          attr.attribute(
            "title",
            "Done adjusting imports — hide controls; imports stay on the canvas",
          ),
          event.on_click(SubmitLayers),
        ],
        [html.text("Submit")],
      )
  }
  case choices, model.layers {
    [], [] -> element.none()
    _, _ ->
      html.div([attr.class("layer-controls")], [
        add_menu,
        ..list.append(chips, [pose_sliders, submit])
      ])
  }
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
  case model.controls_open {
    False -> element.none()
    True -> view_controls_open(model)
  }
}

fn view_controls_open(model: Model) -> Element(Msg) {
  let #(pause_label, pause_title) = case model.paused {
    True -> #("Play", "Resume animation")
    False -> #("Pause", "Pause animation")
  }
  let #(spin_label, spin_title) = case model.auto_spin {
    True -> #(
      "Spinning",
      "Stop auto-spin (drawings that use auto_spin stop adding clock to the angle)",
    )
    False -> #(
      "Spin",
      "Start auto-spin: drawings that case on auto_spin rotate with clock (rate follows speed)",
    )
  }
  html.div([attr.class("controls")], [
    html.div([attr.class("controls-header")], [
      html.span([attr.class("controls-title")], [html.text("controls")]),
      html.button(
        [
          attr.class("icon-btn"),
          attr.attribute("data-test-id", "hide-controls"),
          attr.attribute("title", "Hide controls"),
          event.on_click(ToggleControls),
        ],
        [html.text("∨")],
      ),
    ]),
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
          attr.attribute("title", spin_title),
          attr.attribute("data-test-id", "auto-spin-toggle"),
          event.on_click(ToggleAutoSpin),
        ],
        [html.text(spin_label)],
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
          attr.min("-5"),
          attr.max("5"),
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

// Brings the bottom controls back when they are hidden (mirrors reveal-code).
fn view_reveal_controls(model: Model) -> Element(Msg) {
  case model.controls_open {
    True -> element.none()
    False ->
      html.button(
        [
          attr.class("icon-btn reveal-controls"),
          attr.attribute("data-test-id", "show-controls"),
          attr.attribute("title", "Show controls"),
          event.on_click(ToggleControls),
        ],
        [html.text("∧")],
      )
  }
}

// ── Main ───────────────────────────────────────────────────────────────────────

pub fn main() -> Nil {
  let app = lustre.application(init, update, view)
  let assert Ok(_) = lustre.start(app, "#app", Nil)
  Nil
}
