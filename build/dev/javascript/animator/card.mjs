//# sourceMappingURL=card.mjs.map
import * as $json from "../gleam_json/gleam/json.mjs";
import * as $decode from "../gleam_stdlib/gleam/dynamic/decode.mjs";
import * as $int from "../gleam_stdlib/gleam/int.mjs";
import * as $list from "../gleam_stdlib/gleam/list.mjs";
import * as $result from "../gleam_stdlib/gleam/result.mjs";
import * as $string from "../gleam_stdlib/gleam/string.mjs";
import * as $data from "./data.mjs";
import {
  Ok,
  Error,
  List$Empty$const as $List$Empty$const,
  prepend as listPrepend,
  CustomType as $CustomType,
} from "./gleam.mjs";

export class CardLayer extends $CustomType {
  constructor(id, name, source, x, y, size, rotation) {
    super();
    this.id = id;
    this.name = name;
    this.source = source;
    this.x = x;
    this.y = y;
    this.size = size;
    this.rotation = rotation;
  }
}
export const CardLayer$CardLayer = (id, name, source, x, y, size, rotation) =>
  new CardLayer(id, name, source, x, y, size, rotation);
export const CardLayer$isCardLayer = (value) => value instanceof CardLayer;
export const CardLayer$CardLayer$id = (value) => value.id;
export const CardLayer$CardLayer$0 = (value) => value.id;
export const CardLayer$CardLayer$name = (value) => value.name;
export const CardLayer$CardLayer$1 = (value) => value.name;
export const CardLayer$CardLayer$source = (value) => value.source;
export const CardLayer$CardLayer$2 = (value) => value.source;
export const CardLayer$CardLayer$x = (value) => value.x;
export const CardLayer$CardLayer$3 = (value) => value.x;
export const CardLayer$CardLayer$y = (value) => value.y;
export const CardLayer$CardLayer$4 = (value) => value.y;
export const CardLayer$CardLayer$size = (value) => value.size;
export const CardLayer$CardLayer$5 = (value) => value.size;
export const CardLayer$CardLayer$rotation = (value) => value.rotation;
export const CardLayer$CardLayer$6 = (value) => value.rotation;

export class CardPage extends $CustomType {
  constructor(label, source, layers, speed, auto_spin) {
    super();
    this.label = label;
    this.source = source;
    this.layers = layers;
    this.speed = speed;
    this.auto_spin = auto_spin;
  }
}
export const CardPage$CardPage = (label, source, layers, speed, auto_spin) =>
  new CardPage(label, source, layers, speed, auto_spin);
export const CardPage$isCardPage = (value) => value instanceof CardPage;
export const CardPage$CardPage$label = (value) => value.label;
export const CardPage$CardPage$0 = (value) => value.label;
export const CardPage$CardPage$source = (value) => value.source;
export const CardPage$CardPage$1 = (value) => value.source;
export const CardPage$CardPage$layers = (value) => value.layers;
export const CardPage$CardPage$2 = (value) => value.layers;
export const CardPage$CardPage$speed = (value) => value.speed;
export const CardPage$CardPage$3 = (value) => value.speed;
export const CardPage$CardPage$auto_spin = (value) => value.auto_spin;
export const CardPage$CardPage$4 = (value) => value.auto_spin;

export class Card extends $CustomType {
  constructor(title, pages, page_index) {
    super();
    this.title = title;
    this.pages = pages;
    this.page_index = page_index;
  }
}
export const Card$Card = (title, pages, page_index) =>
  new Card(title, pages, page_index);
export const Card$isCard = (value) => value instanceof Card;
export const Card$Card$title = (value) => value.title;
export const Card$Card$0 = (value) => value.title;
export const Card$Card$pages = (value) => value.pages;
export const Card$Card$1 = (value) => value.pages;
export const Card$Card$page_index = (value) => value.page_index;
export const Card$Card$2 = (value) => value.page_index;

export class Inline extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const HashKind$Inline = ($0) => new Inline($0);
export const HashKind$isInline = (value) => value instanceof Inline;
export const HashKind$Inline$0 = (value) => value[0];

export class Remote extends $CustomType {
  constructor($0) {
    super();
    this[0] = $0;
  }
}
export const HashKind$Remote = ($0) => new Remote($0);
export const HashKind$isRemote = (value) => value instanceof Remote;
export const HashKind$Remote$0 = (value) => value[0];

