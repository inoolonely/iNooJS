import fs from "node:fs";

let cachedWindowJs = null;

export function getWindowJsSource() {
  if (cachedWindowJs === null) {
    cachedWindowJs = fs.readFileSync(new URL("../window.js", import.meta.url), "utf8");
  }
  return cachedWindowJs;
}

export function buildInitScript(profile, options = {}) {
  if (!profile || typeof profile !== "object") {
    throw new TypeError("buildInitScript requires a valid profile object");
  }
  const effectiveProfile = options.enables
    ? { ...profile, enables: { ...(profile.enables || {}), ...options.enables } }
    : profile;
  const serializedProfile = JSON.stringify(effectiveProfile);
  const windowJs = getWindowJsSource();

  return `
;(function() {
  if (typeof self === "undefined") return;
  var guardSym = Symbol.for("__iNooJS_sdk_injected__");
  if (self[guardSym]) return;
  self[guardSym] = true;

  function hashcode(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) {
      h = (h << 5) - h + str.charCodeAt(i);
      h |= 0;
    }
    return h;
  }
  function mkRand(seed) {
    var s = (seed | 0) || Math.imul((seed * 1e4) | 0, 1);
    return function() {
      var t = (s += 1831565813);
      t = Math.imul(t ^ (t >>> 15), 1 | t);
      t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function makeKeyId(key) {
    var d = new Date();
    var ts = d.getFullYear() + ":" + d.getMonth() + ":" + d.getDate();
    var rand = mkRand(hashcode(key + ts));
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var out = "";
    for (var i = 0; i < 32; i++) {
      var idx = Math.abs((rand() * chars.length * 1e6) | 0) % chars.length;
      out += chars.charAt(idx);
    }
    return out;
  }

  var scopeBrowserKey = makeKeyId("SCOPE_BROWSER");
  var scopeCheaterKey = makeKeyId("SCOPE_CHEATER");
  self[Symbol.for(scopeBrowserKey)] = ${serializedProfile};

  var __iNooJS_windowJsBundle = function() {
${windowJs}
  };
  var __iNooJS_windowJsSource = "(" + __iNooJS_windowJsBundle.toString() + ")();";
  __iNooJS_windowJsBundle();

  var cheat = self[Symbol.for(scopeCheaterKey)];
  if (cheat && typeof cheat.run === "function") {
    cheat.run();
  }
})();
`;
}
