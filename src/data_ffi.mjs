// The browser features behind data.gleam.

import { Result$Ok, Result$Error } from "./gleam.mjs";

// localStorage can throw: when the browser blocks it for this site, or (on a
// write) when the site is out of space.
export function storageGet(key) {
  try {
    const value = globalThis.localStorage.getItem(key);
    return value === null ? Result$Error(undefined) : Result$Ok(value);
  } catch {
    return Result$Error(undefined);
  }
}

export function storageSet(key, value) {
  try {
    globalThis.localStorage.setItem(key, value);
  } catch (error) {
    console.error(`Couldn't save: ${error.message}`);
  }
}

// Ask the user to name a new drawing; "" (empty string) means they cancelled.
export function promptDrawingName() {
  const name = window.prompt("Name for the new drawing:");
  return name === null ? "" : name;
}

// ── Shareable greeting-card helpers (URL hash + clipboard) ───────────────────

export function locationHref() {
  try {
    return String(globalThis.location?.href ?? "");
  } catch {
    return "";
  }
}

/** Origin + path + search, with no hash — base for share links. */
export function locationBase() {
  try {
    const loc = globalThis.location;
    if (!loc) return "";
    return `${loc.origin}${loc.pathname}${loc.search}`;
  } catch {
    return "";
  }
}

/** Raw location.hash including a leading "#", or "". */
export function getHash() {
  try {
    return String(globalThis.location?.hash ?? "");
  } catch {
    return "";
  }
}

export function setHash(hash) {
  try {
    const next = String(hash ?? "");
    if (globalThis.history?.replaceState) {
      const url = `${locationBase()}${next}`;
      globalThis.history.replaceState(null, "", url);
    } else if (globalThis.location) {
      globalThis.location.hash = next.startsWith("#") ? next.slice(1) : next;
    }
  } catch (error) {
    console.error(`Couldn't set URL hash: ${error.message}`);
  }
}

export function uriEncode(text) {
  try {
    return encodeURIComponent(String(text ?? ""));
  } catch {
    return "";
  }
}

export function uriDecode(text) {
  try {
    return decodeURIComponent(String(text ?? ""));
  } catch {
    return "";
  }
}

/** Copy text to the clipboard. Returns true on success. */
export function copyText(text) {
  try {
    const value = String(text ?? "");
    if (globalThis.navigator?.clipboard?.writeText) {
      // Fire-and-forget; Gleam treats this as sync Bool for UI feedback.
      globalThis.navigator.clipboard.writeText(value);
      return true;
    }
    const area = globalThis.document?.createElement?.("textarea");
    if (!area || !globalThis.document?.body) return false;
    area.value = value;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.left = "-9999px";
    globalThis.document.body.appendChild(area);
    area.select();
    const ok = globalThis.document.execCommand("copy");
    globalThis.document.body.removeChild(area);
    return !!ok;
  } catch (error) {
    console.error(`Couldn't copy: ${error.message}`);
    return false;
  }
}

/** Open a URL (mailto:, sms:, https:…) in a new tab/window when possible. */
export function openUrl(url) {
  try {
    const href = String(url ?? "");
    if (!href) return;
    globalThis.open?.(href, "_blank", "noopener,noreferrer");
  } catch (error) {
    console.error(`Couldn't open URL: ${error.message}`);
  }
}

// ── Short-ID card hosting (dpaste.com; CORS OK for localhost + GitHub Pages) ─

const dpasteApi = "https://dpaste.com/api/v2/";

/** Pull a paste id from a dpaste URL or bare id string. */
function pasteIdFromUrl(loc) {
  const raw = String(loc ?? "").trim();
  if (!raw) return "";
  // https://dpaste.com/ABC123 or ABC123.txt → ABC123
  const parts = raw.replace(/\/+$/, "").split("/");
  let id = parts[parts.length - 1] || "";
  if (id.endsWith(".txt")) id = id.slice(0, -4);
  return id;
}

/**
 * Upload card JSON; on success calls onOk(id), else onErr(message).
 * Gleam passes function callbacks from an effect.
 */
export function uploadCardJson(jsonText, onOk, onErr) {
  const ok = typeof onOk === "function" ? onOk : () => {};
  const err = typeof onErr === "function" ? onErr : () => {};
  const body = String(jsonText ?? "");
  if (!body) {
    err("Nothing to upload");
    return;
  }
  if (!globalThis.fetch) {
    err("Sharing needs a browser with fetch()");
    return;
  }
  const form = new FormData();
  form.append("content", body);
  form.append("syntax", "json");
  form.append("expiry_days", "365");
  globalThis
    .fetch(dpasteApi, {
      method: "POST",
      body: form,
    })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Upload failed (${response.status})`);
      }
      const loc =
        response.headers.get("Location") ||
        response.headers.get("location") ||
        (await response.text());
      const id = pasteIdFromUrl(loc);
      if (!id) {
        throw new Error("Upload succeeded but no share id was returned");
      }
      ok(id);
    })
    .catch((error) => {
      err(String(error?.message ?? error ?? "Upload failed"));
    });
}

/**
 * Fetch card JSON by short id; on success calls onOk(jsonText), else onErr.
 */
export function fetchCardJson(id, onOk, onErr) {
  const ok = typeof onOk === "function" ? onOk : () => {};
  const err = typeof onErr === "function" ? onErr : () => {};
  const pasteId = pasteIdFromUrl(id);
  if (!pasteId) {
    err("Missing share id");
    return;
  }
  if (!globalThis.fetch) {
    err("Opening a shared card needs a browser with fetch()");
    return;
  }
  globalThis
    .fetch(`https://dpaste.com/${encodeURIComponent(pasteId)}.txt`, {
      method: "GET",
    })
    .then(async (response) => {
      if (!response.ok) {
        throw new Error(`Couldn't load card (${response.status})`);
      }
      const text = await response.text();
      if (!text) {
        throw new Error("Shared card was empty");
      }
      ok(text);
    })
    .catch((error) => {
      err(String(error?.message ?? error ?? "Couldn't load card"));
    });
}
