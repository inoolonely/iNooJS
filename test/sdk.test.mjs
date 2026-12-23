import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import {
  ALL_ENABLES,
  LIGHT_ENABLES,
  generateProfile,
  buildHeaders,
  buildUserAgentMetadata,
  buildInitScript,
  playwright as pwAdapter,
  patchright as prAdapter,
  puppeteer as ppAdapter,
  logoPath,
} from "../index.js";

console.log("1. Testing logoPath...");
assert.equal(fs.existsSync(logoPath), true, "icon/logo.png should exist");

console.log("2. Testing generateProfile across platforms & browsers...");
const platforms = ["windows", "android"];
const browsers = ["chrome", "edge"];

for (const platform of platforms) {
  for (const browser of browsers) {
    const profile = generateProfile({ platform, browser, seed: 42 });
    assert.equal(profile.preset, "light");
    assert.ok(profile.userAgent, `${platform}/${browser} should have userAgent`);
    assert.ok(profile.viewport?.width > 0, `${platform}/${browser} should have viewport.width`);
    assert.ok(profile.viewport?.height > 0, `${platform}/${browser} should have viewport.height`);
    assert.ok(profile.factors?.webglParams > 0, "factors.webglParams should be set");
    for (const key of ALL_ENABLES) {
      assert.equal(
        profile.enables[key],
        LIGHT_ENABLES.includes(key),
        `light preset enables.${key} mismatch`,
      );
    }
  }
}

const fullProfile = generateProfile({ platform: "windows", browser: "chrome", preset: "full", seed: 42 });
assert.equal(fullProfile.preset, "full");
for (const key of ALL_ENABLES) {
  assert.equal(fullProfile.enables[key], true, `full preset enables.${key} should be true`);
}

const p1 = generateProfile({ platform: "windows", browser: "chrome", seed: 777 });
const p2 = generateProfile({ platform: "windows", browser: "chrome", seed: 777 });
assert.equal(p1.userAgent, p2.userAgent, "Deterministic seed should produce identical userAgent");
assert.equal(
  p1.webglInfo.UNMASKED_RENDERER_WEBGL,
  p2.webglInfo.UNMASKED_RENDERER_WEBGL,
  "Deterministic seed should produce identical GPU",
);

console.log("3. Testing buildHeaders & buildUserAgentMetadata...");
const chromeWin = generateProfile({ platform: "windows", browser: "chrome", seed: 101 });
const chromeHeaders = buildHeaders(chromeWin);
assert.ok(chromeHeaders["User-Agent"]);
assert.ok(chromeHeaders["Sec-Ch-Ua"]);
assert.equal(chromeHeaders["Sec-Ch-Ua-Platform"], '"Windows"');
const chromeMeta = buildUserAgentMetadata(chromeWin);
assert.equal(chromeMeta.platform, "Windows");
assert.ok(Array.isArray(chromeMeta.brands) && chromeMeta.brands.length === 3);

const edgeWin = generateProfile({ platform: "windows", browser: "edge", seed: 101 });
assert.ok(edgeWin.userAgent.includes("Edg/"));
assert.ok(buildHeaders(edgeWin)["Sec-Ch-Ua"].includes("Microsoft Edge"));

const androidChrome = generateProfile({ platform: "android", browser: "chrome", seed: 101 });
assert.equal(androidChrome.deviceType, "mobile");
assert.ok(androidChrome.userAgent.includes("Android"));
assert.equal(buildHeaders(androidChrome)["Sec-Ch-Ua-Platform"], '"Android"');
assert.equal(buildHeaders(androidChrome)["Sec-Ch-Ua-Mobile"], "?1");

const fallback = generateProfile({ platform: "macos", browser: "firefox", seed: 101 });
assert.equal(fallback.os, "windows");
assert.equal(fallback.deviceType, "desktop");
assert.ok(fallback.userAgent.includes("Chrome/"));