/**
 * Prefix inside `location.hash` for share links (`#card=…`).
 */
export const hash_prefix = "#card=";

export function empty_card() {
  return new Card("", $List$Empty$const, 0);
}

/**
 * Build a cover page from the current editor source (no imports yet).
 */
export function cover_page(source) {
  return new CardPage("Cover", source, $List$Empty$const, 1.0, false);
}

/**
 * Cover (or any page) with source + imports + speed + spin snapshotted together.
 */
export function page_with_canvas(label, source, layers, speed, auto_spin) {
  return new CardPage(label, source, layers, speed, auto_spin);
}

/**
 * Next message-page label given the pages already on the card.
 */
export function next_message_label(pages) {
  let n = $list.length(pages);
  if (n === 0) {
    return "Cover";
  } else {
    return "Message " + $int.to_string(n);
  }
}

/**
 * Replace the page at `index` with updated canvas state (label kept).
 */
export function set_page_canvas(pages, index, source, layers, speed, auto_spin) {
  return $list.index_map(
    pages,
    (page, i) => {
      let $ = i === index;
      if ($) {
        return new CardPage(page.label, source, layers, speed, auto_spin);
      } else {
        return page;
      }
    },
  );
}

/**
 * Clamp `page_index` into range for `pages` (0 if empty).
 */
export function clamp_index(pages, page_index) {
  let len = $list.length(pages);
  if (len === 0) {
    return len;
  } else {
    let $ = page_index < 0;
    if ($) {
      return 0;
    } else {
      let $1 = page_index >= len;
      if ($1) {
        return len - 1;
      } else {
        return page_index;
      }
    }
  }
}

export function page_at(pages, index) {
  let _pipe = $list.drop(pages, clamp_index(pages, index));
  return $list.first(_pipe);
}

function encode_card(card) {
  let _pipe = $json.object(
    listPrepend(
      ["v", $json.int(1)],
      listPrepend(
        ["title", $json.string(card.title)],
        listPrepend(
          ["page", $json.int(card.page_index)],
          listPrepend(
            [
              "pages",
              $json.array(
                card.pages,
                (page) => {
                  return $json.object(
                    listPrepend(
                      ["label", $json.string(page.label)],
                      listPrepend(
                        ["source", $json.string(page.source)],
                        listPrepend(
                          ["speed", $json.float(page.speed)],
                          listPrepend(
                            ["auto_spin", $json.bool(page.auto_spin)],
                            listPrepend(
                              [
                                "layers",
                                $json.array(
                                  page.layers,
                                  (layer) => {
                                    return $json.object(
                                      listPrepend(
                                        ["id", $json.string(layer.id)],
                                        listPrepend(
                                          ["name", $json.string(layer.name)],
                                          listPrepend(
                                            [
                                              "source",
                                              $json.string(layer.source),
                                            ],
                                            listPrepend(
                                              ["x", $json.int(layer.x)],
                                              listPrepend(
                                                ["y", $json.int(layer.y)],
                                                listPrepend(
                                                  [
                                                    "size",
                                                    $json.int(layer.size),
                                                  ],
                                                  listPrepend(
                                                    [
                                                      "rotation",
                                                      $json.int(layer.rotation),
                                                    ],
                                                    $List$Empty$const,
                                                  ),
                                                ),
                                              ),
                                            ),
                                          ),
                                        ),
                                      ),
                                    );
                                  },
                                ),
                              ],
                              $List$Empty$const,
                            ),
                          ),
                        ),
                      ),
                    ),
                  );
                },
              ),
            ],
            $List$Empty$const,
          ),
        ),
      ),
    ),
  );
  return $json.to_string(_pipe);
}

/**
 * Persist a draft card while the user is editing.
 */
export function save_draft(card) {
  return $data.storage_set($data.card_key, encode_card(card));
}

