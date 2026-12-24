import fs from "node:fs";
import crypto from "node:crypto";

function loadJson(relativePath) {
  return JSON.parse(fs.readFileSync(new URL(relativePath, import.meta.url), "utf8"));
}

export const DATASETS = {
  devices: loadJson("../devices.json"),
  gpus: loadJson("../gpus.json"),
  webglInfos: loadJson("../webglInfos.json"),
  languages: loadJson("../languages.json"),
  regions: loadJson("../regions.json"),
  defaultConfig: loadJson("../defaultConfig.json"),
};

export const ALL_ENABLES = [
  "iframe",
  "native",
  "worker",
  "feature",
  "navigator",
  "location",
  "plugin",
  "screen",
  "media",
  "humanLike",
  "driver",
  "clientRect",
  "date",
  "audio",
  "canvas",
  "webglParams",
  "webglRender",
  "fonts",
  "webgpu",
  "webrtc",
  "voice",
  "env",
  "trace",
];

export const LIGHT_ENABLES = [
  "native",
  "navigator",
  "screen",
  "webglParams",
  "webgpu",
  "date",
  "media",
  "humanLike",
  "location",
  "env",
];

export const PLATFORM_DEFINITIONS = {
  windows: { label: "Windows", deviceTypes: ["desktop"], os: "windows" },
  android: { label: "Android", deviceTypes: ["mobile"], os: "android" },
};

const MEMORY_CAPACITY_OPTIONS = [4, 8];
const PROCESSOR_CORE_OPTIONS = [6, 8, 10, 12, 16];

const DESKTOP_VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 1536, height: 864 },
  { width: 1440, height: 900 },
  { width: 1366, height: 768 },
  { width: 2560, height: 1440 },
];

const MOBILE_VIEWPORTS = [
  { width: 390, height: 844 },
  { width: 412, height: 915 },
  { width: 393, height: 852 },
  { width: 430, height: 932 },
];

export const CHROMIUM_VERSIONS = {
  125: { minor: 0, build: 6422, patch: 60 },
  126: { minor: 0, build: 6478, patch: 107 },
  127: { minor: 0, build: 6533, patch: 119 },
  128: { minor: 0, build: 6613, patch: 84 },
  129: { minor: 0, build: 6668, patch: 58 },
  130: { minor: 0, build: 6723, patch: 91 },
  131: { minor: 0, build: 6778, patch: 127 },
  132: { minor: 0, build: 6834, patch: 112 },
  133: { minor: 0, build: 6943, patch: 120 },
  134: { minor: 0, build: 6998, patch: 116 },
  135: { minor: 0, build: 7049, patch: 98 },
  136: { minor: 0, build: 7103, patch: 116 },
  137: { minor: 0, build: 7151, patch: 90 },
  138: { minor: 0, build: 7204, patch: 63 },
  139: { minor: 0, build: 7258, patch: 80 },
  140: { minor: 0, build: 7294, patch: 55 },
  141: { minor: 0, build: 7328, patch: 82 },
  142: { minor: 0, build: 7360, patch: 42 },
  143: { minor: 0, build: 7395, patch: 60 },
  144: { minor: 0, build: 7432, patch: 75 },
  145: { minor: 0, build: 7470, patch: 33 },
  146: { minor: 0, build: 7503, patch: 88 },
  147: { minor: 0, build: 7536, patch: 45 },
  148: { minor: 0, build: 7560, patch: 71 },
  149: { minor: 0, build: 7600, patch: 92 },
  150: { minor: 0, build: 7640, patch: 38 },
  151: { minor: 0, build: 7680, patch: 44 },
  152: { minor: 0, build: 7720, patch: 52 },
  153: { minor: 0, build: 7760, patch: 36 },
  154: { minor: 0, build: 7800, patch: 64 },
  155: { minor: 0, build: 7840, patch: 48 },
  156: { minor: 0, build: 7880, patch: 72 },
  157: { minor: 0, build: 7920, patch: 41 },
  158: { minor: 0, build: 7960, patch: 59 },
  159: { minor: 0, build: 8000, patch: 35 },
  160: { minor: 0, build: 8179, patch: 0 },
  161: { minor: 0, build: 8219, patch: 4 },
};

const FACTOR_SEED_ROTATIONS = {
  canvas: 0x9e3779b9,
  webgl: 0x6c62272e,
  webglParams: 0x2f6e2b1d,
  fonts: 0x811c9dc5,
  audio: 0xb7e15163,
  webgpu: 0x517cc1b7,
  voice: 0xd8163841,
  plugins: 0xa9dc0843,
  clientRect: 0xc4ceb9fe,
};

export function hashcode(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i);
    h = (h << 5) - h + c;
    h |= 0;
  }
  return h;
}