console.log("4. Testing buildInitScript in Node vm browser mock...");
function runInMockBrowser(profile) {
  class EventTarget {
    addEventListener() {}
    removeEventListener() {}
    dispatchEvent() { return true; }
  }
  class Node extends EventTarget {
    appendChild(child) { return child; }
  }
  class Element extends Node {
    getClientRects() {
      return [{ top: 10, bottom: 30, left: 10, right: 110, x: 10, y: 10, width: 100, height: 20, toJSON() { return this; } }];
    }
    getBoundingClientRect() {
      return { top: 10, bottom: 30, left: 10, right: 110, x: 10, y: 10, width: 100, height: 20, toJSON() { return this; } };
    }
  }
  Object.defineProperty(Element.prototype, "innerHTML", { get() { return ""; }, set() {}, configurable: true });
  Object.defineProperty(Element.prototype, "outerHTML", { get() { return ""; }, set() {}, configurable: true });
  class HTMLIFrameElement extends Element {
    get contentWindow() { return null; }
    get contentDocument() { return null; }
    get src() { return ""; }
    set src(v) {}
  }
  class Document extends Node {
    get visibilityState() { return "visible"; }
    get hidden() { return false; }
    getElementById() { return null; }
    getElementsByClassName() { return []; }
    getElementsByName() { return []; }
    getElementsByTagName() { return []; }
    getElementsByTagNameNS() { return []; }
    createElement(tag) {
      return tag === "iframe" ? new HTMLIFrameElement() : new Element();
    }
  }
  class DOMRect {
    constructor(x = 0, y = 0, width = 0, height = 0) {
      this.x = x; this.y = y; this.width = width; this.height = height;
      this.top = y; this.left = x; this.bottom = y + height; this.right = x + width;
    }
    static fromRect(r) { return new DOMRect(r.x, r.y, r.width, r.height); }
  }
  class DOMRectList {}
  class NavigatorUAData {
    get brands() { return []; }
    get mobile() { return false; }
    get platform() { return "Windows"; }
    async getHighEntropyValues() {
      return { brands: [], mobile: false, platform: "Windows", architecture: "x86", bitness: "64", model: "", platformVersion: "15.0.0", uaFullVersion: "136.0.0.0", fullVersionList: [] };
    }
    toJSON() { return { brands: this.brands, mobile: this.mobile, platform: this.platform }; }
  }
  const uaData = new NavigatorUAData();
  class Navigator {
    get userAgent() { return "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/136.0.0.0 Safari/537.36"; }
    get appVersion() { return "5.0"; }
    get vendor() { return "Google Inc."; }
    get platform() { return "Win32"; }
    get language() { return "en-US"; }
    get languages() { return ["en-US"]; }
    get hardwareConcurrency() { return 4; }
    get deviceMemory() { return 4; }
    get webdriver() { return true; }
    get userAgentData() { return uaData; }
    get plugins() { return []; }
  }
  class Screen {
    get width() { return 1920; }
    get height() { return 1080; }
    get availWidth() { return 1920; }
    get availHeight() { return 1040; }
    get colorDepth() { return 24; }
    get pixelDepth() { return 24; }
  }
  class WebGLRenderingContext {
    getExtension(name) {
      return name === "WEBGL_debug_renderer_info"
        ? { UNMASKED_VENDOR_WEBGL: 37445, UNMASKED_RENDERER_WEBGL: 37446 }
        : null;
    }
    getParameter(p) {
      if (p === 37445) return "OrigVendor";
      if (p === 37446) return "OrigRenderer";
      return null;
    }
    getError() { return 0; }
    shaderSource() {}
  }
  class WebGL2RenderingContext extends WebGLRenderingContext {}
  class Worker {}
  class SharedWorker {}
  class Plugin {}
  function Window() {}
  const win = {};
  Object.setPrototypeOf(win, Window.prototype);
  Object.assign(win, {
    window: win,
    self: win,
    top: win,
    globalThis: win,
    length: 0,
    location: { href: "https://example.com/", hostname: "example.com" },
    navigator: new Navigator(),
    screen: new Screen(),
    document: new Document(),
    devicePixelRatio: 1,
    outerWidth: 1920,
    outerHeight: 1080,
    innerWidth: 1920,
    innerHeight: 960,
    screenX: 0,
    screenLeft: 0,
    originAgentCluster: false,
    EventTarget,
    MessageEvent: class MessageEvent {},
    Node,
    Element,
    Document,
    DocumentFragment: class DocumentFragment {},
    HTMLIFrameElement,
    DOMRect,
    DOMRectList,
    Navigator,
    NavigatorUAData,
    Screen,
    WebGLRenderingContext,
    WebGL2RenderingContext,
    Worker,
    SharedWorker,
    Plugin,
    URL,
    Blob,
    JSON,
    Object,
    Array,
    Number,
    String,
    Date,
    Intl,
    Function,
    Reflect,
    Proxy,
    Symbol,
    WeakMap,
    WeakSet,
    Set,
    Map,
    Error,
    TypeError,
    RegExp,
    Math,
    console: { log() {}, debug() {}, clear() {}, warn() {}, error() {} },
    matchMedia: (q) => ({ matches: q.includes("fine"), media: q }),
    performance: { getEntriesByType: () => [] },
    sessionStorage: { getItem: () => null, setItem() {} },
    localStorage: { getItem: () => null, setItem() {} },
    setInterval: () => 1,
  });

  const ctx = vm.createContext(win);
  const script = buildInitScript(profile);
  vm.runInContext(script, ctx);

  assert.equal(win.navigator.userAgent, profile.userAgent);
  assert.equal(win.navigator.webdriver, false);
  assert.equal(win.navigator.hardwareConcurrency, profile.processors);
  assert.equal(win.navigator.userAgentData.toJSON().platform, profile.platform);
  assert.equal(win.Intl.DateTimeFormat().resolvedOptions().timeZone, profile.timezone);
  const gl = new win.WebGLRenderingContext();
  assert.equal(gl.getParameter(37446), profile.webglInfo.UNMASKED_RENDERER_WEBGL);
  const rect = new win.Element().getBoundingClientRect();
  if (profile.enables.clientRect) {
    assert.notEqual(rect.left, 10, "full preset clientRect should apply sub-pixel offset");
  } else {
    assert.equal(rect.left, 10, "light preset should not alter getBoundingClientRect");
  }
}

