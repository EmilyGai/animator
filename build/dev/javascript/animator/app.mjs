//# sourceMappingURL=app.mjs.map
import * as $float from "../gleam_stdlib/gleam/float.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $option from "../gleam_stdlib/gleam/option.mjs";
import { Some, Option$None$const } from "../gleam_stdlib/gleam/option.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $lustre from "../lustre/lustre.mjs";
import * as $attr from "../lustre/lustre/attribute.mjs";
import * as $effect from "../lustre/lustre/effect.mjs";
import * as $element from "../lustre/lustre/element.mjs";
import * as $html from "../lustre/lustre/element/html.mjs";
import * as $event from "../lustre/lustre/event.mjs";
import * as $builtins from "./builtins.mjs";
import * as $data from "./data.mjs";
import * as $drawing from "./drawing.mjs";
import * as $editor from "./editor.mjs";
import * as $errors from "./errors.mjs";
import {
  Ok,
  Error,
  Empty as $Empty,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
  makeError,
  divideFloat,
  divideInt,
  isEqual,
} from "./gleam.mjs";
import * as $parser from "./parser.mjs";
import * as $render from "./render.mjs";
import * as $shape from "./shape.mjs";
import { Background, Hold, Path, Point, RotateAt, Scale, Translate } from "./shape.mjs";

const FILEPATH = "src/app.gleam";

export class Layer extends $CustomType {
  constructor(id, name, x, y, size, rotation) {
    super();
    this.id = id;
    this.name = name;
    this.x = x;
    this.y = y;
    this.size = size;
    this.rotation = rotation;
  }
}
export const Layer$Layer = (id, name, x, y, size, rotation) =>
  new Layer(id, name, x, y, size, rotation);
export const Layer$isLayer = (value) => value instanceof Layer;
export const Layer$Layer$id = (value) => value.id;
export const Layer$Layer$0 = (value) => value.id;
export const Layer$Layer$name = (value) => value.name;
export const Layer$Layer$1 = (value) => value.name;
export const Layer$Layer$x = (value) => value.x;
export const Layer$Layer$2 = (value) => value.x;
export const Layer$Layer$y = (value) => value.y;
export const Layer$Layer$3 = (value) => value.y;
export const Layer$Layer$size = (value) => value.size;
export const Layer$Layer$4 = (value) => value.size;
export const Layer$Layer$rotation = (value) => value.rotation;
export const Layer$Layer$5 = (value) => value.rotation;

export class Model extends $CustomType {
  constructor(source, code_open, controls_open, output, shape_slider, rotate_slider, gap_slider, zoom, anim_clock, auto_spin, speed, paused, drawings, selected, layers, layer_focus, layer_panel, color_seed) {
    super();
    this.source = source;
    this.code_open = code_open;
    this.controls_open = controls_open;
    this.output = output;
    this.shape_slider = shape_slider;
    this.rotate_slider = rotate_slider;
    this.gap_slider = gap_slider;
    this.zoom = zoom;
    this.anim_clock = anim_clock;
    this.auto_spin = auto_spin;
    this.speed = speed;
    this.paused = paused;
    this.drawings = drawings;
    this.selected = selected;
    this.layers = layers;
    this.layer_focus = layer_focus;
    this.layer_panel = layer_panel;
    this.color_seed = color_seed;
  }
}
export const Model$Model = (source, code_open, controls_open, output, shape_slider, rotate_slider, gap_slider, zoom, anim_clock, auto_spin, speed, paused, drawings, selected, layers, layer_focus, layer_panel, color_seed) =>
  new Model(source,
  code_open,
  controls_open,
  output,
  shape_slider,
  rotate_slider,
  gap_slider,
  zoom,
  anim_clock,
  auto_spin,
  speed,
  paused,
  drawings,
  selected,
  layers,
  layer_focus,
  layer_panel,
  color_seed);
export const Model$isModel = (value) => value instanceof Model;
export const Model$Model$source = (value) => value.source;
export const Model$Model$0 = (value) => value.source;
export const Model$Model$code_open = (value) => value.code_open;
export const Model$Model$1 = (value) => value.code_open;
export const Model$Model$controls_open = (value) => value.controls_open;
export const Model$Model$2 = (value) => value.controls_open;
export const Model$Model$output = (value) => value.output;
export const Model$Model$3 = (value) => value.output;
export const Model$Model$shape_slider = (value) => value.shape_slider;
export const Model$Model$4 = (value) => value.shape_slider;
export const Model$Model$rotate_slider = (value) => value.rotate_slider;
export const Model$Model$5 = (value) => value.rotate_slider;
export const Model$Model$gap_slider = (value) => value.gap_slider;
export const Model$Model$6 = (value) => value.gap_slider;
export const Model$Model$zoom = (value) => value.zoom;
export const Model$Model$7 = (value) => value.zoom;
export const Model$Model$anim_clock = (value) => value.anim_clock;
export const Model$Model$8 = (value) => value.anim_clock;
export const Model$Model$auto_spin = (value) => value.auto_spin;
export const Model$Model$9 = (value) => value.auto_spin;
export const Model$Model$speed = (value) => value.speed;
export const Model$Model$10 = (value) => value.speed;
export const Model$Model$paused = (value) => value.paused;
export const Model$Model$11 = (value) => value.paused;
export const Model$Model$drawings = (value) => value.drawings;
export const Model$Model$12 = (value) => value.drawings;
export const Model$Model$selected = (value) => value.selected;
export const Model$Model$13 = (value) => value.selected;
export const Model$Model$layers = (value) => value.layers;
export const Model$Model$14 = (value) => value.layers;
export const Model$Model$layer_focus = (value) => value.layer_focus;
export const Model$Model$15 = (value) => value.layer_focus;
export const Model$Model$layer_panel = (value) => value.layer_panel;
export const Model$Model$16 = (value) => value.layer_panel;
export const Model$Model$color_seed = (value) => value.color_seed;
export const Model$Model$17 = (value) => value.color_seed;

export class SetCode extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetCode = ($0) => new SetCode($0);
export const Msg$isSetCode = (value) => value instanceof SetCode;
export const Msg$SetCode$0 = (value) => value[0];

export class SetShapeSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetShapeSlider = ($0) => new SetShapeSlider($0);
export const Msg$isSetShapeSlider = (value) => value instanceof SetShapeSlider;
export const Msg$SetShapeSlider$0 = (value) => value[0];

export class SetRotateSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetRotateSlider = ($0) => new SetRotateSlider($0);
export const Msg$isSetRotateSlider = (value) =>
  value instanceof SetRotateSlider;
export const Msg$SetRotateSlider$0 = (value) => value[0];

export class SetGapSlider extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetGapSlider = ($0) => new SetGapSlider($0);
export const Msg$isSetGapSlider = (value) => value instanceof SetGapSlider;
export const Msg$SetGapSlider$0 = (value) => value[0];

export class ZoomIn extends $CustomType {}
export const Msg$ZoomIn$const = new ZoomIn();
export const Msg$ZoomIn = () => Msg$ZoomIn$const;
export const Msg$isZoomIn = (value) => value instanceof ZoomIn;

export class ZoomOut extends $CustomType {}
export const Msg$ZoomOut$const = new ZoomOut();
export const Msg$ZoomOut = () => Msg$ZoomOut$const;
export const Msg$isZoomOut = (value) => value instanceof ZoomOut;

export class SetSpeed extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetSpeed = ($0) => new SetSpeed($0);
export const Msg$isSetSpeed = (value) => value instanceof SetSpeed;
export const Msg$SetSpeed$0 = (value) => value[0];

export class TogglePause extends $CustomType {}
export const Msg$TogglePause$const = new TogglePause();
export const Msg$TogglePause = () => Msg$TogglePause$const;
export const Msg$isTogglePause = (value) => value instanceof TogglePause;

export class ToggleAutoSpin extends $CustomType {}
export const Msg$ToggleAutoSpin$const = new ToggleAutoSpin();
export const Msg$ToggleAutoSpin = () => Msg$ToggleAutoSpin$const;
export const Msg$isToggleAutoSpin = (value) => value instanceof ToggleAutoSpin;

export class ClockTick extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$ClockTick = ($0) => new ClockTick($0);
export const Msg$isClockTick = (value) => value instanceof ClockTick;
export const Msg$ClockTick$0 = (value) => value[0];

export class ResetSliders extends $CustomType {}
export const Msg$ResetSliders$const = new ResetSliders();
export const Msg$ResetSliders = () => Msg$ResetSliders$const;
export const Msg$isResetSliders = (value) => value instanceof ResetSliders;

export class RestartAnimation extends $CustomType {}
export const Msg$RestartAnimation$const = new RestartAnimation();
export const Msg$RestartAnimation = () => Msg$RestartAnimation$const;
export const Msg$isRestartAnimation = (value) =>
  value instanceof RestartAnimation;

export class SelectDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SelectDrawing = ($0) => new SelectDrawing($0);
export const Msg$isSelectDrawing = (value) => value instanceof SelectDrawing;
export const Msg$SelectDrawing$0 = (value) => value[0];

export class ConfirmNewDrawing extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$ConfirmNewDrawing = ($0) => new ConfirmNewDrawing($0);
export const Msg$isConfirmNewDrawing = (value) =>
  value instanceof ConfirmNewDrawing;
