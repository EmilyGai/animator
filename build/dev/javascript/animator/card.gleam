//// Shareable greeting cards: cover + message pages.
//// Short share links store a dpaste.com id in `#card=<id>`; recipients fetch
//// the payload. Legacy `#card={…}` inline JSON hashes still open.

import data
import gleam/dynamic/decode
import gleam/int
import gleam/json
import gleam/list
import gleam/result
import gleam/string

/// Live-import pose + code stored with a card page (pose mirrors app `Layer`).
/// `source` is the imported drawing's draw-function text so Message pages and
/// share links do not depend on the visitor's library still having `name`.
pub type CardLayer {
  CardLayer(
    id: String,
    name: String,
    source: String,
    x: Int,
    y: Int,
    size: Int,
    rotation: Int,
  )
}

/// One page of a card. `label` is shown in the UI ("Cover", "Message 1", …);
/// `source` is the draw-function text; `layers` are live imports on that canvas;
/// `speed` is the playback rate; `auto_spin` is whether Spin was on for that page.
pub type CardPage {
  CardPage(
    label: String,
    source: String,
    layers: List(CardLayer),
    speed: Float,
    auto_spin: Bool,
  )
}

/// A greeting card ready to share or restore from a link.
pub type Card {
  Card(title: String, pages: List(CardPage), page_index: Int)
}

/// Prefix inside `location.hash` for share links (`#card=…`).
pub const hash_prefix = "#card="

/// What `#card=` contains: full JSON (legacy) or a hosted short id.
pub type HashKind {
  Inline(Card)
  Remote(String)
}

pub fn empty_card() -> Card {
  Card(title: "", pages: [], page_index: 0)
}

/// Build a cover page from the current editor source (no imports yet).
pub fn cover_page(source: String) -> CardPage {
  CardPage(
    label: "Cover",
    source: source,
    layers: [],
    speed: 1.0,
    auto_spin: False,
  )
}

/// Cover (or any page) with source + imports + speed + spin snapshotted together.
pub fn page_with_canvas(
  label: String,
  source: String,
  layers: List(CardLayer),
  speed: Float,
  auto_spin: Bool,
) -> CardPage {
  CardPage(
    label: label,
    source: source,
    layers: layers,
    speed: speed,
    auto_spin: auto_spin,
  )
}

/// Next message-page label given the pages already on the card.
pub fn next_message_label(pages: List(CardPage)) -> String {
  let n = list.length(pages)
  case n {
    0 -> "Cover"
    _ -> "Message " <> int.to_string(n)
  }
}

/// Replace the page at `index` with updated canvas state (label kept).
pub fn set_page_canvas(
  pages: List(CardPage),
  index: Int,
  source: String,
  layers: List(CardLayer),
  speed: Float,
  auto_spin: Bool,
) -> List(CardPage) {
  list.index_map(pages, fn(page, i) {
    case i == index {
      True ->
        CardPage(
          label: page.label,
          source: source,
          layers: layers,
          speed: speed,
          auto_spin: auto_spin,
        )
      False -> page
    }
  })
}

/// Clamp `page_index` into range for `pages` (0 if empty).
pub fn clamp_index(pages: List(CardPage), page_index: Int) -> Int {
  let len = list.length(pages)
  case len {
    0 -> 0
    _ ->
      case page_index < 0 {
        True -> 0
        False ->
          case page_index >= len {
            True -> len - 1
            False -> page_index
          }
      }
  }
}

pub fn page_at(pages: List(CardPage), index: Int) -> Result(CardPage, Nil) {
  list.drop(pages, clamp_index(pages, index))
  |> list.first
}

/// Persist a draft card while the user is editing.
pub fn save_draft(card: Card) -> Nil {
  data.storage_set(data.card_key, encode_card(card))
}

pub fn load_draft() -> Result(Card, Nil) {
  use raw <- result.try(data.storage_get(data.card_key))
  decode_card(raw)
  |> result.replace_error(Nil)
}

/// Extract the `#card=` body from a location hash, or `""`.
pub fn hash_body(hash: String) -> String {
  let trimmed = string.trim(hash)
  case string.starts_with(trimmed, hash_prefix) {
    True -> string.drop_start(trimmed, string.length(hash_prefix))
    False ->
      case string.starts_with(trimmed, "card=") {
        True -> string.drop_start(trimmed, 5)
        False ->
          case string.starts_with(trimmed, "#card=") {
            True -> string.drop_start(trimmed, 6)
            False -> ""
          }
      }
  }
}