runInMockBrowser(chromeWin);
runInMockBrowser(fullProfile);

console.log("5. Testing Playwright, Patchright, and Puppeteer adapters...");
const pwCalls = [];
const mockBrowser = {
  async newContext(opts) {
    pwCalls.push({ type: "newContext", opts });
    return {
      async addInitScript(script) {
        pwCalls.push({ type: "addInitScript", length: script.length });
      },
    };
  },
};
await pwAdapter.createContext(mockBrowser, chromeWin);
assert.equal(pwCalls[0].type, "newContext");
assert.equal(pwCalls[0].opts.userAgent, chromeWin.userAgent);
assert.equal(pwCalls[1].type, "addInitScript");
assert.ok(pwCalls[1].length > 10000);

const prCalls = [];
const mockPrChromium = {
  async launchPersistentContext(dir, opts) {
    prCalls.push({ dir, opts });
    return {
      async addInitScript(script) {
        prCalls.push({ addInitScript: script.length });
      },
    };
  },
};
await prAdapter.createPersistentContext(mockPrChromium, "./tmp-dir", chromeWin);
assert.equal(prCalls[0].dir, "./tmp-dir");
assert.ok(prCalls[1].addInitScript > 10000);

const ppCalls = [];
const mockPage = {
  async setViewport(vp) { ppCalls.push({ type: "setViewport", vp }); },
  async setExtraHTTPHeaders(h) { ppCalls.push({ type: "setExtraHTTPHeaders", h }); },
  async createCDPSession() {
    return {
      async send(method, params) { ppCalls.push({ type: "cdp", method, params }); },
    };
  },
  async evaluateOnNewDocument(script) { ppCalls.push({ type: "evaluateOnNewDocument", length: script.length }); },
};
await ppAdapter.applyToPage(mockPage, chromeWin);
assert.ok(ppCalls.some((c) => c.type === "setViewport"));
assert.ok(ppCalls.some((c) => c.type === "cdp" && c.method === "Emulation.setUserAgentOverride"));
assert.ok(ppCalls.some((c) => c.type === "evaluateOnNewDocument" && c.length > 10000));

console.log("ALL SDK TESTS PASSED!");