export function isAuto(v) {
  return v === "auto" || v === "dynamic" || v === "-1" || v === -1;
}

export function mkRand(seed = 0) {
  let s = seed | 0 || Math.imul((seed * 1e4) | 0, 1);
  return function () {
    let t = (s += 1831565813);
    t = Math.imul(t ^ (t >>> 15), 1 | t);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  constructor(seed = 0) {
    this.setSeed(seed);
  }
  setSeed(seed = 0) {
    this._seed = seed | 0 || Math.imul((seed * 1e4) | 0, 1);
    this.rand = mkRand(this._seed);
  }
  int(lo, hi) {
    return (Math.abs((this.rand() * (hi - lo) * 1e6) | 0) % (hi - lo)) + lo;
  }
  item(arr = []) {
    return arr[this.int(0, arr.length)];
  }
  str(len = 16, charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789") {
    let s = "";
    for (let i = 0; i < len; i++) s += charset.charAt(this.int(0, charset.length));
    return s;
  }
}

export function makeKeyId(key, seed = 0, date = new Date()) {
  const ts = `${date.getFullYear()}:${date.getMonth()}:${date.getDate()}`;
  const h = hashcode(key + ts);
  return new Rng(h).str(32);
}

export function cryptoSeed32() {
  return crypto.randomBytes(4).readUInt32BE(0);
}

export function cryptoSeed128() {
  return crypto.randomBytes(16).toString("hex");
}

function hashFactorSeed(value) {
  let h = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h || 1;
}

function deriveFactorSeed(profileSeed, rotation) {
  let h = hashFactorSeed(`${profileSeed}:${rotation}`);
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  return h || 1;
}

function factorFromSeed(subSeed) {
  const rng = mkRand(subSeed);
  const hi = rng();
  const lo = rng();
  const v = (hi + lo / 0x100000000) % 1.0;
  return Math.min(0.999, Math.max(0.001, v));
}

export function normalizePlatform(value) {
  const key = String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");
  if (key === "windows" || key === "win") return "windows";
  if (key === "android") return "android";
  return "";
}

export function normalizeBrowserName(value) {
  const key = String(value || "").trim().toLowerCase();
  if (key === "chrome" || key === "chromium") return "Chrome";
  if (key === "edge" || key === "edg") return "Edge";
  return "";
}

export function greaseBrands(browserName, majorVer, rng) {
  const greasePool = [
    { brand: "Not=A?Brand", version: "8" },
    { brand: "Not A;Brand", version: "99" },
    { brand: "Not:A-Brand", version: "99" },
    { brand: "Not;A=Brand", version: "24" },
    { brand: "Not/A)Brand", version: "8" },
    { brand: "Not_A Brand", version: "24" },
  ];
  const grease = rng.item(greasePool);
  let productBrand = null;
  if (browserName === "Chrome") productBrand = { brand: "Google Chrome", version: String(majorVer) };
  else if (browserName === "Edge") productBrand = { brand: "Microsoft Edge", version: String(majorVer) };
  else return null;

  const list = [grease, { brand: "Chromium", version: String(majorVer) }, productBrand];
  const perms = [
    [0, 1, 2],
    [0, 2, 1],
    [1, 0, 2],
    [1, 2, 0],
    [2, 0, 1],
    [2, 1, 0],
  ];
  const order = perms[Number(majorVer || 0) % perms.length];
  return [list[order[0]], list[order[1]], list[order[2]]];
}

export function reduceChromiumVersion(ver) {
  if (!ver) return ver;
  const major = String(ver).split(".")[0];
  return major ? `${major}.0.0.0` : ver;
}

export function buildPlatformStr(osName, osVersion) {
  const os = osName.toLowerCase();
  if (os === "windows") {
    const ntMap = { 10: "10.0", 11: "10.0" };
    const nt = ntMap[osVersion] || "10.0";
    return `Windows NT ${nt}; Win64; x64`;
  }
  if (os === "android") return "Linux; Android 10; K";
  return `${osName} ${osVersion}`;
}

export function buildEngineStr(osName, browserName, browserVersion) {
  const isMobile = osName.toLowerCase() === "android";
  const br = browserName.toLowerCase();
  const wk = "537.36";
  const mobile = isMobile ? "Mobile " : "";
  const reducedVer = reduceChromiumVersion(browserVersion);
  const suffix = br === "edge" ? ` Edg/${reducedVer}` : "";
  return `AppleWebKit/${wk} (KHTML, like Gecko) Chrome/${reducedVer} ${mobile}Safari/${wk}${suffix}`;
}

export function buildUA(opts, rng) {
  let { osName, osVersion, browserName, browserVersion } = opts;
  const os = String(osName || "").toLowerCase();
  if (!osVersion) {
    if (os === "windows") osVersion = rng.item(["10", "11"]);
    else if (os === "android") osVersion = `${rng.int(12, 16)}.0`;
  }
  const platform = buildPlatformStr(osName, osVersion);
  const engine = buildEngineStr(osName, browserName, browserVersion);
  return `Mozilla/5.0 (${platform}) ${engine}`;
}

export function randomChromiumConfig(rng, lo = 160, hi = 161) {
  const major = rng.int(lo, hi + 1);
  const info = CHROMIUM_VERSIONS[major] || CHROMIUM_VERSIONS[161];
  const patchVariant = rng.int(0, 5);
  const fullVer = `${major}.${info.minor}.${info.build}.${info.patch + patchVariant}`;
  return { major, fullVer };
}

export function choosePlatformContext(platform, devices, rng) {
  const definition = PLATFORM_DEFINITIONS[platform] || PLATFORM_DEFINITIONS.windows;
  const deviceType = definition.deviceTypes[0];
  const osName = definition.os;
  const list = (devices[deviceType] || {})[osName] || [];
  const deviceModel = rng.item(list) || "";
  return { platform, deviceType, osName, deviceModel };
}

export function parseUA(ua = "") {
  const r = { browser: {}, os: {}, device: {}, cpu: {}, engine: {} };
  if (/webkit/i.test(ua)) {
    r.engine.name = "Blink";
    const m = ua.match(/applewebkit\/([\d.]+)/i);
    if (m) r.engine.version = m[1];
  }
  if (/edg[ea]?\/([\d.]+)/i.test(ua)) {
    r.browser.name = "Edge";
    r.browser.version = ua.match(/edg[ea]?\/([\d.]+)/i)[1];
  } else if (/chrome\/([\d.]+)/i.test(ua)) {
    r.browser.name = "Chrome";
    r.browser.version = ua.match(/chrome\/([\d.]+)/i)[1];
  }
  r.browser.major = (r.browser.version || "").split(".")[0];
  r.product = r.browser;
  if (/windows nt ([\d.]+)/i.test(ua)) {
    r.os.name = "Windows";
    const ntVer = ua.match(/windows nt ([\d.]+)/i)[1];
    r.os.version = ntVer === "10.0" ? "10" : ntVer;
  } else if (/android ([\d.]+)/i.test(ua)) {
    r.os.name = "Android";
    r.os.version = ua.match(/android ([\d.]+)/i)[1];
    r.device.type = "mobile";
  }
  if (/win64|x64|amd64/i.test(ua)) r.cpu.architecture = "amd64";
  else if (/arm|aarch64/i.test(ua)) r.cpu.architecture = "arm64";
  else r.cpu.architecture = "ia32";
  return r;
}

function resolveOption(value, options, rng) {
  const numericValue = typeof value === "string" ? Number(value) : value;
  return isAuto(value) || !options.includes(numericValue) ? rng.item(options) : numericValue;
}

export function makeGPUProfile(renderer, webglVendor = "") {
  const raw = String(renderer || "").trim();
  const vendorMatch = /nvidia|amd|radeon|intel|apple|qualcomm|mali|arm|immortalis/i.exec(raw);
  const family = vendorMatch ? vendorMatch[0].toLowerCase() : "unknown";
  const modelMatch = raw.match(/(?:NVIDIA\s+GeForce\s+)?((?:RTX|GTX)\s+\d{3,4}(?:\s+(?:Ti|SUPER))?)/i);
  const model = modelMatch ? modelMatch[1].replace(/\s+/g, " ").trim() : "";
  const vendorName = /nvidia/i.test(family)
    ? "NVIDIA"
    : /amd|radeon/i.test(family)
      ? "AMD"
      : /intel/i.test(family)
        ? "Intel"
        : /apple/i.test(family)
          ? "Apple"
          : /qualcomm/i.test(family)
            ? "Qualcomm"
            : /mali|arm|immortalis/i.test(family)
              ? "ARM"
              : "Unknown";
  const architecture = /RTX\s*[45]\d{2}/i.test(model)
    ? "Ada Lovelace"
    : /RTX\s*30/i.test(model)
      ? "Ampere"
      : /RTX\s*20/i.test(model)
        ? "Turing"
        : /GTX\s*16/i.test(model)
          ? "Turing"
          : /apple/i.test(vendorName)
            ? "Apple"
            : /intel/i.test(vendorName)
              ? "Intel"
              : /amd/i.test(vendorName)
                ? "AMD"
                : vendorName;
  const device = model ? `${vendorName} ${model}` : raw || vendorName;
  const limits = {
    maxTextureDimension1D: 16384,
    maxTextureDimension2D: 16384,
    maxTextureDimension3D: 2048,
    maxTextureArrayLayers: 2048,
    maxBindGroups: 4,
    maxBindGroupsPlusVertexBuffers: 24,
    maxDynamicUniformBuffersPerPipelineLayout: 8,
    maxDynamicStorageBuffersPerPipelineLayout: 4,
    maxSampledTexturesPerShaderStage: 16,
    maxSamplersPerShaderStage: 16,
    maxStorageBuffersPerShaderStage: 8,
    maxStorageTexturesPerShaderStage: 4,
    maxUniformBuffersPerShaderStage: 12,
    maxUniformBufferBindingSize: 65536,
    maxStorageBufferBindingSize: 134217728,
    maxVertexBuffers: 16,
    maxVertexAttributes: 16,
    maxVertexBufferArrayStride: 2048,
    maxInterStageShaderVariables: 16,
    maxComputeWorkgroupStorageSize: 32768,
    maxComputeInvocationsPerWorkgroup: 1024,
    maxComputeWorkgroupSizeX: 1024,
    maxComputeWorkgroupSizeY: 1024,
    maxComputeWorkgroupSizeZ: 64,
    maxComputeWorkgroupsPerDimension: 65535,
  };
  return {
    webglVendor: webglVendor || `Google Inc. (${vendorName})`,
    renderer: raw,
    vendor: vendorName,
    architecture,
    device,
    description: `${device} WebGPU adapter`,
    features: ["texture-compression-bc", "depth-clip-control", "float32-filterable"],
    limits,
  };
}

export function rendererFamily(renderer = "") {
  const value = String(renderer);
  if (/nvidia/i.test(value)) return "nvidia";
  if (/amd|radeon/i.test(value)) return "amd";
  if (/intel/i.test(value)) return "intel";
  if (/apple/i.test(value)) return "apple";
  if (/qualcomm|adreno/i.test(value)) return "qualcomm";
  if (/mali|arm|immortalis/i.test(value)) return "arm";
  return "other";
}

export function getPlatformWebGLSource(rng, gpus, platform) {
  const infos = DATASETS.webglInfos || [];
  const googleGpus = gpus["Google Inc."] || {};
  const allowed = platform === "android" ? ["arm", "qualcomm"] : ["nvidia", "amd", "intel"];

  const compatibleEntries = infos
    .map((entry) => {
      const renderers = Array.isArray(entry.UNMASKED_RENDERER_WEBGL)
        ? entry.UNMASKED_RENDERER_WEBGL
        : [entry.UNMASKED_RENDERER_WEBGL];
      const compatibleRenderers = renderers.filter((renderer) =>
        allowed.includes(rendererFamily(renderer)),
      );
      return compatibleRenderers.length ? { entry, renderers: compatibleRenderers } : null;
    })
    .filter(Boolean);

  if (compatibleEntries.length && platform !== "android") {
    const source = rng.item(compatibleEntries);
    return { entry: source.entry, renderer: rng.item(source.renderers) };
  }

  if (platform === "android") {
    const mobilePool = [
      ...(Array.isArray(gpus.Qualcomm) ? gpus.Qualcomm : []),
      ...(Array.isArray(gpus.ARM) ? gpus.ARM : []),
    ];
    const raw = rng.item(mobilePool) || "Adreno(TM) 730";
    const vendor = rendererFamily(raw) === "arm" ? "ARM" : "Qualcomm";
    return {
      entry: infos[0] || {},
      renderer: `ANGLE (${vendor}, ${raw}, OpenGL ES 3.2)`,
    };
  }

  const fallback = Object.values(googleGpus)
    .flatMap((value) => (Array.isArray(value) ? value : []))
    .filter((renderer) => allowed.includes(rendererFamily(renderer)));
  return {
    entry: infos[0] || {},
    renderer: rng.item(fallback) || "ANGLE (Intel, Intel(R) UHD Graphics 770, OpenGL 4.6)",
  };
}

const ANDROID_WEBGL_BASE_PARAMS = Object.freeze({
  ALIASED_POINT_SIZE_RANGE: [1, 1024],
  ALIASED_LINE_WIDTH_RANGE: [1, 1],
  STENCIL_VALUE_MASK: 4294967295,
  STENCIL_WRITEMASK: 4294967295,
  STENCIL_BACK_VALUE_MASK: 4294967295,
  STENCIL_BACK_WRITEMASK: 4294967295,
  MAX_TEXTURE_SIZE: 16384,
  MAX_VIEWPORT_DIMS: [32767, 32767],
  SUBPIXEL_BITS: 4,
  MAX_VERTEX_ATTRIBS: 16,
  MAX_VERTEX_UNIFORM_VECTORS: 4096,
  MAX_VARYING_VECTORS: 30,
  MAX_COMBINED_TEXTURE_IMAGE_UNITS: 32,
  MAX_VERTEX_TEXTURE_IMAGE_UNITS: 16,
  MAX_TEXTURE_IMAGE_UNITS: 16,
  MAX_FRAGMENT_UNIFORM_VECTORS: 1024,
  MAX_CUBE_MAP_TEXTURE_SIZE: 16384,
  MAX_RENDERBUFFER_SIZE: 16384,
  MAX_3D_TEXTURE_SIZE: 2048,
  MAX_TEXTURE_LOD_BIAS: 2,
  MAX_DRAW_BUFFERS: 8,
  MAX_FRAGMENT_UNIFORM_COMPONENTS: 4096,
  MAX_VERTEX_UNIFORM_COMPONENTS: 16384,
  MAX_ARRAY_TEXTURE_LAYERS: 2048,
  MAX_PROGRAM_TEXEL_OFFSET: 7,
  MAX_VARYING_COMPONENTS: 120,
  MAX_TRANSFORM_FEEDBACK_SEPARATE_COMPONENTS: 4,
  MAX_TRANSFORM_FEEDBACK_INTERLEAVED_COMPONENTS: 120,
  MAX_TRANSFORM_FEEDBACK_SEPARATE_ATTRIBS: 4,
  MAX_COLOR_ATTACHMENTS: 8,
  MAX_SAMPLES: 16,
  MAX_VERTEX_UNIFORM_BLOCKS: 12,
  MAX_FRAGMENT_UNIFORM_BLOCKS: 12,
  MAX_COMBINED_UNIFORM_BLOCKS: 24,
  MAX_UNIFORM_BUFFER_BINDINGS: 24,
  MAX_UNIFORM_BLOCK_SIZE: 65536,
  MAX_COMBINED_VERTEX_UNIFORM_COMPONENTS: 212992,
  MAX_COMBINED_FRAGMENT_UNIFORM_COMPONENTS: 200704,
  MAX_VERTEX_OUTPUT_COMPONENTS: 120,
  MAX_FRAGMENT_INPUT_COMPONENTS: 120,
  MAX_SERVER_WAIT_TIMEOUT: 0,
  MAX_ELEMENT_INDEX: 4294967294,
  MAX_CLIENT_WAIT_TIMEOUT_WEBGL: 0,
  MAX_TEXTURE_MAX_ANISOTROPY_EXT: 16,
  MAX_DRAW_BUFFERS_WEBGL: 8,
});

// MAX_ELEMENTS_VERTICES/INDICES are tuned per renderer brand so the sorted
// unique WebGL parameter list matches CreepJS's known capability and GPU
// brand-capability sets after the mobile renderer string is applied.
const ANDROID_WEBGL_TUNED_ELEMENTS = {
  ADRENO: [1804209372, 1805338594],
  MALI: [1192636144, 1192753063],
  OTHER: [1390118622, 1390369824],
};

function getWebGLBrandFromRenderer(renderer) {
  if (!renderer) return "";
  if (/radeon/i.test(renderer)) return "AMD";
  if (/geforce/i.test(renderer)) return "NVIDIA";
  const match = /(adreno|amd|apple|intel|llvm|mali|microsoft|nvidia|parallels|powervr|samsung|swiftshader|virtualbox|vmware)/i.exec(renderer);
  return match ? match[0].toUpperCase() : "OTHER";
}

function buildAndroidWebGLParamOverrides(renderer) {
  const tuned = ANDROID_WEBGL_TUNED_ELEMENTS[getWebGLBrandFromRenderer(renderer)];
  if (!tuned) return null;
  return {
    ...ANDROID_WEBGL_BASE_PARAMS,
    MAX_ELEMENTS_VERTICES: tuned[0],
    MAX_ELEMENTS_INDICES: tuned[1],
  };
}

export function resolveWebGLInfo(profile, rng, gpus, osName, platform = "") {
  const isAndroid =
    String(platform || "").toLowerCase() === "android" ||
    normalizePlatform(osName) === "android";
  if (!profile.webglInfo || isAuto(profile.webglInfo)) {
    const webglInfos = DATASETS.webglInfos || [];
    if (!webglInfos.length) return {};
    const source = getPlatformWebGLSource(rng, gpus, platform || normalizePlatform(osName));
    const info = { ...(source.entry || {}) };
    const renderer = source.renderer || rng.item(webglInfos).UNMASKED_RENDERER_WEBGL;
    info.UNMASKED_RENDERER_WEBGL = renderer;
    const family = rendererFamily(renderer);
    info.UNMASKED_VENDOR_WEBGL =
      family === "nvidia"
        ? "Google Inc. (NVIDIA)"
        : family === "amd"
          ? "Google Inc. (AMD)"
          : family === "intel"
            ? "Google Inc. (Intel)"
            : family === "qualcomm"
              ? "Qualcomm"
              : family === "arm"
                ? "ARM"
                : info.UNMASKED_VENDOR_WEBGL || "Google Inc.";
    const gpuProfile = makeGPUProfile(info.UNMASKED_RENDERER_WEBGL, info.UNMASKED_VENDOR_WEBGL);
    info.UNMASKED_VENDOR_WEBGL = gpuProfile.webglVendor;
    info.gpuProfile = gpuProfile;
    if (isAndroid) {
      const paramOverrides = buildAndroidWebGLParamOverrides(renderer);
      if (paramOverrides) info.paramOverrides = paramOverrides;
    }
    return info;
  }
  if (typeof profile.webglInfo === "object") {
    const info = { ...profile.webglInfo };
    const renderer = info.UNMASKED_RENDERER_WEBGL || info.RENDERER || info.renderer || "";
    const vendor = info.UNMASKED_VENDOR_WEBGL || info.VENDOR || info.vendor || "";
    if (renderer || vendor) {
      info.gpuProfile = makeGPUProfile(renderer, vendor);
      info.UNMASKED_VENDOR_WEBGL = info.gpuProfile.webglVendor;
      if (isAndroid && !info.paramOverrides) {
        const paramOverrides = buildAndroidWebGLParamOverrides(renderer);
        if (paramOverrides) info.paramOverrides = paramOverrides;
      }
      return info;
    }
  }
  return {};
}

export function enforceHardwareConsistency(profile, rng, webglInfo, ua, uaInfo, osName, platform = "") {
  const renderer = String(
    webglInfo?.UNMASKED_RENDERER_WEBGL || webglInfo?.gpuProfile?.renderer || "",
  );
  const lowerRenderer = renderer.toLowerCase();

  const isIntel = /intel\s*(?:core|iris|uhd)|\bi[3579]\b/i.test(lowerRenderer);
  const isAMD = /amd|radeon|ryzen/i.test(lowerRenderer);

  let coreOptions = null;
  if (isIntel) coreOptions = [6, 8];
  else if (isAMD && /ryzen\s*[57]/i.test(renderer)) coreOptions = [6, 8];

  let processors = resolveOption(profile.processors, PROCESSOR_CORE_OPTIONS, rng);
  if (coreOptions) processors = coreOptions.includes(processors) ? processors : rng.item(coreOptions);
  if (platform === "android" && processors > 8) {
    processors = rng.item([4, 6, 8]);
  }

  let memoryCapacity = resolveOption(profile.memoryCapacity, MEMORY_CAPACITY_OPTIONS, rng);
  if (memoryCapacity > 8) memoryCapacity = 8;

  if (processors < 6 && !coreOptions) {
    processors = rng.item([6, 8, 10, 12, 16]);
  }

  return {
    ua,
    uaInfo,
    osName,
    memoryCapacity,
    processors,
  };
}

export function resolveScreen(profile, rng, deviceType) {
  const s = { ...(profile.screen || {}) };
  const depthValues = [24];

  const pool = deviceType === "mobile" ? MOBILE_VIEWPORTS : DESKTOP_VIEWPORTS;
  const picked = rng.item(pool);

  const explicitWidth = Number(s.width);
  const explicitHeight = Number(s.height);
  const width = Number.isFinite(explicitWidth) && explicitWidth > 0 ? explicitWidth : picked.width;
  const height = Number.isFinite(explicitHeight) && explicitHeight > 0 ? explicitHeight : picked.height;

  s.noise = Number.isFinite(Number(s.noise)) && Number(s.noise) > 0 ? Number(s.noise) : 0;
  s.width = width;
  s.height = height;

  if (s.dpr === undefined || s.dpr === null || s.dpr === 0 || isAuto(s.dpr)) {
    s.dpr = deviceType === "desktop" ? rng.item([1, 1.25, 1.5, 2]) : rng.item([2, 3]);
  }
  if (s.maxTouchPoints === undefined || s.maxTouchPoints === null || isAuto(s.maxTouchPoints)) {
    s.maxTouchPoints = deviceType === "desktop" ? 0 : rng.int(2, 10);
  }

  let depth = Number(s.colorDepth);
  if (!Number.isInteger(depth) || ![8, 16, 24, 30].includes(depth)) {
    depth = Number(s.pixelDepth);
  }
  if (!Number.isInteger(depth) || ![8, 16, 24, 30].includes(depth)) {
    depth = rng.item(depthValues);
  }
  s.colorDepth = depth;
  s.pixelDepth = depth;

  if (!s.scheme || isAuto(s.scheme)) {
    s.scheme = rng.item(["no-preference", "light", "dark"]);
  }
  return s;
}

export function resolveFactors(profile, profileSeed) {
  const FACTOR_KEYS = [
    "audio",
    "canvas",
    "fonts",
    "plugins",
    "webgl",
    "webglParams",
    "webgpu",
    "voice",
    "clientRect",
  ];
  const f = { ...(profile.factors || {}) };
  for (const k of FACTOR_KEYS) {
    const value = typeof f[k] === "string" && f[k].trim() !== "" ? Number(f[k]) : f[k];
    const needsGeneratedFactor =
      isAuto(f[k]) || f[k] === undefined || f[k] === null || !Number.isFinite(value) || value <= 0;

    if (needsGeneratedFactor) {
      const rotation = FACTOR_SEED_ROTATIONS[k] || 0xdeadbeef;
      const subSeed = deriveFactorSeed(profileSeed, rotation);
      f[k] = factorFromSeed(subSeed);
    } else {
      f[k] = value;
    }
  }
  return f;
}

export function buildProfilePayload(opts) {
  const {
    profile,
    ua,
    uaInfo,
    brands,
    major,
    language,
    timezone,
    timezoneAuto,
    webrtc,
    location,
    rng,
    deviceType,
    webglInfo,
    screen,
    factors,
    memoryCapacity,
    processors,
    enables,
    iceServers,
    osName,
    selectedPlatform,
    fullBrowserVersion = "",
  } = opts;

  const isMobile = deviceType === "mobile";
  const normalizedPlatform =
    normalizePlatform(selectedPlatform) || normalizePlatform(osName) || "windows";

  const platformMap = {
    windows: "Windows",
    android: "Android",
  };
  const platform = platformMap[normalizedPlatform] || "Windows";

  let platformVersion = "15.0.0";
  const osVer = (uaInfo.os?.version || "").replace(/_/g, ".");
  if (osVer) {
    const parts = osVer.split(".");
    while (parts.length < 3) parts.push("0");
    platformVersion = parts.slice(0, 3).join(".");
  }

  let arch;
  let bitness;
  if (ua.includes("Win64") || ua.includes("x64") || ua.includes("WOW64")) {
    arch = "x86";
    bitness = "64";
  } else if (ua.includes("arm") || ua.includes("aarch64")) {
    arch = "arm";
    bitness = "64";
  } else if (normalizedPlatform === "android") {
    arch = "arm";
    bitness = "64";
  } else {
    arch = "x86";
    bitness = "64";
  }

  let uaFullVersion;
  if (fullBrowserVersion && (!major || String(fullBrowserVersion).startsWith(major + "."))) {
    uaFullVersion = fullBrowserVersion;
  } else if (
    uaInfo.browser?.version &&
    !uaInfo.browser.version.endsWith(".0.0.0") &&
    (!major || uaInfo.browser.version.startsWith(major + "."))
  ) {
    uaFullVersion = uaInfo.browser.version;
  } else if (major && CHROMIUM_VERSIONS[major]) {
    const cv = CHROMIUM_VERSIONS[major];
    const patchVar = rng.int(0, 5);
    uaFullVersion = `${major}.${cv.minor}.${cv.build}.${cv.patch + patchVar}`;
  } else {
    uaFullVersion = uaInfo.browser?.version || `${major || 150}.0.7640.38`;
  }

  const fullVersionList = brands
    ? brands.map((b) => {
        const isProduct = b.version === String(major);
        return { brand: b.brand, version: isProduct ? uaFullVersion : b.version + ".0.0.0" };
      })
    : [];

  // Touch handler accessors already come from the browser when hasTouch is
  // enabled; assigning them on prototypes here overrides native descriptors.
  const customVars = [...(profile.customVars || [])];

  return {
    id: profile.id || `inoojs-${profile.seed}`,
    name: profile.name || `iNooJS (${platform} / ${uaInfo.browser?.name || "Chrome"})`,
    preset: profile.preset || "light",
    seed: profile.seed,
    factorSeed: profile.factorSeed,
    os: normalizedPlatform,
    deviceType,
    safeMode: true,
    humanLike: profile.humanLike ?? true,
    disableWorker: profile.disableWorker ?? false,
    functionTrace: profile.functionTrace ?? false,
    antiDebugger: profile.antiDebugger ?? false,
    userAgent: ua,
    enables: enables || {},
    webglInfo: webglInfo || {},
    gpuProfile: webglInfo?.gpuProfile || null,
    customProtos: profile.customProtos || [],
    customVars,
    webrtc,
    timezone,
    timezoneAuto: Boolean(timezoneAuto),
    language,
    location,
    factors: factors || {},
    screen: screen || {},
    viewport: { width: screen.width, height: screen.height },
    memoryCapacity: memoryCapacity ?? 8,
    processors: processors ?? 8,
    uaInfo,
    iceServers: iceServers || [],
    javaEnabled: profile.javaEnabled,
    doNotTrack: profile.doNotTrack,
    hideFlash: profile.hideFlash ?? true,
    brands,
    fullVersionList,
    uaFullVersion,
    platform,
    platformVersion,
    arch,
    bitness,
    mobile: isMobile,
    model: uaInfo.device?.model || "",
  };
}

function buildDefaultEnables(overrides = {}, preset = "light") {
  const enables = {};
  const isFull = preset === "full";
  for (const key of ALL_ENABLES) enables[key] = isFull;
  if (!isFull) {
    for (const key of LIGHT_ENABLES) enables[key] = true;
  }
  if (overrides && typeof overrides === "object") {
    for (const [k, v] of Object.entries(overrides)) {
      enables[k] = Boolean(v);
    }
  }
  return enables;
}

export function generateProfile(options = {}) {
  const seed =
    typeof options.seed === "number" && Number.isFinite(options.seed)
      ? options.seed >>> 0
      : cryptoSeed32();
  const rng = new Rng(seed);
  const factorSeed =
    typeof options.factorSeed === "string" && options.factorSeed
      ? options.factorSeed
      : rng.str(32, "0123456789abcdef");

  const selectedPlatform = normalizePlatform(options.platform) || "windows";
  const ctx = choosePlatformContext(selectedPlatform, DATASETS.devices, rng);

  const browserName = normalizeBrowserName(options.browser) || "Chrome";

  let ua = options.userAgent && !isAuto(options.userAgent) ? String(options.userAgent) : "";
  let fullBrowserVersion = "";
  let major = 0;
  let brands = null;

  if (!ua) {
    // Khớp major/full version với browser binary thật để tránh lệch UA-TLS/JS feature.
    const requestedVersion =
      typeof options.browserVersion === "string" && !isAuto(options.browserVersion)
        ? options.browserVersion.trim()
        : "";
    const versionMatch = requestedVersion.match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:\.(\d+))?$/);
    let fullVer;
    if (versionMatch) {
      major = parseInt(versionMatch[1], 10);
      const info = CHROMIUM_VERSIONS[major];
      const minor = versionMatch[2] ?? String(info?.minor ?? 0);
      const build = versionMatch[3] ?? String(info?.build ?? 0);
      const patch = versionMatch[4] ?? String(info?.patch ?? 0);
      fullVer = `${major}.${minor}.${build}.${patch}`;
    } else {
      const cr = randomChromiumConfig(rng);
      major = cr.major;
      fullVer = cr.fullVer;
    }
    fullBrowserVersion = fullVer;
    ua = buildUA(
      {
        osName: ctx.osName,
        browserName,
        browserVersion: fullVer,
      },
      rng,
    );
    brands = greaseBrands(browserName, major, rng);
  }

  let uaInfo = parseUA(ua);
  if (!major) major = parseInt(uaInfo.browser?.major || "0", 10);
  if (!brands) {
    const br = uaInfo.browser?.name || browserName;
    if (br === "Chrome" || br === "Edge") {
      brands = greaseBrands(br, major || 150, rng);
    }
  }

  const webglInfo = resolveWebGLInfo(
    { webglInfo: options.webglInfo ?? "auto" },
    rng,
    DATASETS.gpus,
    ctx.osName,
    selectedPlatform,
  );

  const hw = enforceHardwareConsistency(
    {
      memoryCapacity: options.memoryCapacity ?? "auto",
      processors: options.processors ?? "auto",
    },
    rng,
    webglInfo,
    ua,
    uaInfo,
    ctx.osName,
    selectedPlatform,
  );

  const screen = resolveScreen({ screen: options.screen }, rng, ctx.deviceType);
  const factors = resolveFactors({ factors: options.factors }, factorSeed);

  let language = options.language;
  if (!language || isAuto(language)) {
    language = "en-US,en;q=0.9";
  }

  const timezoneAuto = Boolean(options.timezoneAuto);
  let timezone = options.timezone;
  if ((!timezone || isAuto(timezone)) && !timezoneAuto) {
    timezone = "America/New_York";
  }

  const location =
    options.location && typeof options.location === "object"
      ? options.location
      : { lat: 0, lng: 0 };

  const preset = options.preset === "full" ? "full" : "light";
  const enables = buildDefaultEnables(options.enables, preset);

  return buildProfilePayload({
    profile: {
      ...options,
      preset,
      seed,
      factorSeed,
    },
    ua: hw.ua,
    uaInfo: hw.uaInfo,
    brands,
    major,
    language,
    timezone: timezone || "",
    timezoneAuto,
    webrtc: options.webrtc ?? "auto",
    location,
    rng,
    deviceType: ctx.deviceType,
    webglInfo,
    screen,
    factors,
    memoryCapacity: hw.memoryCapacity,
    processors: hw.processors,
    enables,
    iceServers: options.iceServers || [],
    osName: hw.osName,
    selectedPlatform,
    fullBrowserVersion,
  });
}
