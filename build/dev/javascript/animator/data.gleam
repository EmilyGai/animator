//// The library of saved drawings. A drawing is a name and the source of its draw
//// function.

import examples
import gleam/dynamic/decode
import gleam/json
import gleam/list

// ── localStorage (data_ffi.mjs) ───────────────────────────────────────────────

/// The string stored in localStorage under key, or an Error if there isn't one.
@external(javascript, "./data_ffi.mjs", "storageGet")
pub fn storage_get(key: String) -> Result(String, Nil)

/// Store value in localStorage under key, replacing anything already there. If that
/// isn't possible, this logs the reason to the browser console.
@external(javascript, "./data_ffi.mjs", "storageSet")
pub fn storage_set(key: String, value: String) -> Nil

// ── The new-drawing prompt (data_ffi.mjs) ─────────────────────────────────────

/// Prompt the user to name a new drawing; "" (empty string) means they
/// cancelled or left it blank.
@external(javascript, "./data_ffi.mjs", "promptDrawingName")
pub fn prompt_drawing_name() -> String

// ── URL / clipboard (shareable greeting cards) ───────────────────────────────

@external(javascript, "./data_ffi.mjs", "locationHref")
pub fn location_href() -> String

@external(javascript, "./data_ffi.mjs", "locationBase")
pub fn location_base() -> String

@external(javascript, "./data_ffi.mjs", "getHash")
pub fn get_hash() -> String

@external(javascript, "./data_ffi.mjs", "setHash")
pub fn set_hash(hash: String) -> Nil

@external(javascript, "./data_ffi.mjs", "uriEncode")
pub fn uri_encode(text: String) -> String

@external(javascript, "./data_ffi.mjs", "uriDecode")
pub fn uri_decode(text: String) -> String

@external(javascript, "./data_ffi.mjs", "copyText")
pub fn copy_text(text: String) -> Bool

@external(javascript, "./data_ffi.mjs", "openUrl")
pub fn open_url(url: String) -> Nil

/// Upload greeting-card JSON to dpaste.com; `on_ok` receives the paste id.
@external(javascript, "./data_ffi.mjs", "uploadCardJson")
pub fn upload_card_json(
  json: String,
  on_ok: fn(String) -> Nil,
  on_err: fn(String) -> Nil,
) -> Nil

/// Download greeting-card JSON by short id; `on_ok` receives the raw JSON text.
@external(javascript, "./data_ffi.mjs", "fetchCardJson")
pub fn fetch_card_json(
  id: String,
  on_ok: fn(String) -> Nil,
  on_err: fn(String) -> Nil,
) -> Nil

/// Single localStorage key for the whole library (drawings + which one is open).
pub const library_key = "animator-library"

/// Draft greeting card (title + pages) while editing.
pub const card_key = "animator-card"

/// Saved library: which drawing is open, and every named source as plain text.
pub type Library {
  Library(selected: String, drawings: List(#(String, String)))
}

/// Load the library from localStorage. If nothing is stored or the data is
/// invalid, start from `examples.all` with the first example selected.
pub fn load_library() -> Library {
  case storage_get(library_key) {
    Ok(raw) ->
      case decode_library(raw) {
        Ok(library) -> normalize(library)
        Error(_) -> default_library()
      }
    Error(_) -> default_library()
  }
}

/// Persist the library. Each drawing's `source` is stored as the user's code
/// text, so typed content appears verbatim under this key in localStorage.
pub fn save_library(library: Library) -> Nil {
  storage_set(library_key, encode_library(library))
}

fn default_library() -> Library {
  normalize(Library(selected: "", drawings: examples.all))
}

/// Ensure there is at least one drawing and that `selected` names one of them.
/// Also merge any built-ins from `examples.all` that are missing from a stale
/// localStorage library, so every example stays importable (e.g. hypnosis).
fn normalize(library: Library) -> Library {
  let drawings = case library.drawings {
    [] -> examples.all
    drawings -> merge_missing_examples(drawings)
  }
  let selected = case
    list.find(drawings, fn(drawing) { drawing.0 == library.selected })
  {
    Ok(#(name, _)) -> name
    Error(_) ->
      case drawings {
        [#(name, _), ..] -> name
        [] -> "untitled"
      }
  }
  Library(selected: selected, drawings: drawings)
}

/// Append example drawings whose names are not already in `drawings`.
/// Keeps the user's saved source when a name already exists.
fn merge_missing_examples(
  drawings: List(#(String, String)),
) -> List(#(String, String)) {
  list.fold(examples.all, drawings, fn(acc, example) {
    case list.find(acc, fn(drawing) { drawing.0 == example.0 }) {
      Ok(_) -> acc
      Error(_) -> list.append(acc, [example])
    }
  })
}

/// Put every built-in name back to the stock `examples.all` source.
/// Custom drawings (names not in the built-in list) are left alone.
pub fn reset_builtin_drawings(
  drawings: List(#(String, String)),
) -> List(#(String, String)) {
  let restored =
    list.map(drawings, fn(drawing) {
      case list.find(examples.all, fn(ex) { ex.0 == drawing.0 }) {
        Ok(#(name, source)) -> #(name, source)
        Error(_) -> drawing
      }
    })
  merge_missing_examples(restored)
}

/// Stock source for a built-in drawing name, if it is one of `examples.all`.
pub fn builtin_source(name: String) -> Result(String, Nil) {
  case list.find(examples.all, fn(ex) { ex.0 == name }) {
    Ok(#(_, source)) -> Ok(source)
    Error(_) -> Error(Nil)
  }
}

fn encode_library(library: Library) -> String {
  json.object([
    #("selected", json.string(library.selected)),
    #(
      "drawings",
      json.array(library.drawings, of: fn(drawing) {
        json.object([
          #("name", json.string(drawing.0)),
          #("source", json.string(drawing.1)),
        ])
      }),
    ),
  ])
  |> json.to_string
}

fn decode_library(raw: String) -> Result(Library, json.DecodeError) {
  let drawing_decoder = {
    use name <- decode.field("name", decode.string)
    use source <- decode.field("source", decode.string)
    decode.success(#(name, source))
  }
  let library_decoder = {
    use selected <- decode.field("selected", decode.string)
    use drawings <- decode.field("drawings", decode.list(drawing_decoder))
    decode.success(Library(selected: selected, drawings: drawings))
  }
  json.parse(raw, using: library_decoder)
}