/// Classify a location hash as inline JSON, a remote short id, or nothing.
pub fn parse_hash_kind(hash: String) -> Result(HashKind, Nil) {
  case hash_body(hash) {
    "" -> Error(Nil)
    encoded -> {
      let text = data.uri_decode(encoded)
      case string.starts_with(string.trim(text), "{") {
        True ->
          decode_card(text)
          |> result.map(Inline)
          |> result.replace_error(Nil)
        False ->
          case string.trim(text) {
            "" -> Error(Nil)
            id -> Ok(Remote(id))
          }
      }
    }
  }
}

/// Parse a legacy inline `#card={…}` hash into a Card.
pub fn parse_hash(hash: String) -> Result(Card, Nil) {
  case parse_hash_kind(hash) {
    Ok(Inline(card)) -> Ok(card)
    _ -> Error(Nil)
  }
}

/// JSON payload uploaded for a short share link (page index reset to Cover).
pub fn share_payload(card: Card) -> String {
  encode_card(Card(..card, page_index: 0))
}

/// Constant-size share URL: base page + `#card=<id>`.
pub fn short_share_url(id: String) -> String {
  data.location_base() <> hash_prefix <> id
}

/// Decode card JSON from a hosted (or legacy) payload.
pub fn decode_payload(raw: String) -> Result(Card, Nil) {
  decode_card(raw)
  |> result.replace_error(Nil)
}

pub fn mailto_url(card: Card, share: String) -> String {
  let subject = case string.trim(card.title) {
    "" -> "A greeting card for you"
    title -> title
  }
  let body =
    "I made you a greeting card in Animator:\n\n" <> share <> "\n"
  "mailto:?subject="
  <> data.uri_encode(subject)
  <> "&body="
  <> data.uri_encode(body)
}

pub fn sms_url(share: String) -> String {
  "sms:?&body=" <> data.uri_encode("Greeting card: " <> share)
}

fn encode_card(card: Card) -> String {
  json.object([
    #("v", json.int(1)),
    #("title", json.string(card.title)),
    #("page", json.int(card.page_index)),
    #(
      "pages",
      json.array(card.pages, of: fn(page) {
        json.object([
          #("label", json.string(page.label)),
          #("source", json.string(page.source)),
          #("speed", json.float(page.speed)),
          #("auto_spin", json.bool(page.auto_spin)),
          #(
            "layers",
            json.array(page.layers, of: fn(layer) {
              json.object([
                #("id", json.string(layer.id)),
                #("name", json.string(layer.name)),
                #("source", json.string(layer.source)),
                #("x", json.int(layer.x)),
                #("y", json.int(layer.y)),
                #("size", json.int(layer.size)),
                #("rotation", json.int(layer.rotation)),
              ])
            }),
          ),
        ])
      }),
    ),
  ])
  |> json.to_string
}

fn decode_card(raw: String) -> Result(Card, json.DecodeError) {
  let layer_decoder = {
    use id <- decode.field("id", decode.string)
    use name <- decode.field("name", decode.string)
    use source <- decode.optional_field("source", "", decode.string)
    use x <- decode.field("x", decode.int)
    use y <- decode.field("y", decode.int)
    use size <- decode.field("size", decode.int)
    use rotation <- decode.field("rotation", decode.int)
    decode.success(CardLayer(
      id: id,
      name: name,
      source: source,
      x: x,
      y: y,
      size: size,
      rotation: rotation,
    ))
  }
  let page_decoder = {
    use label <- decode.field("label", decode.string)
    use source <- decode.field("source", decode.string)
    use layers <- decode.optional_field("layers", [], decode.list(layer_decoder))
    use speed <- decode.optional_field("speed", 1.0, decode.float)
    use auto_spin <- decode.optional_field("auto_spin", False, decode.bool)
    decode.success(
      CardPage(
        label: label,
        source: source,
        layers: layers,
        speed: speed,
        auto_spin: auto_spin,
      ),
    )
  }
  let card_decoder = {
    use title <- decode.field("title", decode.string)
    use pages <- decode.field("pages", decode.list(page_decoder))
    use page_index <- decode.optional_field("page", 0, decode.int)
    decode.success(Card(
      title: title,
      pages: pages,
      page_index: clamp_index(pages, page_index),
    ))
  }
  json.parse(raw, using: card_decoder)
}