export const Msg$ConfirmNewDrawing$0 = (value) => value[0];

export class CancelNewDrawing extends $CustomType {}
export const Msg$CancelNewDrawing$const = new CancelNewDrawing();
export const Msg$CancelNewDrawing = () => Msg$CancelNewDrawing$const;
export const Msg$isCancelNewDrawing = (value) =>
  value instanceof CancelNewDrawing;

export class ExportPng extends $CustomType {}
export const Msg$ExportPng$const = new ExportPng();
export const Msg$ExportPng = () => Msg$ExportPng$const;
export const Msg$isExportPng = (value) => value instanceof ExportPng;

export class ExportGif extends $CustomType {}
export const Msg$ExportGif$const = new ExportGif();
export const Msg$ExportGif = () => Msg$ExportGif$const;
export const Msg$isExportGif = (value) => value instanceof ExportGif;

export class ExportGifStep extends $CustomType {
  constructor($0, $1) {
    super();
    this[0] = $0;
    this[1] = $1;
  }
}
export const Msg$ExportGifStep = ($0, $1) => new ExportGifStep($0, $1);
export const Msg$isExportGifStep = (value) => value instanceof ExportGifStep;
export const Msg$ExportGifStep$0 = (value) => value[0];
export const Msg$ExportGifStep$1 = (value) => value[1];

export class AddLayer extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$AddLayer = ($0) => new AddLayer($0);
export const Msg$isAddLayer = (value) => value instanceof AddLayer;
export const Msg$AddLayer$0 = (value) => value[0];

export class RemoveLayer extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$RemoveLayer = ($0) => new RemoveLayer($0);
export const Msg$isRemoveLayer = (value) => value instanceof RemoveLayer;
export const Msg$RemoveLayer$0 = (value) => value[0];

export class FocusLayer extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$FocusLayer = ($0) => new FocusLayer($0);
export const Msg$isFocusLayer = (value) => value instanceof FocusLayer;
export const Msg$FocusLayer$0 = (value) => value[0];

export class SetLayerX extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetLayerX = ($0) => new SetLayerX($0);
export const Msg$isSetLayerX = (value) => value instanceof SetLayerX;
export const Msg$SetLayerX$0 = (value) => value[0];

export class SetLayerY extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetLayerY = ($0) => new SetLayerY($0);
export const Msg$isSetLayerY = (value) => value instanceof SetLayerY;
export const Msg$SetLayerY$0 = (value) => value[0];

export class SetLayerSize extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetLayerSize = ($0) => new SetLayerSize($0);
export const Msg$isSetLayerSize = (value) => value instanceof SetLayerSize;
export const Msg$SetLayerSize$0 = (value) => value[0];

export class SetLayerRotation extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const Msg$SetLayerRotation = ($0) => new SetLayerRotation($0);
export const Msg$isSetLayerRotation = (value) =>
  value instanceof SetLayerRotation;
export const Msg$SetLayerRotation$0 = (value) => value[0];

export class SubmitLayers extends $CustomType {}
export const Msg$SubmitLayers$const = new SubmitLayers();
export const Msg$SubmitLayers = () => Msg$SubmitLayers$const;
export const Msg$isSubmitLayers = (value) => value instanceof SubmitLayers;

export class EditLayers extends $CustomType {}
export const Msg$EditLayers$const = new EditLayers();
export const Msg$EditLayers = () => Msg$EditLayers$const;
export const Msg$isEditLayers = (value) => value instanceof EditLayers;

export class ToggleCode extends $CustomType {}
export const Msg$ToggleCode$const = new ToggleCode();
export const Msg$ToggleCode = () => Msg$ToggleCode$const;
export const Msg$isToggleCode = (value) => value instanceof ToggleCode;

export class ToggleControls extends $CustomType {}
export const Msg$ToggleControls$const = new ToggleControls();
export const Msg$ToggleControls = () => Msg$ToggleControls$const;
export const Msg$isToggleControls = (value) => value instanceof ToggleControls;

const default_speed = 1.0;

/**
 * Camera zoom default: 1.0 leaves drawings at their natural size.
 * 
 * @ignore
 */
const default_zoom = 1.0;

/**
 * Gap slider default: matches the square_spiral step scale.
 * 
 * @ignore
 */
const default_gap_slider = 24;

/**
 * Rotate slider default: 0° so wrapped shapes are unchanged until the user turns it.
 * 
 * @ignore
 */
const default_rotate_slider = 0;

const default_shape_slider = 10;

const default_code = "fn draw(shape_slider: Int) -> List(Path) {\n  [Path(Line(Point(0, 0), Point(100, 100)), 0, 10, 2)]\n}\n";

const layer_size_default = 100;

const path_color = "#d4c5a0";

const layer_rotation_max = 360;

/**
 * Import rotation slider degrees.
 * 
 * @ignore
 */
const layer_rotation_min = 0;

const layer_size_max = 400;

/**
 * Import size slider: percent of original (100 = unchanged).
 * 
 * @ignore
 */
const layer_size_min = 0;

const layer_offset_max = 400;

/**
 * Default import offset range for the layer x/y sliders (world units).
 * 
 * @ignore
 */
const layer_offset_min = -400;

/**
 * Frames for GIF export: covers reveal from clock 0 through the timeline end.
 * 
 * @ignore
 */
const gif_frames = 80;

/**
 * Per-frame GIF delay in hundredths of a second at speed 1.0×.
 * 
 * @ignore
 */
const gif_delay_cs_at_1x = 4;

const zoom_step = 0.1;

const max_zoom = 4.0;

const min_zoom = 0.25;

/**
 * Placeholder value for the live-layer picker (not a real drawing name).
 * 
 * @ignore
 */
const add_layer_option = "";

/**
 * Gradescope treats every non-empty option value as a drawing, so "New drawing…"
 * must use the empty string.
 * 
 * @ignore
 */
const new_drawing_option = "";

/**
 * Your app's public address, once you've deployed it in Problem 13, such as
 * "https://your-username.github.io/animator/".
 */
export const public_url = "https://emilygai.github.io/animator/";

/**
 * Set to True if you would like your app's URL included in the course gallery.
 */
export const include_app_in_gallery = false;

/**
 * A link to your video from Problem 14, which anyone with the link can watch.
 */
export const video_url = "";

/**
 * Set to True if you would like your video included in the course gallery.
 */
export const include_video_in_gallery = false;

function listen_clock() {
  return $effect.from(
    (dispatch) => {
      return $render.on_clock((t) => { return dispatch(new ClockTick(t)); });
    },
  );
}

function find_source(drawings, name) {
  let $ = $list.find(drawings, (drawing) => { return drawing[0] === name; });
  if ($ instanceof Ok) {
    let source = $[0][1];
    return new Ok(source);
  } else {
    return new Error(undefined);
  }
}