function decode_card(raw) {
  let layer_decoder = $decode.field(
    "id",
    $decode.string,
    (id) => {
      return $decode.field(
        "name",
        $decode.string,
        (name) => {
          return $decode.optional_field(
            "source",
            "",
            $decode.string,
            (source) => {
              return $decode.field(
                "x",
                $decode.int,
                (x) => {
                  return $decode.field(
                    "y",
                    $decode.int,
                    (y) => {
                      return $decode.field(
                        "size",
                        $decode.int,
                        (size) => {
                          return $decode.field(
                            "rotation",
                            $decode.int,
                            (rotation) => {
                              return $decode.success(
                                new CardLayer(
                                  id,
                                  name,
                                  source,
                                  x,
                                  y,
                                  size,
                                  rotation,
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
        },
      );
    },
  );
  let page_decoder = $decode.field(
    "label",
    $decode.string,
    (label) => {
      return $decode.field(
        "source",
        $decode.string,
        (source) => {
          return $decode.optional_field(
            "layers",
            $List$Empty$const,
            $decode.list(layer_decoder),
            (layers) => {
              return $decode.optional_field(
                "speed",
                1.0,
                $decode.float,
                (speed) => {
                  return $decode.optional_field(
                    "auto_spin",
                    false,
                    $decode.bool,
                    (auto_spin) => {
                      return $decode.success(
                        new CardPage(label, source, layers, speed, auto_spin),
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
  let card_decoder = $decode.field(
    "title",
    $decode.string,
    (title) => {
      return $decode.field(
        "pages",
        $decode.list(page_decoder),
        (pages) => {
          return $decode.optional_field(
            "page",
            0,
            $decode.int,
            (page_index) => {
              return $decode.success(
                new Card(title, pages, clamp_index(pages, page_index)),
              );
            },
          );
        },
      );
    },
  );
  return $json.parse(raw, card_decoder);
}

export function load_draft() {
  return $result.try$(
    $data.storage_get($data.card_key),
    (raw) => {
      let _pipe = decode_card(raw);
      return $result.replace_error(_pipe, undefined);
    },
  );
}

/**
 * Extract the `#card=` body from a location hash, or `""`.
 */
export function hash_body(hash) {
  let trimmed = $string.trim(hash);
  let $ = $string.starts_with(trimmed, hash_prefix);
  if ($) {
    return $string.drop_start(trimmed, $string.length(hash_prefix));
  } else {
    let $1 = $string.starts_with(trimmed, "card=");
    if ($1) {
      return $string.drop_start(trimmed, 5);
    } else {
      let $2 = $string.starts_with(trimmed, "#card=");
      if ($2) {
        return $string.drop_start(trimmed, 6);
      } else {
        return "";
      }
    }
  }
}

/**
 * Classify a location hash as inline JSON, a remote short id, or nothing.
 */
export function parse_hash_kind(hash) {
  let $ = hash_body(hash);
  if ($ === "") {
    return new Error(undefined);
  } else {
    let encoded = $;
    let text = $data.uri_decode(encoded);
    let $1 = $string.starts_with($string.trim(text), "{");
    if ($1) {
      let _pipe = decode_card(text);
      let _pipe$1 = $result.map(_pipe, (var0) => { return new Inline(var0); });
      return $result.replace_error(_pipe$1, undefined);
    } else {
      let $2 = $string.trim(text);
      if ($2 === "") {
        return new Error(undefined);
      } else {
        let id = $2;
        return new Ok(new Remote(id));
      }
    }
  }
}

/**
 * Parse a legacy inline `#card={…}` hash into a Card.
 */
export function parse_hash(hash) {
  let $ = parse_hash_kind(hash);
  if ($ instanceof Ok) {
    let $1 = $[0];
    if ($1 instanceof Inline) {
      let card = $1[0];
      return new Ok(card);
    } else {
      return new Error(undefined);
    }
  } else {
    return new Error(undefined);
  }
}

/**
 * JSON payload uploaded for a short share link (page index reset to Cover).
 */
export function share_payload(card) {
  return encode_card(new Card(card.title, card.pages, 0));
}

/**
 * Constant-size share URL: base page + `#card=<id>`.
 */
export function short_share_url(id) {
  return ($data.location_base() + hash_prefix) + id;
}

/**
 * Decode card JSON from a hosted (or legacy) payload.
 */
export function decode_payload(raw) {
  let _pipe = decode_card(raw);
  return $result.replace_error(_pipe, undefined);
}

export function mailto_url(card, share) {
  let _block;
  let $ = $string.trim(card.title);
  if ($ === "") {
    _block = "A greeting card for you";
  } else {
    _block = $;
  }
  let subject = _block;
  let body = ("I made you a greeting card in Animator:\n\n" + share) + "\n";
  return (("mailto:?subject=" + $data.uri_encode(subject)) + "&body=") + $data.uri_encode(
    body,
  );
}

export function sms_url(share) {
  return "sms:?&body=" + $data.uri_encode("Greeting card: " + share);
}
