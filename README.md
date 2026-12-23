<p align="center">
  <img src="./icon/logo.png" alt="iNooJS Logo" width="96" />
</p>

<h1 align="center">iNooJS Fingerprint SDK</h1>

<p align="center">
  Bộ sinh profile fingerprint trình duyệt đồng bộ đa tầng (HTTP Headers, CDP &amp; JS Runtime) — không phụ thuộc thư viện ngoài (zero-dependency), tương thích <strong>Playwright</strong>, <strong>Patchright</strong> và <strong>Puppeteer</strong>.
</p>

---

## Mục lục

1. [Kiến trúc & Cấu trúc thư mục](#1-kiến-trúc--cấu-trúc-thư-mục)
2. [Luồng hoạt động & Logic đồng bộ](#2-luồng-hoạt-động--logic-đồng-bộ)
3. [Chi tiết toàn bộ 23 module Fingerprint (`ALL_ENABLES`)](#3-chi-tiết-toàn-bộ-23-module-fingerprint-all_enables)
4. [Cài đặt & Kiểm thử](#4-cài-đặt--kiểm-thử)
5. [Hướng dẫn sử dụng theo Framework](#5-hướng-dẫn-sử-dụng-theo-framework)
6. [API Reference](#6-api-reference)

---

## 1. Kiến trúc & Cấu trúc thư mục

Repo được tổ chức thành **ESM Node.js SDK** gọn sạch, không phụ thuộc thư viện ngoài:

```text
iNooJS/
├─ index.js                  # Entry point SDK: export core, headers, injector, adapters, logoPath
├─ index.d.ts                # TypeScript definitions đầy đủ cho toàn bộ SDK
├─ package.json              # Cấu hình ESM ("inoojs-fingerprint"), exports map, scripts
│
├─ core/
│  ├─ profile.js             # Sinh profile nhất quán từ seed & datasets (Windows/Android, Chrome/Edge)
│  ├─ headers.js             # Sinh HTTP Headers (User-Agent, Accept-Language, Sec-Ch-Ua*) & CDP metadata
│  └─ injector.js            # Đóng gói window.js + tính runtime Symbol keys thành initScript
│
├─ adapters/
│  ├─ playwright.js          # Adapter cho Playwright (getContextOptions, applyToContext, createContext)
│  ├─ patchright.js          # Adapter cho Patchright (hỗ trợ cả createPersistentContext)
│  └─ puppeteer.js           # Adapter cho Puppeteer (applyToPage qua CDP Emulation, applyToBrowser)
│
├─ examples/                 # Ví dụ chạy mẫu cho Playwright, Patchright, Puppeteer
├─ test/
│  └─ sdk.test.mjs           # Bộ test tự động (generateProfile, headers, vm 23 cheater, mock adapters)
│
├─ devices.json              # Danh sách thiết bị theo OS / deviceType
├─ gpus.json                 # Danh sách GPU theo vendor (Google Inc., Qualcomm, ARM)
├─ webglInfos.json           # Tập tham số WebGL chuẩn theo GPU/renderer
├─ languages.json            # Danh sách mã ngôn ngữ (BCP-47)
├─ regions.json              # Danh sách múi giờ / khu vực
├─ defaultConfig.json        # Cấu hình mặc định
│
├─ window.js                 # Engine hook runtime trong MAIN world (23 cheater modules)
└─ icon/logo.png             # Logo chính thức (export qua `logoPath` / `inoojs-fingerprint/logo`)
```

---

## 2. Luồng hoạt động & Logic đồng bộ

```mermaid
flowchart LR
    Opts["Options (platform, browser, seed, enables...)"] --> Gen["core/profile.js: generateProfile()"]
    Data["JSON Datasets (devices, gpus, webglInfos, languages, regions)"] --> Gen
    Gen --> Profile["Unified FingerprintProfile"]

    Profile --> Headers["core/headers.js: buildHeaders() / buildUserAgentMetadata()"]
    Profile --> Injector["core/injector.js: buildInitScript() + window.js"]

    Headers --> Adapters["adapters/ (playwright / patchright / puppeteer)"]
    Injector --> Adapters

    Adapters --> HTTP["Tầng Network / CDP (UA, Sec-Ch-Ua*, Locale, Timezone, Viewport, Geolocation)"]
    Adapters --> JS["Tầng JS MAIN world (document_start, 23 cheater modules)"]
```

### 2.1. Seed xác định (Deterministic Seeding)
- Nếu truyền `seed` (số nguyên), `Rng(seed)` sẽ sinh cùng một tổ hợp: **OS, model thiết bị, phiên bản trình duyệt, GREASE brand permutation, GPU/WebGL, kích thước màn hình, DPR, số nhân CPU, dung lượng RAM** và `factorSeed`.
- Từ `factorSeed`, `resolveFactors()` băm riêng cho từng bề mặt (`canvas`, `webgl`, `webglParams`, `fonts`, `audio`, `webgpu`, `voice`, `clientRect`, `plugins`) bằng các hằng số xoay (`FACTOR_SEED_ROTATIONS` dựa trên FNV/golden-ratio) để mỗi bề mặt có hệ số nhiễu độc lập nhưng lặp lại 100% khi dùng lại cùng `seed`.

### 2.2. Ràng buộc nhất quán chéo (Cross-Layer Consistency)
- **Browser ↔ OS**: Chỉ hỗ trợ 4 tổ hợp hợp lệ: `windows`/`desktop` + `chrome`/`edge` và `android`/`mobile` + `chrome`/`edge`. Giá trị ngoài phạm vi (`macos`, `ios`, `firefox`, `safari`, ...) tự fallback về `windows`/`chrome`; `User-Agent` dùng định dạng rút gọn `X.0.0.0` cho Chromium/Edge.
- **Client Hints (`Sec-Ch-Ua*`) ↔ NavigatorUAData**:
  - Với **Chrome / Edge** trên Windows/Android: `greaseBrands()` tạo danh sách brand + hoán vị thứ tự theo đúng quy tắc major version của Chromium, đồng bộ cả trong HTTP header (`Sec-Ch-Ua*`), CDP `userAgentMetadata` và JS `navigator.userAgentData` (`brands`, `mobile`, `platform`, `getHighEntropyValues()`, `toJSON()`).
- **GPU ↔ CPU ↔ OS**:
  - `getPlatformWebGLSource()` chọn GPU khớp với nền tảng (`windows`: NVIDIA/AMD/Intel; `android`: Qualcomm/ARM).
  - `enforceHardwareConsistency()` ép số nhân (`hardwareConcurrency`) khớp với dòng GPU (Intel/AMD tầm trung → `6`/`8`, mobile ≤ `8`), và giới hạn `deviceMemory` tối đa `8`.
- **Màn hình & Viewport**: `resolveScreen()` chọn độ phân giải thực tế theo `deviceType` (`desktop`, `mobile`), gán đồng bộ `viewport`, `screen.width`/`height`, `dpr`, `maxTouchPoints`, `colorDepth`/`pixelDepth`, `prefers-color-scheme`.

### 2.3. Cơ chế Inject Runtime (`core/injector.js`)
- Thay vì hardcode symbol cố định dễ lệch qua ngày mới (hoặc khi đổi timezone), `buildInitScript()` nhúng bộ tính `makeKeyId` (`hashcode` + `Rng` theo `YYYY:M:D`) **ngay trong script chạy ở trình duyệt** để khớp tuyệt đối với `SCOPE_BROWSER` và `SCOPE_CHEATER` của [window.js](./window.js).
- Có cờ `Symbol.for("__iNooJS_sdk_injected__")` chống inject trùng nhiều lần trong cùng realm, đảm bảo chạy ở `document_start` trước mọi script của trang web.

---

## 3. Chi tiết toàn bộ 23 module Fingerprint (`ALL_ENABLES` & `LIGHT_ENABLES`)

Mặc định `generateProfile()` dùng `preset: "light"` — chỉ bật **10 module nhẹ & an toàn** (`LIGHT_ENABLES`: `native`, `navigator`, `screen`, `webglParams`, `webgpu`, `date`, `media`, `humanLike`, `location`, `env`), **tắt** các hook can thiệp sâu (`iframe`, `worker`, `driver`, `canvas`, `audio`, `webglRender`, `clientRect`, `fonts`, `voice`, `webrtc`, `plugin`, `feature`, `trace`) để tránh xung đột với các trang kiểm tra khắt khe. Bạn có thể chuyển `preset: "full"` để bật toàn bộ 23 module hoặc bật/tắt lẻ từng key qua `options.enables`:

| Key | Preset mặc định | Nhóm | API / Prototype bị hook trong `window.js` | Mô tả & Ghi chú kỹ thuật |
|---|---|---|---|---|
| `navigator` | `light` | Identity | `Navigator.prototype` (`userAgent`, `appVersion`, `platform`, `vendor`, `language`, `languages`, `hardwareConcurrency`, `deviceMemory`, `doNotTrack`, `maxTouchPoints`, `javaEnabled`), `NavigatorUAData.prototype` (`platform`, `brands`, `mobile`, `getHighEntropyValues`, `toJSON`), `Number.prototype.toFixed` | Đồng bộ thông số trình duyệt, Client Hints và thông báo lỗi `toFixed` theo engine Blink. |
| `screen` | `light` | Display | `Screen.prototype` (`width`, `height`, `availWidth`, `availHeight`, `colorDepth`, `pixelDepth`), `window` (`devicePixelRatio`, `innerWidth`, `innerHeight`, `outerWidth`, `outerHeight`), `VisualViewport.prototype`, `ScreenOrientation.prototype.type` | Giả lập kích thước màn hình, DPR, hướng màn hình (`portrait-primary`/`landscape-primary`). |
| `webglParams` | `light` | GPU / 3D | `WebGLRenderingContext.prototype.getParameter`, `WebGL2RenderingContext.prototype.getParameter` | Trả về `UNMASKED_VENDOR_WEBGL` / `UNMASKED_RENDERER_WEBGL` và tham số GPU theo `webglInfos.json` khi extension `WEBGL_debug_renderer_info` khả dụng. |
| `webglRender` | `full` | GPU / 3D | `WebGLRenderingContext.prototype.shaderSource`, `WebGL2RenderingContext.prototype.shaderSource` | Chèn nhiễu cực nhỏ vào `gl_FragColor` trong fragment shader để tạo đầu ra render khác biệt nhưng ổn định theo seed. |
| `webgpu` | `light` | GPU / 3D | `GPU.prototype.requestAdapter`, `GPUAdapter` (`info`, `features`, `limits`) | Đồng bộ thông tin adapter WebGPU (`vendor`, `architecture`, `device`, `description`, `limits`) khớp với `gpuProfile`. |
| `canvas` | `full` | Graphics | `HTMLCanvasElement.prototype` (`toDataURL`, `toBlob`), `CanvasRenderingContext2D.prototype.getImageData`, `OffscreenCanvas` | Nhiễu pixel cục bộ (deterministic theo `factors.canvas`) trên vùng ảnh đã vẽ. |
| `audio` | `full` | Audio | `AudioBuffer.prototype.getChannelData`, `AnalyserNode.prototype` | Hoán đổi mẫu nhỏ có kiểm soát trên dữ liệu kênh âm thanh theo `factors.audio`. |
| `clientRect` | `full` | Layout | `Element.prototype.getClientRects`, `Element.prototype.getBoundingClientRect` | Thêm sai số sub-pixel (`±0.0999px`) ổn định theo từng element và `factors.clientRect` (bỏ qua SVG và rect kích thước 0). |
| `fonts` | `full` | Typography | `FontFaceSet.prototype.check` (`document.fonts.check`) | Chỉ spoof `document.fonts.check` theo `factors.fonts`, không can thiệp layout/TextMetrics để giữ fingerprint ổn định. |
| `voice` | `full` | Speech | `SpeechSynthesis.prototype.getVoices` | Lọc bỏ giọng `Microsoft` trên Android và hoán đổi thứ tự danh sách voice theo `factors.voice`. |
| `date` | `light` | Time / Locale | `Date.prototype` (`toString`, `toTimeString`, `getTimezoneOffset`, ...), `Intl.DateTimeFormat` (`constructor` & `resolvedOptions().timeZone`) | Ép timezone và locale nhất quán khi `timezoneAuto: false`. |
| `location` | `light` | Geo | `GeolocationCoordinates.prototype` (`latitude`, `longitude`) | Ghi đè tọa độ GPS nếu truyền `profile.location` (`lat`, `lng`). |
| `media` | `light` | Media Query | `window.matchMedia` | Đồng bộ media query (`pointer: coarse`, `any-pointer: coarse`, `hover: none`, `any-hover: none`, `prefers-color-scheme`, `resolution`, `device-width`/`height`). |
| `webrtc` | `full` | Network | `RTCPeerConnection` / ICE config | Kiểm soát ICE servers / hành vi WebRTC theo cấu hình `profile.webrtc` & `iceServers`. |
| `worker` | `full` | Concurrency | `window.Worker`, `window.SharedWorker`, `MessageEvent.prototype.data` | Bootstrap `window.js` vào Blob Worker và đồng bộ payload trả về từ Worker. |
| `iframe` | `full` | Frames | `HTMLIFrameElement.prototype` (`contentWindow`, `contentDocument`, `src`, `srcdoc`...), `Document.prototype.getElementById`/`getElementsBy*`, `Node.prototype.appendChild`, `Element.prototype.innerHTML`/`outerHTML` | Tự động lan truyền hook sang các `iframe` đồng nguồn mới tạo (dùng `skipAbsent: true` để không bịa thuộc tính thừa). |
| `native` | `light` | Anti-Detect | `Function.prototype.toString`, lọc `chrome-extension://` trong `Error.stack` | Giữ chuỗi trả về dạng `function <name>() { [native code] }` cho mọi getter/setter/hàm đã hook. |
| `plugin` | `full` | Plugins | `Navigator.prototype.plugins` | Ẩn plugin `Shockwave Flash` (khi `hideFlash: true`) qua `Proxy` giữ nguyên interface `PluginArray`. |
| `feature` | `full` | Compatibility | Hook tương thích feature theo engine | Chế độ an toàn (trả về `false` mặc định để tránh phá vỡ API gốc của trình duyệt). |
| `humanLike` | `light` | Automation | `Navigator.prototype.webdriver` (`false`), `Document.prototype.visibilityState` (`"visible"`), `Document.prototype.hidden` (`false`) | Ẩn cờ `navigator.webdriver` và giữ trạng thái tab luôn `visible`. |
| `driver` | `full` | Environment | `window.outerWidth`/`outerHeight`/`screenX`/`screenLeft`, `originAgentCluster`, `console.debug`/`clear`, `setInterval` (khi bật `antiDebugger: true`) | Chuẩn hóa kích thước cửa sổ ngoài và tùy chọn vô hiệu hóa `debugger` loop. |
| `env` | `light` | Custom | `profile.customVars`, `profile.customProtos` | Cho phép ghi đè thêm biến global hoặc prototype tùy ý (tự động thêm touch events `ontouchstart`... trên mobile). |
| `trace` | `full` | Debug | `Array.prototype` (`sort`, `splice`, `slice`, `includes`, `join`, `filter`, `map`, `reduce`...) | Chỉ kích hoạt khi đặt tường minh `functionTrace: true` (mặc định `false` để không làm biến đổi kiểu nguyên thủy). |

---

## 4. Cài đặt & Kiểm thử

Yêu cầu **Node.js >= 18.0.0**.

```bash
git clone https://github.com/inoolonely/iNooJS.git
cd iNooJS
npm test
```

Sau đó cài framework tự động hóa bạn muốn dùng (`playwright`, `patchright`, hoặc `puppeteer`) trong project của bạn:

```bash
npm install playwright
# hoặc
npm install patchright
# hoặc
npm install puppeteer
```

---

## 5. Hướng dẫn sử dụng theo Framework

### 5.1. Playwright

```js
import { chromium } from "playwright";
import { generateProfile, playwright as inooPlaywright } from "inoojs-fingerprint";

const profile = generateProfile({
  platform: "windows", // "windows" (desktop) | "android" (mobile)
  browser: "chrome",   // "chrome" | "edge"
  seed: 12345,         // bỏ trống để random mỗi lần
  language: "en-US,en;q=0.9",
  timezone: "America/New_York",
});

const browser = await chromium.launch({ headless: false });
const { context } = await inooPlaywright.createContext(browser, profile);
const page = await context.newPage();

await page.goto("https://example.com");
await browser.close();
```

### 5.2. Patchright

```js
import { chromium } from "patchright";
import { generateProfile, patchright as inooPatchright } from "inoojs-fingerprint";

const profile = generateProfile({ platform: "windows", browser: "chrome" });

// Cách 1: Browser + Context thông thường
const browser = await chromium.launch({ headless: false });
const { context } = await inooPatchright.createContext(browser, profile);
const page = await context.newPage();
await page.goto("https://example.com");
await browser.close();

// Cách 2: Persistent Context (lưu profile thư mục)
const { context: persistentCtx } = await inooPatchright.createPersistentContext(
  chromium,
  "./user-data",
  profile,
);
```

### 5.3. Puppeteer

```js
import puppeteer from "puppeteer";
import { generateProfile, puppeteer as inooPuppeteer } from "inoojs-fingerprint";

const profile = generateProfile({ platform: "windows", browser: "chrome" });
const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();

// Áp dụng cho 1 page (setViewport + extraHTTPHeaders + CDP Emulation + evaluateOnNewDocument)
await inooPuppeteer.applyToPage(page, profile);
await page.goto("https://example.com");

// Hoặc tự động áp dụng cho toàn bộ page hiện tại và các tab mở mới
await inooPuppeteer.applyToBrowser(browser, profile);
```

### 5.4. Tùy chỉnh bật/tắt từng module (`enables`)

```js
import { ALL_ENABLES, generateProfile } from "inoojs-fingerprint";

console.log("Tổng số module:", ALL_ENABLES.length); // 23

const profile = generateProfile({
  preset: "full",
  platform: "android",
  browser: "chrome",
  enables: {
    webrtc: false, // tắt riêng WebRTC
    audio: false,  // tắt riêng Audio (21 module còn lại vẫn bật)
  },
});
```

---

## 6. API Reference

### `generateProfile(options?)`

| Tham số | Kiểu | Mặc định | Mô tả |
|---|---|---|---|
| `preset` | `"light" \| "full"` | `"light"` | `"light"` chỉ bật 10 module cốt lõi an toàn; `"full"` bật cả 23 module. |
| `platform` | `"windows" \| "android"` | `"windows"` | Hệ điều hành mục tiêu (`windows` → desktop, `android` → mobile). |
| `browser` | `"chrome" \| "edge"` | `"chrome"` | Trình duyệt mục tiêu. |
| `seed` | `number` | Random 32-bit | Seed cố định giúp tái tạo profile giống hệt nhau. |
| `language` | `string` | `"en-US,en;q=0.9"` | Chuỗi `Accept-Language` và `navigator.languages`. |
| `timezone` | `string` | `"America/New_York"` | Múi giờ IANA (ví dụ `"Asia/Ho_Chi_Minh"`). |
| `timezoneAuto` | `boolean` | `false` | `true` để giữ nguyên múi giờ thật của máy. |
| `location` | `{ lat: number, lng: number }` | `{ lat: 0, lng: 0 }` | Tọa độ GPS giả lập (áp dụng khi khác `0, 0`). |
| `screen` | `object` | Auto theo thiết bị | `{ width, height, dpr, colorDepth, pixelDepth, maxTouchPoints, noise, scheme }`. |
| `webglInfo` | `object \| "auto"` | `"auto"` | Tự chọn GPU khớp OS hoặc truyền custom `{ UNMASKED_VENDOR_WEBGL, UNMASKED_RENDERER_WEBGL }`. |
| `memoryCapacity` | `number \| "auto"` | `"auto"` | Dung lượng RAM (`4` hoặc `8` GB). |
| `processors` | `number \| "auto"` | `"auto"` | Số luồng CPU (`6`, `8`, `10`, `12`, `16`). |
| `enables` | `Record<string, boolean>` | Theo `preset` | Bật/tắt từng module trong 23 module của `ALL_ENABLES` (ghi đè lên `preset`). |
| `humanLike` | `boolean` | `true` | Ẩn `navigator.webdriver` và giữ `visibilityState = "visible"`. |
| `antiDebugger` | `boolean` | `false` | Bỏ `debugger` trong `setInterval`. |
| `disableWorker` | `boolean` | `false` | Chặn `addEventListener` trên Worker nếu cần. |
| `functionTrace` | `boolean` | `false` | Bật/tắt trace `Array.prototype`. |
| `hideFlash` | `boolean` | `true` | Ẩn Shockwave Flash khỏi `navigator.plugins`. |

### Các hàm & export khác
- `buildHeaders(profile)`: Trả về object HTTP headers (`User-Agent`, `Accept-Language`, `Sec-Ch-Ua*`).
- `buildUserAgentMetadata(profile)`: Trả về metadata chuẩn CDP `Emulation.setUserAgentOverride` cho Chrome/Edge.
- `buildInitScript(profile, options?)`: Sinh chuỗi JS tự chạy độc lập cho `addInitScript` / `evaluateOnNewDocument`.
- `makeKeyId(key, seed?, date?)`: Tạo key 32 ký tự khớp với `window.js`.
- `logoPath`: Đường dẫn tuyệt đối tới [icon/logo.png](./icon/logo.png).
- `playwright.getContextOptions(profile, overrides?)` / `applyToContext(context, profile)` / `createContext(browser, profileOrOptions, overrides?)`
- `patchright.createContext(...)` / `createPersistentContext(chromium, userDataDir, profileOrOptions, overrides?)`
- `puppeteer.applyToPage(page, profileOrOptions, options?)` / `applyToBrowser(browser, profileOrOptions, options?)`