export function init(_) {
  let library = $data.load_library();
  let _block;
  let $ = find_source(library.drawings, library.selected);
  if ($ instanceof Ok) {
    let src = $[0];
    _block = src;
  } else {
    _block = default_code;
  }
  let source = _block;
  return [
    new Model(
      source,
      true,
      true,
      "",
      default_shape_slider,
      default_rotate_slider,
      default_gap_slider,
      default_zoom,
      0,
      false,
      default_speed,
      false,
      library.drawings,
      library.selected,
      $List$Empty$const,
      Option$None$const,
      true,
      $int.random(1_000_000_000),
    ),
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          listen_clock(),
          listPrepend(
            $effect.from(
              (_) => { return $render.set_keep_clock_running(false); },
            ),
            listPrepend(
              $effect.from(
                (dispatch) => { return dispatch(new SetCode(source)); },
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  ];
}

function run_source(
  shape_slider,
  rotate_slider,
  gap_slider,
  anim_clock,
  auto_spin,
  source,
  color_seed
) {
  let $ = $parser.parse_program(source, $builtins.global_frame());
  if ($ instanceof Ok) {
    let program = $[0];
    let $1 = $drawing.try_draw(
      shape_slider,
      program,
      color_seed,
      rotate_slider,
      gap_slider,
      anim_clock,
      auto_spin,
    );
    if ($1 instanceof Ok) {
      return $1;
    } else {
      let err = $1[0];
      return new Error([$errors.error_message(err), $errors.error_line(err)]);
    }
  } else {
    let msg = $[0];
    return new Error([msg, $errors.line_from_message(msg)]);
  }
}

function clear_drawing() {
  return $effect.from(
    (_) => {
      $render.set_drawing($List$Empty$const);
      return $render.reset_clock();
    },
  );
}

function without_background(paths) {
  return $list.filter(
    paths,
    (path) => {
      let $ = path.shape;
      if ($ instanceof Background) {
        return false;
      } else {
        return true;
      }
    },
  );
}

/**
 * Scale → rotate about origin → translate. Skips Hold. Never touches the
 * open drawing's paths.
 * 
 * @ignore
 */
function transform_layer_paths(paths, layer) {
  return $list.map(
    paths,
    (path) => {
      let $ = path.shape;
      if ($ instanceof Hold) {
        return path;
      } else {
        let _block;
        let $1 = layer.size === layer_size_default;
        if ($1) {
          _block = path.shape;
        } else {
          _block = new Scale(path.shape, $int.to_float(layer.size) / 100.0);
        }
        let shaped = _block;
        let _block$1;
        let $2 = layer.rotation === 0;
        if ($2) {
          _block$1 = shaped;
        } else {
          _block$1 = new RotateAt(
            shaped,
            $int.to_float(layer.rotation),
            new Point(0.0, 0.0),
          );
        }
        let shaped$1 = _block$1;
        let _block$2;
        let $3 = (layer.x === 0) && (layer.y === 0);
        if ($3) {
          _block$2 = shaped$1;
        } else {
          _block$2 = new Translate(
            shaped$1,
            $int.to_float(layer.x),
            $int.to_float(layer.y),
          );
        }
        let shaped$2 = _block$2;
        return new Path(shaped$2, path.start, path.end, path.thickness);
      }
    },
  );
}

function eval_layers(model, shape_slider, anim_clock, auto_spin) {
  return $list.try_fold(
    model.layers,
    $List$Empty$const,
    (acc, layer) => {
      let $ = layer.name === model.selected;
      if ($) {
        return new Ok(acc);
      } else {
        let $1 = find_source(model.drawings, layer.name);
        if ($1 instanceof Ok) {
          let src = $1[0];
          let $2 = run_source(
            shape_slider,
            model.rotate_slider,
            model.gap_slider,
            anim_clock,
            auto_spin,
            src,
            model.color_seed,
          );
          if ($2 instanceof Ok) {
            let paths = $2[0];
            return new Ok(
              $list.append(
                acc,
                transform_layer_paths(without_background(paths), layer),
              ),
            );
          } else {
            let err = $2[0];
            return new Error(
              [(("Import \"" + layer.name) + "\": ") + err[0], err[1]],
            );
          }
        } else {
          return new Error(
            ["Unknown drawing to import: " + layer.name, Option$None$const],
          );
        }
      }
    },
  );
}

/**
 * Evaluate live layers (bottom→top) then the open drawing. Layer backgrounds
 * are dropped so the current drawing owns the canvas color.
 * 
 * @ignore
 */
function run_composed(model, source, shape_slider, anim_clock, auto_spin) {
  return $result.try$(
    eval_layers(model, shape_slider, anim_clock, auto_spin),
    (layer_paths) => {
      return $result.try$(
        run_source(
          shape_slider,
          model.rotate_slider,
          model.gap_slider,
          anim_clock,
          auto_spin,
          source,
          model.color_seed,
        ),
        (current) => { return new Ok($list.append(layer_paths, current)); },
      );
    },
  );
}

function apply_drawing_result(model, source, shape_slider, on_ok) {
  let $ = run_composed(
    model,
    source,
    shape_slider,
    model.anim_clock,
    model.auto_spin,
  );
  if ($ instanceof Ok) {
    let paths = $[0];
    return [
      new Model(
        source,
        model.code_open,
        model.controls_open,
        "",
        shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      ),
      $effect.batch(
        listPrepend(
          on_ok(paths),
          listPrepend($editor.clear_error(), $List$Empty$const),
        ),
      ),
    ];
  } else {
    let msg = $[0][0];
    let line = $[0][1];
    return [
      new Model(
        source,
        model.code_open,
        model.controls_open,
        msg,
        shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      ),
      $effect.batch(
        listPrepend(
          clear_drawing(),
          listPrepend(
            (() => {
              if (line instanceof Some) {
                let n = line[0];
                return $editor.set_error(n, msg);
              } else {
                return $editor.clear_error();
              }
            })(),
            $List$Empty$const,
          ),
        ),
      ),
    ];
  }
}

function has_layer_id(layers, id) {
  return $list.any(layers, (layer) => { return layer.id === id; });
}

function fresh_layer_id_from(loop$layers, loop$name, loop$n) {
  while (true) {
    let layers = loop$layers;
    let name = loop$name;
    let n = loop$n;
    let _block;
    if (n === 1) {
      _block = name;
    } else {
      _block = (name + "#") + $int.to_string(n);
    }
    let id = _block;
    let $ = has_layer_id(layers, id);
    if ($) {
      loop$layers = layers;
      loop$name = name;
      loop$n = n + 1;
    } else {
      return id;
    }
  }
}

/**
 * First copy keeps the drawing name; later copies get `name#2`, `name#3`, …
 * 
 * @ignore
 */
function fresh_layer_id(layers, name) {
  return fresh_layer_id_from(layers, name, 1);
}

function focused_layer(model) {
  let $ = model.layer_focus;
  if ($ instanceof Some) {
    let id = $[0];
    return $list.find(model.layers, (layer) => { return layer.id === id; });
  } else {
    return new Error(undefined);
  }
}

function replace_layer(layers, updated) {
  return $list.map(
    layers,
    (layer) => {
      let $ = layer.id === updated.id;
      if ($) {
        return updated;
      } else {
        return layer;
      }
    },
  );
}

function default_layer(id, name) {
  return new Layer(id, name, 0, 0, layer_size_default, 0);
}

function save_model_library(model) {
  return $data.save_library(new $data.Library(model.selected, model.drawings));
}

function upsert_source(drawings, name, source) {
  return $list.map(
    drawings,
    (drawing) => {
      let $ = drawing[0] === name;
      if ($) {
        return [name, source];
      } else {
        return drawing;
      }
    },
  );
}

function open_drawing(model, drawings, name, source) {
  let model$1 = new Model(
    source,
    model.code_open,
    model.controls_open,
    model.output,
    model.shape_slider,
    model.rotate_slider,
    model.gap_slider,
    model.zoom,
    model.anim_clock,
    model.auto_spin,
    model.speed,
    model.paused,
    drawings,
    name,
    $List$Empty$const,
    Option$None$const,
    true,
    model.color_seed,
  );
  save_model_library(model$1);
  return [
    model$1,
    $effect.batch(
      listPrepend(
        $editor.mount(source, (var0) => { return new SetCode(var0); }),
        listPrepend(
          $effect.from((dispatch) => { return dispatch(new SetCode(source)); }),
          $List$Empty$const,
        ),
      ),
    ),
  ];
}

/**
 * Push paths to the canvas without touching the clock or speed.
 * 
 * @ignore
 */
function push_drawing(paths) {
  return $effect.from(
    (_) => {
      let rendered = $list.map(
        paths,
        (path) => { return $render.render_path(path, path_color); },
      );
      return $render.set_drawing(rendered);
    },
  );
}

function clamp_layer_rotation(n) {
  let $ = n < layer_rotation_min;
  if ($) {
    return layer_rotation_min;
  } else {
    let $1 = n > layer_rotation_max;
    if ($1) {
      return layer_rotation_max;
    } else {
      return n;
    }
  }
}

function clamp_layer_size(n) {
  let $ = n < layer_size_min;
  if ($) {
    return layer_size_min;
  } else {
    let $1 = n > layer_size_max;
    if ($1) {
      return layer_size_max;
    } else {
      return n;
    }
  }
}

function clamp_layer_offset(n) {
  let $ = n < layer_offset_min;
  if ($) {
    return layer_offset_min;
  } else {
    let $1 = n > layer_offset_max;
    if ($1) {
      return layer_offset_max;
    } else {
      return n;
    }
  }
}

/**
 * Timeline length for GIF capture: drawing endClock, at least a short window.
 * 
 * @ignore
 */
function gif_timeline_end() {
  let end = $float.round($render.get_end_clock());
  let $ = end < 20;
  if ($) {
    return 20;
  } else {
    return end;
  }
}

/**
 * GIF frame delay from the speed slider: 1.0× → `gif_delay_cs_at_1x`;
 * faster speed → shorter delay (quicker playback).
 * 
 * @ignore
 */
function gif_delay_cs(speed) {
  let s = $float.absolute_value(speed);
  let _block;
  let $ = s < 0.1;
  if ($) {
    _block = 0.1;
  } else {
    _block = s;
  }
  let s$1 = _block;
  let delay = $float.round(divideFloat($int.to_float(gif_delay_cs_at_1x), s$1));
  let $1 = delay < 2;
  if ($1) {
    return 2;
  } else {
    let $2 = delay > 50;
    if ($2) {
      return 50;
    } else {
      return delay;
    }
  }
}

function set_zoom(zoom) {
  return $effect.from((_) => { return $render.set_zoom(zoom); });
}

function set_speed(rate) {
  return $effect.from((_) => { return $render.set_speed(rate); });
}

/**
 * Replace the drawing and jump the clock to 0 so the reveal plays again.
 * 
 * @ignore
 */
function restart_drawing(paths) {
  return $effect.from(
    (_) => {
      let rendered = $list.map(
        paths,
        (path) => { return $render.render_path(path, path_color); },
      );
      $render.set_drawing(rendered);
      return $render.reset_clock();
    },
  );
}

/**
 * Parse a range-input value as a Float. HTML often yields integers like "5"
 * or "-5" at the ends; Gleam's float.parse only accepts a decimal point, so
 * fall back to int.parse for those.
 * 
 * @ignore
 */
function parse_speed(raw) {
  let $ = $float.parse(raw);
  if ($ instanceof Ok) {
    return $;
  } else {
    let $1 = $int.parse(raw);
    if ($1 instanceof Ok) {
      let n = $1[0];
      return new Ok($int.to_float(n));
    } else {
      return new Error(undefined);
    }
  }
}

function clamp_zoom(z) {
  let $ = z < min_zoom;
  if ($) {
    return min_zoom;
  } else {
    let $1 = z > max_zoom;
    if ($1) {
      return max_zoom;
    } else {
      return z;
    }
  }
}

function reset_clock() {
  return $effect.from((_) => { return $render.reset_clock(); });
}

export function update(model, msg) {
  if (msg instanceof SetCode) {
    let text = msg[0];
    let drawings = upsert_source(model.drawings, model.selected, text);
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      model.rotate_slider,
      model.gap_slider,
      model.zoom,
      0,
      model.auto_spin,
      model.speed,
      model.paused,
      drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    save_model_library(model$1);
    return apply_drawing_result(
      model$1,
      text,
      model$1.shape_slider,
      (paths) => {
        return $effect.batch(
          listPrepend(
            push_drawing(paths),
            listPrepend(reset_clock(), $List$Empty$const),
          ),
        );
      },
    );
  } else if (msg instanceof SetShapeSlider) {
    let raw = msg[0];
    let _block;
    let _pipe = $int.parse(raw);
    _block = $result.unwrap(_pipe, model.shape_slider);
    let shape = _block;
    return apply_drawing_result(model, model.source, shape, push_drawing);
  } else if (msg instanceof SetRotateSlider) {
    let raw = msg[0];
    let _block;
    let _pipe = $int.parse(raw);
    _block = $result.unwrap(_pipe, model.rotate_slider);
    let rotate = _block;
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      rotate,
      model.gap_slider,
      model.zoom,
      model.anim_clock,
      model.auto_spin,
      model.speed,
      model.paused,
      model.drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    return apply_drawing_result(
      model$1,
      model$1.source,
      model$1.shape_slider,
      push_drawing,
    );
  } else if (msg instanceof SetGapSlider) {
    let raw = msg[0];
    let _block;
    let _pipe = $int.parse(raw);
    _block = $result.unwrap(_pipe, model.gap_slider);
    let gap = _block;
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      model.rotate_slider,
      gap,
      model.zoom,
      model.anim_clock,
      model.auto_spin,
      model.speed,
      model.paused,
      model.drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    return apply_drawing_result(
      model$1,
      model$1.source,
      model$1.shape_slider,
      push_drawing,
    );
  } else if (msg instanceof ZoomIn) {
    let zoom = clamp_zoom(model.zoom + zoom_step);
    return [
      new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      ),
      set_zoom(zoom),
    ];
  } else if (msg instanceof ZoomOut) {
    let zoom = clamp_zoom(model.zoom - zoom_step);
    return [
      new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      ),
      set_zoom(zoom),
    ];
  } else if (msg instanceof SetSpeed) {
    let raw = msg[0];
    let _block;
    let _pipe = parse_speed(raw);
    _block = $result.unwrap(_pipe, model.speed);
    let speed = _block;
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      model.rotate_slider,
      model.gap_slider,
      model.zoom,
      model.anim_clock,
      model.auto_spin,
      speed,
      model.paused,
      model.drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    let $ = model$1.paused;
    if ($) {
      return [model$1, $effect.none()];
    } else {
      return [model$1, set_speed(speed)];
    }
  } else if (msg instanceof TogglePause) {
    let $ = model.paused;
    if ($) {
      return [
        new Model(
          model.source,
          model.code_open,
          model.controls_open,
          model.output,
          model.shape_slider,
          model.rotate_slider,
          model.gap_slider,
          model.zoom,
          model.anim_clock,
          model.auto_spin,
          model.speed,
          false,
          model.drawings,
          model.selected,
          model.layers,
          model.layer_focus,
          model.layer_panel,
          model.color_seed,
        ),
        set_speed(model.speed),
      ];
    } else {
      return [
        new Model(
          model.source,
          model.code_open,
          model.controls_open,
          model.output,
          model.shape_slider,
          model.rotate_slider,
          model.gap_slider,
          model.zoom,
          model.anim_clock,
          model.auto_spin,
          model.speed,
          true,
          model.drawings,
          model.selected,
          model.layers,
          model.layer_focus,
          model.layer_panel,
          model.color_seed,
        ),
        set_speed(0.0),
      ];
    }
  } else if (msg instanceof ToggleAutoSpin) {
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      model.rotate_slider,
      model.gap_slider,
      model.zoom,
      model.anim_clock,
      !model.auto_spin,
      model.speed,
      model.paused,
      model.drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    let $ = apply_drawing_result(
      model$1,
      model$1.source,
      model$1.shape_slider,
      push_drawing,
    );
    let model$2 = $[0];
    let draw_effect = $[1];
    return [
      model$2,
      $effect.batch(
        listPrepend(
          draw_effect,
          listPrepend(
            $effect.from(
              (_) => {
                return $render.set_keep_clock_running(model$2.auto_spin);
              },
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ];
  } else if (msg instanceof ClockTick) {
    let t = msg[0];
    let $ = t === model.anim_clock;
    if ($) {
      return [model, $effect.none()];
    } else {
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        t,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      return apply_drawing_result(
        model$1,
        model$1.source,
        model$1.shape_slider,
        push_drawing,
      );
    }
  } else if (msg instanceof ResetSliders) {
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      default_shape_slider,
      default_rotate_slider,
      default_gap_slider,
      default_zoom,
      0,
      false,
      default_speed,
      false,
      model.drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      $int.random(1_000_000_000),
    );
    let $ = apply_drawing_result(
      model$1,
      model$1.source,
      default_shape_slider,
      restart_drawing,
    );
    let model$2 = $[0];
    let draw_effect = $[1];
    return [
      model$2,
      $effect.batch(
        listPrepend(
          draw_effect,
          listPrepend(
            set_speed(default_speed),
            listPrepend(
              set_zoom(default_zoom),
              listPrepend(
                $effect.from(
                  (_) => { return $render.set_keep_clock_running(false); },
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
    ];
  } else if (msg instanceof RestartAnimation) {
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      model.rotate_slider,
      model.gap_slider,
      model.zoom,
      0,
      model.auto_spin,
      model.speed,
      false,
      model.drawings,
      model.selected,
      model.layers,
      model.layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    let $ = apply_drawing_result(
      model$1,
      model$1.source,
      model$1.shape_slider,
      push_drawing,
    );
    let model$2 = $[0];
    let draw_effect = $[1];
    return [
      model$2,
      $effect.batch(
        listPrepend(
          draw_effect,
          listPrepend(
            $effect.from(
              (_) => {
                $render.set_speed(model$2.speed);
                return $render.restart_clock();
              },
            ),
            $List$Empty$const,
          ),
        ),
      ),
    ];
  } else if (msg instanceof SelectDrawing) {
    let name = msg[0];
    if (name === "") {
      return [
        model,
        $effect.from(
          (dispatch) => {
            let $ = $data.prompt_drawing_name();
            if ($ === "") {
              return dispatch(Msg$CancelNewDrawing$const);
            } else {
              let new_name = $;
              return dispatch(new ConfirmNewDrawing(new_name));
            }
          },
        ),
      ];
    } else {
      let n = name;
      if (n === model.selected) {
        return [model, $effect.none()];
      } else {
        let n$1 = name;
        let drawings = upsert_source(
          model.drawings,
          model.selected,
          model.source,
        );
        let $ = find_source(drawings, n$1);
        if ($ instanceof Ok) {
          let source = $[0];
          return open_drawing(model, drawings, n$1, source);
        } else {
          let model$1 = new Model(
            model.source,
            model.code_open,
            model.controls_open,
            model.output,
            model.shape_slider,
            model.rotate_slider,
            model.gap_slider,
            model.zoom,
            model.anim_clock,
            model.auto_spin,
            model.speed,
            model.paused,
            drawings,
            model.selected,
            model.layers,
            model.layer_focus,
            model.layer_panel,
            model.color_seed,
          );
          save_model_library(model$1);
          return [model$1, $effect.none()];
        }
      }
    }
  } else if (msg instanceof ConfirmNewDrawing) {
    let name = msg[0];
    if (name === "") {
      return [model, $effect.none()];
    } else {
      let n = name;
      let $ = find_source(model.drawings, n);
      if ($ instanceof Ok) {
        let source = $[0];
        let drawings = upsert_source(
          model.drawings,
          model.selected,
          model.source,
        );
        return open_drawing(model, drawings, n, source);
      } else {
        let _block;
        let _pipe = upsert_source(model.drawings, model.selected, model.source);
        _block = $list.append(
          _pipe,
          listPrepend([n, default_code], $List$Empty$const),
        );
        let drawings = _block;
        return open_drawing(model, drawings, n, default_code);
      }
    }
  } else if (msg instanceof CancelNewDrawing) {
    return [model, $effect.none()];
  } else if (msg instanceof ExportPng) {
    return [
      model,
      $effect.from((_) => { return $render.export_png(model.selected); }),
    ];
  } else if (msg instanceof ExportGif) {
    let restore = model.anim_clock;
    let $ = run_composed(
      model,
      model.source,
      model.shape_slider,
      0,
      model.auto_spin,
    );
    if ($ instanceof Ok) {
      let paths = $[0];
      return [
        new Model(
          model.source,
          model.code_open,
          model.controls_open,
          model.output,
          model.shape_slider,
          model.rotate_slider,
          model.gap_slider,
          model.zoom,
          0,
          model.auto_spin,
          model.speed,
          model.paused,
          model.drawings,
          model.selected,
          model.layers,
          model.layer_focus,
          model.layer_panel,
          model.color_seed,
        ),
        $effect.from(
          (dispatch) => {
            let rendered = $list.map(
              paths,
              (path) => { return $render.render_path(path, path_color); },
            );
            $render.set_drawing(rendered);
            $render.gif_capture_start(model.selected, gif_delay_cs(model.speed));
            return dispatch(new ExportGifStep(restore, 0));
          },
        ),
      ];
    } else {
      let msg$1 = $[0][0];
      let line = $[0][1];
      return [
        new Model(
          model.source,
          model.code_open,
          model.controls_open,
          msg$1,
          model.shape_slider,
          model.rotate_slider,
          model.gap_slider,
          model.zoom,
          model.anim_clock,
          model.auto_spin,
          model.speed,
          model.paused,
          model.drawings,
          model.selected,
          model.layers,
          model.layer_focus,
          model.layer_panel,
          model.color_seed,
        ),
        $effect.batch(
          listPrepend(
            clear_drawing(),
            listPrepend(
              (() => {
                if (line instanceof Some) {
                  let n = line[0];
                  return $editor.set_error(n, msg$1);
                } else {
                  return $editor.clear_error();
                }
              })(),
              $List$Empty$const,
            ),
          ),
        ),
      ];
    }
  } else if (msg instanceof ExportGifStep) {
    let restore_clock = msg[0];
    let i = msg[1];
    let $ = i >= gif_frames;
    if ($) {
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        restore_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      let $1 = apply_drawing_result(
        model$1,
        model$1.source,
        model$1.shape_slider,
        push_drawing,
      );
      let model$2 = $1[0];
      let draw_effect = $1[1];
      return [
        model$2,
        $effect.batch(
          listPrepend(
            draw_effect,
            listPrepend(
              $effect.from((_) => { return $render.gif_capture_finish(); }),
              $List$Empty$const,
            ),
          ),
        ),
      ];
    } else {
      let end = gif_timeline_end();
      let _block;
      let $1 = gif_frames <= 1;
      if ($1) {
        _block = 0;
      } else {
        _block = divideInt(i * end, (gif_frames - 1));
      }
      let t = _block;
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        t,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      let $2 = run_composed(
        model$1,
        model$1.source,
        model$1.shape_slider,
        t,
        model$1.auto_spin,
      );
      if ($2 instanceof Ok) {
        let paths = $2[0];
        return [
          model$1,
          $effect.from(
            (dispatch) => {
              let rendered = $list.map(
                paths,
                (path) => { return $render.render_path(path, path_color); },
              );
              $render.set_drawing(rendered);
              $render.set_clock($int.to_float(t));
              $render.gif_capture_frame();
              return dispatch(new ExportGifStep(restore_clock, i + 1));
            },
          ),
        ];
      } else {
        let msg$1 = $2[0][0];
        let line = $2[0][1];
        return [
          new Model(
            model$1.source,
            model$1.code_open,
            model$1.controls_open,
            msg$1,
            model$1.shape_slider,
            model$1.rotate_slider,
            model$1.gap_slider,
            model$1.zoom,
            restore_clock,
            model$1.auto_spin,
            model$1.speed,
            model$1.paused,
            model$1.drawings,
            model$1.selected,
            model$1.layers,
            model$1.layer_focus,
            model$1.layer_panel,
            model$1.color_seed,
          ),
          $effect.batch(
            listPrepend(
              clear_drawing(),
              listPrepend(
                $effect.from((_) => { return $render.gif_capture_finish(); }),
                listPrepend(
                  (() => {
                    if (line instanceof Some) {
                      let n = line[0];
                      return $editor.set_error(n, msg$1);
                    } else {
                      return $editor.clear_error();
                    }
                  })(),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
        ];
      }
    }
  } else if (msg instanceof AddLayer) {
    let name = msg[0];
    if (name === "") {
      return [model, $effect.none()];
    } else {
      let n = name;
      if (n === model.selected) {
        return [model, $effect.none()];
      } else {
        let n$1 = name;
        let $ = find_source(model.drawings, n$1);
        if ($ instanceof Ok) {
          let id = fresh_layer_id(model.layers, n$1);
          let model$1 = new Model(
            model.source,
            model.code_open,
            model.controls_open,
            model.output,
            model.shape_slider,
            model.rotate_slider,
            model.gap_slider,
            model.zoom,
            model.anim_clock,
            model.auto_spin,
            model.speed,
            model.paused,
            model.drawings,
            model.selected,
            $list.append(
              model.layers,
              listPrepend(default_layer(id, n$1), $List$Empty$const),
            ),
            new Some(id),
            true,
            model.color_seed,
          );
          return apply_drawing_result(
            model$1,
            model$1.source,
            model$1.shape_slider,
            push_drawing,
          );
        } else {
          return [model, $effect.none()];
        }
      }
    }
  } else if (msg instanceof RemoveLayer) {
    let id = msg[0];
    let layers = $list.filter(
      model.layers,
      (layer) => { return layer.id !== id; },
    );
    let _block;
    let $ = model.layer_focus;
    if ($ instanceof Some) {
      let focused = $[0];
      if (focused === id) {
        if (layers instanceof $Empty) {
          _block = Option$None$const;
        } else {
          let first = layers.head;
          _block = new Some(first.id);
        }
      } else {
        _block = $;
      }
    } else {
      _block = $;
    }
    let layer_focus = _block;
    let model$1 = new Model(
      model.source,
      model.code_open,
      model.controls_open,
      model.output,
      model.shape_slider,
      model.rotate_slider,
      model.gap_slider,
      model.zoom,
      model.anim_clock,
      model.auto_spin,
      model.speed,
      model.paused,
      model.drawings,
      model.selected,
      layers,
      layer_focus,
      model.layer_panel,
      model.color_seed,
    );
    return apply_drawing_result(
      model$1,
      model$1.source,
      model$1.shape_slider,
      push_drawing,
    );
  } else if (msg instanceof FocusLayer) {
    let id = msg[0];
    let $ = has_layer_id(model.layers, id);
    if ($) {
      return [
        new Model(
          model.source,
          model.code_open,
          model.controls_open,
          model.output,
          model.shape_slider,
          model.rotate_slider,
          model.gap_slider,
          model.zoom,
          model.anim_clock,
          model.auto_spin,
          model.speed,
          model.paused,
          model.drawings,
          model.selected,
          model.layers,
          new Some(id),
          true,
          model.color_seed,
        ),
        $effect.none(),
      ];
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetLayerX) {
    let raw = msg[0];
    let $ = focused_layer(model);
    if ($ instanceof Ok) {
      let layer = $[0];
      let _block;
      let _pipe = $int.parse(raw);
      let _pipe$1 = $result.unwrap(_pipe, layer.x);
      _block = clamp_layer_offset(_pipe$1);
      let x = _block;
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        replace_layer(
          model.layers,
          new Layer(
            layer.id,
            layer.name,
            x,
            layer.y,
            layer.size,
            layer.rotation,
          ),
        ),
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      return apply_drawing_result(
        model$1,
        model$1.source,
        model$1.shape_slider,
        push_drawing,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetLayerY) {
    let raw = msg[0];
    let $ = focused_layer(model);
    if ($ instanceof Ok) {
      let layer = $[0];
      let _block;
      let _pipe = $int.parse(raw);
      let _pipe$1 = $result.unwrap(_pipe, layer.y);
      _block = clamp_layer_offset(_pipe$1);
      let y = _block;
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        replace_layer(
          model.layers,
          new Layer(
            layer.id,
            layer.name,
            layer.x,
            y,
            layer.size,
            layer.rotation,
          ),
        ),
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      return apply_drawing_result(
        model$1,
        model$1.source,
        model$1.shape_slider,
        push_drawing,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetLayerSize) {
    let raw = msg[0];
    let $ = focused_layer(model);
    if ($ instanceof Ok) {
      let layer = $[0];
      let _block;
      let _pipe = $int.parse(raw);
      let _pipe$1 = $result.unwrap(_pipe, layer.size);
      _block = clamp_layer_size(_pipe$1);
      let size = _block;
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        replace_layer(
          model.layers,
          new Layer(
            layer.id,
            layer.name,
            layer.x,
            layer.y,
            size,
            layer.rotation,
          ),
        ),
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      return apply_drawing_result(
        model$1,
        model$1.source,
        model$1.shape_slider,
        push_drawing,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SetLayerRotation) {
    let raw = msg[0];
    let $ = focused_layer(model);
    if ($ instanceof Ok) {
      let layer = $[0];
      let _block;
      let _pipe = $int.parse(raw);
      let _pipe$1 = $result.unwrap(_pipe, layer.rotation);
      _block = clamp_layer_rotation(_pipe$1);
      let rotation = _block;
      let model$1 = new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        replace_layer(
          model.layers,
          new Layer(
            layer.id,
            layer.name,
            layer.x,
            layer.y,
            layer.size,
            rotation,
          ),
        ),
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      );
      return apply_drawing_result(
        model$1,
        model$1.source,
        model$1.shape_slider,
        push_drawing,
      );
    } else {
      return [model, $effect.none()];
    }
  } else if (msg instanceof SubmitLayers) {
    let $ = model.layers;
    if ($ instanceof $Empty) {
      return [model, $effect.none()];
    } else {
      return [
        new Model(
          model.source,
          model.code_open,
          model.controls_open,
          model.output,
          model.shape_slider,
          model.rotate_slider,
          model.gap_slider,
          model.zoom,
          model.anim_clock,
          model.auto_spin,
          model.speed,
          model.paused,
          model.drawings,
          model.selected,
          model.layers,
          Option$None$const,
          false,
          model.color_seed,
        ),
        $effect.none(),
      ];
    }
  } else if (msg instanceof EditLayers) {
    return [
      new Model(
        model.source,
        model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        true,
        model.color_seed,
      ),
      $effect.none(),
    ];
  } else if (msg instanceof ToggleCode) {
    return [
      new Model(
        model.source,
        !model.code_open,
        model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      ),
      $effect.none(),
    ];
  } else {
    return [
      new Model(
        model.source,
        model.code_open,
        !model.controls_open,
        model.output,
        model.shape_slider,
        model.rotate_slider,
        model.gap_slider,
        model.zoom,
        model.anim_clock,
        model.auto_spin,
        model.speed,
        model.paused,
        model.drawings,
        model.selected,
        model.layers,
        model.layer_focus,
        model.layer_panel,
        model.color_seed,
      ),
      $effect.none(),
    ];
  }
}

function view_reveal_controls(model) {
  let $ = model.controls_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-controls"),
        listPrepend(
          $attr.attribute("data-test-id", "show-controls"),
          listPrepend(
            $attr.attribute("title", "Show controls"),
            listPrepend(
              $event.on_click(Msg$ToggleControls$const),
              $List$Empty$const,
            ),
          ),
        ),
      ),
      listPrepend($html.text("∧"), $List$Empty$const),
    );
  }
}

function view_controls_open(model) {
  let _block;
  let $1 = model.paused;
  if ($1) {
    _block = ["Play", "Resume animation"];
  } else {
    _block = ["Pause", "Pause animation"];
  }
  let $ = _block;
  let pause_label = $[0];
  let pause_title = $[1];
  let _block$1;
  let $3 = model.auto_spin;
  if ($3) {
    _block$1 = [
      "Spinning",
      "Stop auto-spin (drawings that use auto_spin stop adding clock to the angle)",
    ];
  } else {
    _block$1 = [
      "Spin",
      "Start auto-spin: drawings that case on auto_spin rotate with clock (rate follows speed)",
    ];
  }
  let $2 = _block$1;
  let spin_label = $2[0];
  let spin_title = $2[1];
  return $html.div(
    listPrepend($attr.class$("controls"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("controls-header"), $List$Empty$const),
        listPrepend(
          $html.span(
            listPrepend($attr.class$("controls-title"), $List$Empty$const),
            listPrepend($html.text("controls"), $List$Empty$const),
          ),
          listPrepend(
            $html.button(
              listPrepend(
                $attr.class$("icon-btn"),
                listPrepend(
                  $attr.attribute("data-test-id", "hide-controls"),
                  listPrepend(
                    $attr.attribute("title", "Hide controls"),
                    listPrepend(
                      $event.on_click(Msg$ToggleControls$const),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              listPrepend($html.text("∨"), $List$Empty$const),
            ),
            $List$Empty$const,
          ),
        ),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("control-row"), $List$Empty$const),
          listPrepend(
            $html.button(
              listPrepend(
                $attr.class$("icon-btn"),
                listPrepend(
                  $attr.attribute("title", pause_title),
                  listPrepend(
                    $event.on_click(Msg$TogglePause$const),
                    $List$Empty$const,
                  ),
                ),
              ),
              listPrepend($html.text(pause_label), $List$Empty$const),
            ),
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$("icon-btn"),
                  listPrepend(
                    $attr.attribute("title", spin_title),
                    listPrepend(
                      $attr.attribute("data-test-id", "auto-spin-toggle"),
                      listPrepend(
                        $event.on_click(Msg$ToggleAutoSpin$const),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
                listPrepend($html.text(spin_label), $List$Empty$const),
              ),
              listPrepend(
                $html.button(
                  listPrepend(
                    $attr.class$("icon-btn"),
                    listPrepend(
                      $attr.attribute(
                        "title",
                        "Restart animation from the start",
                      ),
                      listPrepend(
                        $event.on_click(Msg$RestartAnimation$const),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                  listPrepend($html.text("Restart"), $List$Empty$const),
                ),
                listPrepend(
                  $html.button(
                    listPrepend(
                      $attr.class$("icon-btn"),
                      listPrepend(
                        $attr.attribute(
                          "title",
                          "Reset shape, rotate, gap, zoom, and speed to defaults and replay the animation",
                        ),
                        listPrepend(
                          $event.on_click(Msg$ResetSliders$const),
                          $List$Empty$const,
                        ),
                      ),
                    ),
                    listPrepend($html.text("Reset"), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.label(
                      listPrepend($attr.class$("control"), $List$Empty$const),
                      listPrepend(
                        $html.span(
                          listPrepend(
                            $attr.class$("control-label"),
                            $List$Empty$const,
                          ),
                          listPrepend($html.text("speed"), $List$Empty$const),
                        ),
                        listPrepend(
                          $html.input(
                            listPrepend(
                              $attr.type_("range"),
                              listPrepend(
                                $attr.min("-5"),
                                listPrepend(
                                  $attr.max("5"),
                                  listPrepend(
                                    $attr.step("0.1"),
                                    listPrepend(
                                      $attr.value($float.to_string(model.speed)),
                                      listPrepend(
                                        $attr.attribute(
                                          "data-test-id",
                                          "speed-slider",
                                        ),
                                        listPrepend(
                                          $event.on_input(
                                            (var0) => {
                                              return new SetSpeed(var0);
                                            },
                                          ),
                                          $List$Empty$const,
                                        ),
                                      ),
                                    ),
                                  ),
                                ),
                              ),
                            ),
                          ),
                          listPrepend(
                            $html.span(
                              listPrepend(
                                $attr.class$("control-value"),
                                $List$Empty$const,
                              ),
                              listPrepend(
                                $html.text(
                                  $float.to_string(
                                    $float.to_precision(model.speed, 1),
                                  ),
                                ),
                                $List$Empty$const,
                              ),
                            ),
                            $List$Empty$const,
                          ),
                        ),
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
          ),
        ),
        listPrepend(
          $html.label(
            listPrepend($attr.class$("control"), $List$Empty$const),
            listPrepend(
              $html.span(
                listPrepend($attr.class$("control-label"), $List$Empty$const),
                listPrepend($html.text("shape"), $List$Empty$const),
              ),
              listPrepend(
                $html.input(
                  listPrepend(
                    $attr.type_("range"),
                    listPrepend(
                      $attr.min("0"),
                      listPrepend(
                        $attr.max("100"),
                        listPrepend(
                          $attr.step("1"),
                          listPrepend(
                            $attr.value($int.to_string(model.shape_slider)),
                            listPrepend(
                              $attr.attribute("data-test-id", "shape-slider"),
                              listPrepend(
                                $event.on_input(
                                  (var0) => { return new SetShapeSlider(var0); },
                                ),
                                $List$Empty$const,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                listPrepend(
                  $html.span(
                    listPrepend(
                      $attr.class$("control-value"),
                      $List$Empty$const,
                    ),
                    listPrepend(
                      $html.text($int.to_string(model.shape_slider)),
                      $List$Empty$const,
                    ),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
          listPrepend(
            $html.label(
              listPrepend(
                $attr.class$("control"),
                listPrepend(
                  $attr.attribute(
                    "title",
                    "Rotates every shape wrapped in Rotate(..., rotate_slider). Default 0°. Change degrees in code for a different angle on one shape.",
                  ),
                  $List$Empty$const,
                ),
              ),
              listPrepend(
                $html.span(
                  listPrepend($attr.class$("control-label"), $List$Empty$const),
                  listPrepend($html.text("rotate all"), $List$Empty$const),
                ),
                listPrepend(
                  $html.input(
                    listPrepend(
                      $attr.type_("range"),
                      listPrepend(
                        $attr.min("0"),
                        listPrepend(
                          $attr.max("360"),
                          listPrepend(
                            $attr.step("1"),
                            listPrepend(
                              $attr.value($int.to_string(model.rotate_slider)),
                              listPrepend(
                                $attr.attribute("data-test-id", "rotate-slider"),
                                listPrepend(
                                  $event.on_input(
                                    (var0) => {
                                      return new SetRotateSlider(var0);
                                    },
                                  ),
                                  $List$Empty$const,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("control-value"),
                        $List$Empty$const,
                      ),
                      listPrepend(
                        $html.text($int.to_string(model.rotate_slider) + "°"),
                        $List$Empty$const,
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            listPrepend(
              $html.label(
                listPrepend(
                  $attr.class$("control"),
                  listPrepend(
                    $attr.attribute(
                      "title",
                      "Spacing for drawings that use gap_slider. Hardcoded gaps in code do not follow this slider.",
                    ),
                    $List$Empty$const,
                  ),
                ),
                listPrepend(
                  $html.span(
                    listPrepend(
                      $attr.class$("control-label"),
                      $List$Empty$const,
                    ),
                    listPrepend($html.text("gap"), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.input(
                      listPrepend(
                        $attr.type_("range"),
                        listPrepend(
                          $attr.min("1"),
                          listPrepend(
                            $attr.max("80"),
                            listPrepend(
                              $attr.step("1"),
                              listPrepend(
                                $attr.value($int.to_string(model.gap_slider)),
                                listPrepend(
                                  $attr.attribute("data-test-id", "gap-slider"),
                                  listPrepend(
                                    $event.on_input(
                                      (var0) => {
                                        return new SetGapSlider(var0);
                                      },
                                    ),
                                    $List$Empty$const,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.span(
                        listPrepend(
                          $attr.class$("control-value"),
                          $List$Empty$const,
                        ),
                        listPrepend(
                          $html.text($int.to_string(model.gap_slider)),
                          $List$Empty$const,
                        ),
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
  );
}

function view_controls(model) {
  let $ = model.controls_open;
  if ($) {
    return view_controls_open(model);
  } else {
    return $element.none();
  }
}

function view_layer_panel_open(model) {
  let choices = $list.filter(
    model.drawings,
    (drawing) => { return drawing[0] !== model.selected; },
  );
  let _block;
  if (choices instanceof $Empty) {
    _block = $element.none();
  } else {
    _block = $html.select(
      listPrepend(
        $attr.attribute("data-test-id", "layer-select"),
        listPrepend(
          $attr.class$("layer-select"),
          listPrepend(
            $attr.value(add_layer_option),
            listPrepend(
              $attr.attribute(
                "title",
                "Live-import another drawing onto this canvas (same drawing can be added more than once)",
              ),
              listPrepend(
                $event.on_change((var0) => { return new AddLayer(var0); }),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
      $list.append(
        listPrepend(
          $html.option(
            listPrepend(
              $attr.value(add_layer_option),
              listPrepend($attr.selected(true), $List$Empty$const),
            ),
            "Add drawing…",
          ),
          $List$Empty$const,
        ),
        $list.map(
          choices,
          (drawing) => {
            return $html.option(
              listPrepend(
                $attr.value(drawing[0]),
                listPrepend($attr.selected(false), $List$Empty$const),
              ),
              drawing[0],
            );
          },
        ),
      ),
    );
  }
  let add_menu = _block;
  let chips = $list.map(
    model.layers,
    (layer) => {
      let focused = isEqual(model.layer_focus, new Some(layer.id));
      let _block$1;
      if (focused) {
        _block$1 = "layer-chip layer-chip-focused";
      } else {
        _block$1 = "layer-chip";
      }
      let chip_class = _block$1;
      return $html.div(
        listPrepend($attr.class$("layer-chip-row"), $List$Empty$const),
        listPrepend(
          $html.button(
            listPrepend(
              $attr.class$(chip_class),
              listPrepend(
                $attr.attribute("data-test-id", "layer-focus-" + layer.id),
                listPrepend(
                  $attr.attribute(
                    "title",
                    ("Adjust import \"" + layer.id) + "\" (x/y/size/rotation) — main drawing stays put",
                  ),
                  listPrepend(
                    $event.on_click(new FocusLayer(layer.id)),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            listPrepend($html.text(layer.id), $List$Empty$const),
          ),
          listPrepend(
            $html.button(
              listPrepend(
                $attr.class$("layer-chip-remove"),
                listPrepend(
                  $attr.attribute("data-test-id", "layer-remove-" + layer.id),
                  listPrepend(
                    $attr.attribute(
                      "title",
                      ("Remove live import \"" + layer.id) + "\"",
                    ),
                    listPrepend(
                      $event.on_click(new RemoveLayer(layer.id)),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              listPrepend($html.text("×"), $List$Empty$const),
            ),
            $List$Empty$const,
          ),
        ),
      );
    },
  );
  let _block$1;
  let $ = focused_layer(model);
  if ($ instanceof Ok) {
    let layer = $[0];
    _block$1 = $html.div(
      listPrepend(
        $attr.class$("layer-offset"),
        listPrepend(
          $attr.attribute(
            "title",
            ("Pose for import \"" + layer.name) + "\" only — main drawing stays put",
          ),
          $List$Empty$const,
        ),
      ),
      listPrepend(
        $html.label(
          listPrepend($attr.class$("layer-offset-control"), $List$Empty$const),
          listPrepend(
            $html.span(
              $List$Empty$const,
              listPrepend($html.text("import x"), $List$Empty$const),
            ),
            listPrepend(
              $html.input(
                listPrepend(
                  $attr.type_("range"),
                  listPrepend(
                    $attr.min($int.to_string(layer_offset_min)),
                    listPrepend(
                      $attr.max($int.to_string(layer_offset_max)),
                      listPrepend(
                        $attr.step("10"),
                        listPrepend(
                          $attr.value($int.to_string(layer.x)),
                          listPrepend(
                            $attr.attribute("data-test-id", "layer-x-slider"),
                            listPrepend(
                              $event.on_input(
                                (var0) => { return new SetLayerX(var0); },
                              ),
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              listPrepend(
                $html.span(
                  listPrepend(
                    $attr.class$("layer-offset-value"),
                    $List$Empty$const,
                  ),
                  listPrepend(
                    $html.text($int.to_string(layer.x)),
                    $List$Empty$const,
                  ),
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
        listPrepend(
          $html.label(
            listPrepend($attr.class$("layer-offset-control"), $List$Empty$const),
            listPrepend(
              $html.span(
                $List$Empty$const,
                listPrepend($html.text("import y"), $List$Empty$const),
              ),
              listPrepend(
                $html.input(
                  listPrepend(
                    $attr.type_("range"),
                    listPrepend(
                      $attr.min($int.to_string(layer_offset_min)),
                      listPrepend(
                        $attr.max($int.to_string(layer_offset_max)),
                        listPrepend(
                          $attr.step("10"),
                          listPrepend(
                            $attr.value($int.to_string(layer.y)),
                            listPrepend(
                              $attr.attribute("data-test-id", "layer-y-slider"),
                              listPrepend(
                                $event.on_input(
                                  (var0) => { return new SetLayerY(var0); },
                                ),
                                $List$Empty$const,
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                ),
                listPrepend(
                  $html.span(
                    listPrepend(
                      $attr.class$("layer-offset-value"),
                      $List$Empty$const,
                    ),
                    listPrepend(
                      $html.text($int.to_string(layer.y)),
                      $List$Empty$const,
                    ),
                  ),
                  $List$Empty$const,
                ),
              ),
            ),
          ),
          listPrepend(
            $html.label(
              listPrepend(
                $attr.class$("layer-offset-control"),
                $List$Empty$const,
              ),
              listPrepend(
                $html.span(
                  $List$Empty$const,
                  listPrepend($html.text("import size"), $List$Empty$const),
                ),
                listPrepend(
                  $html.input(
                    listPrepend(
                      $attr.type_("range"),
                      listPrepend(
                        $attr.min($int.to_string(layer_size_min)),
                        listPrepend(
                          $attr.max($int.to_string(layer_size_max)),
                          listPrepend(
                            $attr.step("5"),
                            listPrepend(
                              $attr.value($int.to_string(layer.size)),
                              listPrepend(
                                $attr.attribute(
                                  "data-test-id",
                                  "layer-size-slider",
                                ),
                                listPrepend(
                                  $event.on_input(
                                    (var0) => { return new SetLayerSize(var0); },
                                  ),
                                  $List$Empty$const,
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                  ),
                  listPrepend(
                    $html.span(
                      listPrepend(
                        $attr.class$("layer-offset-value"),
                        $List$Empty$const,
                      ),
                      listPrepend(
                        $html.text($int.to_string(layer.size) + "%"),
                        $List$Empty$const,
                      ),
                    ),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            listPrepend(
              $html.label(
                listPrepend(
                  $attr.class$("layer-offset-control"),
                  $List$Empty$const,
                ),
                listPrepend(
                  $html.span(
                    $List$Empty$const,
                    listPrepend($html.text("import rot"), $List$Empty$const),
                  ),
                  listPrepend(
                    $html.input(
                      listPrepend(
                        $attr.type_("range"),
                        listPrepend(
                          $attr.min($int.to_string(layer_rotation_min)),
                          listPrepend(
                            $attr.max($int.to_string(layer_rotation_max)),
                            listPrepend(
                              $attr.step("5"),
                              listPrepend(
                                $attr.value($int.to_string(layer.rotation)),
                                listPrepend(
                                  $attr.attribute(
                                    "data-test-id",
                                    "layer-rotation-slider",
                                  ),
                                  listPrepend(
                                    $event.on_input(
                                      (var0) => {
                                        return new SetLayerRotation(var0);
                                      },
                                    ),
                                    $List$Empty$const,
                                  ),
                                ),
                              ),
                            ),
                          ),
                        ),
                      ),
                    ),
                    listPrepend(
                      $html.span(
                        listPrepend(
                          $attr.class$("layer-offset-value"),
                          $List$Empty$const,
                        ),
                        listPrepend(
                          $html.text($int.to_string(layer.rotation) + "°"),
                          $List$Empty$const,
                        ),
                      ),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    );
  } else {
    _block$1 = $element.none();
  }
  let pose_sliders = _block$1;
  let _block$2;
  let $1 = model.layers;
  if ($1 instanceof $Empty) {
    _block$2 = $element.none();
  } else {
    _block$2 = $html.button(
      listPrepend(
        $attr.class$("layer-submit-btn"),
        listPrepend(
          $attr.attribute("data-test-id", "layer-submit"),
          listPrepend(
            $attr.attribute(
              "title",
              "Done adjusting imports — hide controls; imports stay on the canvas",
            ),
            listPrepend(
              $event.on_click(Msg$SubmitLayers$const),
              $List$Empty$const,
            ),
          ),
        ),
      ),
      listPrepend($html.text("Submit"), $List$Empty$const),
    );
  }
  let submit = _block$2;
  let $2 = model.layers;
  if (choices instanceof $Empty && $2 instanceof $Empty) {
    return $element.none();
  } else {
    return $html.div(
      listPrepend($attr.class$("layer-controls"), $List$Empty$const),
      listPrepend(
        add_menu,
        $list.append(
          chips,
          listPrepend(pose_sliders, listPrepend(submit, $List$Empty$const)),
        ),
      ),
    );
  }
}

/**
 * Pick another library drawing to live-import under the current canvas.
 * Click a chip to focus it; pose sliders adjust only that import.
 * Submit hides the adjustment UI; imports stay drawn.
 * 
 * @ignore
 */
function view_layer_controls(model) {
  let $ = model.layer_panel;
  if ($) {
    return view_layer_panel_open(model);
  } else {
    let $1 = model.layers;
    if ($1 instanceof $Empty) {
      return $element.none();
    } else {
      return $html.div(
        listPrepend($attr.class$("layer-controls"), $List$Empty$const),
        listPrepend(
          $html.button(
            listPrepend(
              $attr.class$("layer-submit-btn layer-edit-btn"),
              listPrepend(
                $attr.attribute("data-test-id", "layer-edit"),
                listPrepend(
                  $attr.attribute(
                    "title",
                    "Show import controls again (imports stay on the canvas)",
                  ),
                  listPrepend(
                    $event.on_click(Msg$EditLayers$const),
                    $List$Empty$const,
                  ),
                ),
              ),
            ),
            listPrepend($html.text("Edit imports"), $List$Empty$const),
          ),
          $List$Empty$const,
        ),
      );
    }
  }
}

/**
 * Zoom + PNG/GIF export stacked at the top-right of the animation pane.
 * 
 * @ignore
 */
function view_zoom_controls(model) {
  let _block;
  let $ = model.auto_spin;
  if ($) {
    _block = "Download a Forever-looping GIF using current speed, shape, rotate, gap, and Spin";
  } else {
    _block = "Download a Forever-looping GIF using current speed, shape, rotate, and gap";
  }
  let gif_title = _block;
  return $html.div(
    listPrepend($attr.class$("top-right-controls"), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend(
          $attr.class$("zoom-controls"),
          listPrepend(
            $attr.attribute(
              "title",
              "Zoom drawings (background stays put). When zoomed in, scroll or drag the canvas to pan. Default 1.0×",
            ),
            $List$Empty$const,
          ),
        ),
        listPrepend(
          $html.button(
            listPrepend(
              $attr.class$("zoom-btn"),
              listPrepend(
                $attr.attribute("data-test-id", "zoom-out"),
                listPrepend(
                  $event.on_click(Msg$ZoomOut$const),
                  $List$Empty$const,
                ),
              ),
            ),
            listPrepend($html.text("−"), $List$Empty$const),
          ),
          listPrepend(
            $html.span(
              listPrepend($attr.class$("zoom-divider"), $List$Empty$const),
              listPrepend($html.text("|"), $List$Empty$const),
            ),
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$("zoom-btn"),
                  listPrepend(
                    $attr.attribute("data-test-id", "zoom-in"),
                    listPrepend(
                      $event.on_click(Msg$ZoomIn$const),
                      $List$Empty$const,
                    ),
                  ),
                ),
                listPrepend($html.text("+"), $List$Empty$const),
              ),
              listPrepend(
                $html.span(
                  listPrepend($attr.class$("zoom-readout"), $List$Empty$const),
                  listPrepend(
                    $html.text(
                      $float.to_string($float.to_precision(model.zoom, 1)) + "×",
                    ),
                    $List$Empty$const,
                  ),
                ),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
      listPrepend(
        $html.div(
          listPrepend($attr.class$("export-controls"), $List$Empty$const),
          listPrepend(
            $html.button(
              listPrepend(
                $attr.class$("icon-btn export-btn"),
                listPrepend(
                  $attr.attribute(
                    "title",
                    "Download the current canvas frame as a PNG",
                  ),
                  listPrepend(
                    $attr.attribute("data-test-id", "export-png"),
                    listPrepend(
                      $event.on_click(Msg$ExportPng$const),
                      $List$Empty$const,
                    ),
                  ),
                ),
              ),
              listPrepend($html.text("PNG"), $List$Empty$const),
            ),
            listPrepend(
              $html.button(
                listPrepend(
                  $attr.class$("icon-btn export-btn"),
                  listPrepend(
                    $attr.attribute("title", gif_title),
                    listPrepend(
                      $attr.attribute("data-test-id", "export-gif"),
                      listPrepend(
                        $event.on_click(Msg$ExportGif$const),
                        $List$Empty$const,
                      ),
                    ),
                  ),
                ),
                listPrepend($html.text("GIF"), $List$Empty$const),
              ),
              $List$Empty$const,
            ),
          ),
        ),
        listPrepend(view_layer_controls(model), $List$Empty$const),
      ),
    ),
  );
}

function view_reveal_code(model) {
  let $ = model.code_open;
  if ($) {
    return $element.none();
  } else {
    return $html.button(
      listPrepend(
        $attr.class$("icon-btn reveal-code"),
        listPrepend(
          $attr.attribute("title", "Show code"),
          listPrepend($event.on_click(Msg$ToggleCode$const), $List$Empty$const),
        ),
      ),
      listPrepend($html.text("⟩"), $List$Empty$const),
    );
  }
}

function view_anim(model) {
  return $html.div(
    listPrepend($attr.class$("canvas-area"), $List$Empty$const),
    listPrepend(
      view_reveal_code(model),
      listPrepend(
        view_zoom_controls(model),
        listPrepend(
          view_controls(model),
          listPrepend(
            view_reveal_controls(model),
            listPrepend(
              $html.canvas(
                listPrepend(
                  $attr.id("animation-canvas"),
                  listPrepend($attr.class$("canvas"), $List$Empty$const),
                ),
              ),
              listPrepend(
                (() => {
                  let $ = model.output;
                  if ($ === "") {
                    return $element.none();
                  } else {
                    return $html.pre(
                      listPrepend($attr.class$("output"), $List$Empty$const),
                      listPrepend($html.text(model.output), $List$Empty$const),
                    );
                  }
                })(),
                $List$Empty$const,
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

/**
 * Drawing library menu for the code-panel header (next to "draw code").
 * Mark the open drawing with option `selected`. Setting `value` on <select>
 * alone is applied before the options exist, so the browser keeps the first
 * option (usually "fan") after a reload even when localStorage is correct.
 * 
 * @ignore
 */
function view_drawing_select(model) {
  let _block;
  let _pipe = $list.map(
    model.drawings,
    (drawing) => {
      return $html.option(
        listPrepend(
          $attr.value(drawing[0]),
          listPrepend(
            $attr.selected(drawing[0] === model.selected),
            $List$Empty$const,
          ),
        ),
        drawing[0],
      );
    },
  );
  _block = $list.append(
    _pipe,
    listPrepend(
      $html.option(
        listPrepend(
          $attr.value(new_drawing_option),
          listPrepend($attr.selected(false), $List$Empty$const),
        ),
        "New drawing…",
      ),
      $List$Empty$const,
    ),
  );
  let drawing_options = _block;
  return $html.select(
    listPrepend(
      $attr.attribute("data-test-id", "drawing-select"),
      listPrepend(
        $attr.class$("drawing-select"),
        listPrepend(
          $attr.value(model.selected),
          listPrepend(
            $attr.attribute("title", "Choose a drawing"),
            listPrepend(
              $event.on_change((var0) => { return new SelectDrawing(var0); }),
              $List$Empty$const,
            ),
          ),
        ),
      ),
    ),
    drawing_options,
  );
}

export function view(model) {
  let _block;
  let $ = model.code_open;
  if ($) {
    _block = "app";
  } else {
    _block = "app code-hidden";
  }
  let app_class = _block;
  return $html.div(
    listPrepend($attr.class$(app_class), $List$Empty$const),
    listPrepend(
      $html.div(
        listPrepend($attr.class$("code-col"), $List$Empty$const),
        listPrepend(
          $editor.view_panel(Msg$ToggleCode$const, view_drawing_select(model)),
          $List$Empty$const,
        ),
      ),
      listPrepend(view_anim(model), $List$Empty$const),
    ),
  );
}

export function main() {
  let app = $lustre.application(init, update, view);
  let $ = $lustre.start(app, "#app", undefined);
  if (!($ instanceof Ok)) {
    throw makeError(
      "let_assert",
      FILEPATH,
      "app",
      1635,
      "main",
      "Pattern match failed, no pattern matched the value.",
      {
        value: $,
        start: 49149,
        end: 49198,
        pattern_start: 49160,
        pattern_end: 49165
      }
    )
  }
  return undefined;
}
