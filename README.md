<p align="center">
  <img src="./icon/logo.png" alt="iNooJS Logo" width="96" />
</p>

<h1 align="center">iNooJS Fingerprint SDK</h1>

<p align="center">
  <strong>Zero-dependency, deterministic browser fingerprint generator &amp; runtime injector</strong><br />
  Đồng bộ đa tầng <strong>HTTP Headers · CDP · JS Runtime</strong> cho Playwright, Patchright và Puppeteer.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/node-%3E%3D18.0.0-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js >= 18" />
  <img src="https://img.shields.io/badge/module-ESM-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="ESM" />
  <img src="https://img.shields.io/badge/dependencies-0-blue?style=flat-square" alt="Zero Dependencies" />
  <img src="https://img.shields.io/badge/license-MIT-green?style=flat-square" alt="MIT License" />
  <img src="https://img.shields.io/badge/CreepJS%20main-4%2F4%20clean-brightgreen?style=flat-square" alt="CreepJS main 4/4 clean" />
  <img src="https://img.shields.io/badge/Turnstile%20demo-token%206%2F6-brightgreen?style=flat-square" alt="Turnstile demo token 6/6" />
  <img src="https://img.shields.io/badge/SDK%20tests-all%20passed-brightgreen?style=flat-square" alt="SDK tests all passed" />
</p>

---

## Tính năng cốt lõi

- **Zero-dependency ESM**: Thuần Node.js (`>= 18`), không phụ thuộc thư viện ngoài, có sẵn `index.d.ts`.
- **Deterministic Seed**: Cùng `seed` tạo ra cùng một hồ sơ phần cứng, GPU/WebGL, màn hình, Client Hints và hệ số nhiễu.
- **Đồng bộ chéo (Cross-layer)**: Khớp chặt giữa HTTP Headers (`User-Agent`, `Sec-Ch-Ua*`), CDP Emulation và JS `MAIN` world (`document_start`).
- **23 module bảo vệ**: Chế độ mặc định `preset: "light"` bật 10 module cốt lõi an toàn; `preset: "full"` bật toàn bộ 23 module.

---

## Cấu trúc thư mục

```text
iNooJS/
├─ index.js               # Entry point SDK (core, headers, injector, adapters, logoPath)
├─ index.d.ts             # TypeScript definitions
├─ core/
│  ├─ profile.js          # Sinh profile từ seed & datasets (Windows/Android, Chrome/Edge)
│  ├─ headers.js          # HTTP Headers (UA, Accept-Language, Sec-Ch-Ua*) & CDP metadata
│  └─ injector.js         # Đóng gói window.js + runtime Symbol keys thành initScript
├─ adapters/              # playwright.js · patchright.js · puppeteer.js
├─ examples/              # Ví dụ chạy mẫu theo từng framework
├─ test/sdk.test.mjs      # Bộ test tự động (npm test)
├─ window.js              # Runtime hook engine trong MAIN world (23 modules)
└─ *.json                 # Datasets: devices, gpus, webglInfos, languages, regions, defaultConfig
```

---

## Kiến trúc đồng bộ

```mermaid
flowchart LR
    Opts["Options (platform, browser, seed, preset)"] --> Gen["core/profile.js"]
    Data["JSON Datasets"] --> Gen
    Gen --> Profile["FingerprintProfile"]

    Profile --> Headers["core/headers.js"]
    Profile --> Injector["core/injector.js + window.js"]

    Headers --> Adapters["adapters/ (Playwright · Patchright · Puppeteer)"]
    Injector --> Adapters

    Adapters --> HTTP["Network / CDP (UA, Sec-Ch-Ua*, Locale, TZ, Viewport, Geo)"]
    Adapters --> JS["JS MAIN world (document_start · 23 modules)"]
```

- **Browser ↔ OS**: Hỗ trợ `windows` (desktop) / `android` (mobile) kết hợp `chrome` / `edge`. Giá trị ngoài phạm vi tự fallback về `windows` + `chrome`.
- **Hardware Consistency**: Tự khớp GPU theo nền tảng (`NVIDIA/AMD/Intel` cho Windows; `Qualcomm/ARM` cho Android), đồng bộ `hardwareConcurrency` và giới hạn `deviceMemory <= 8`.
- **Safe Injection**: `buildInitScript()` tính Symbol keys theo ngày ngay trong trình duyệt để khớp tuyệt đối với [`window.js`](./window.js), có cờ chống inject trùng.

---

## Cài đặt & Kiểm thử

```bash
git clone https://github.com/inoolonely/iNooJS.git
cd iNooJS
npm test
```

Cài thêm framework sử dụng:

```bash
npm install playwright   # hoặc patchright / puppeteer
```

---

## Thống kê kiểm thử

> Số liệu đo thực tế trên Chromium 161 (Patchright), Chrome 159, Edge 151 và Turnstile demo. Không patch giá trị native của trình duyệt.

### Kết quả kiểm thử

| Hạng mục | Phạm vi | Kết quả |
|---|---|---|
| SDK tests (`npm test`) | Profile, headers, injector, adapters | Toàn bộ pass (`ALL SDK TESTS PASSED!`) |
| CreepJS main | 4/4 combo `windows` / `android` × `chrome` / `edge` | `lies=0`, `rejected=0`, `bold=0`, worker `lied=0` |
| CreepJS subpages | 13 trang × 4 combo = 52 lượt chạy | 0 lỗi runtime; 44/52 sạch hoàn toàn; 8 lượt cảnh báo native/stale ở `math` và `proxy` |
| Worker subpage | 4/4 combo | `redCount=0` |
| Binary thật | PW Chromium 151/156, Chrome 159, Edge 151 | 4/4 combo `lies=0`, `rejected=0`, `bold=[]` |
| Proxy hash | Plain Chromium vs iNooJS | Trùng khớp: `799c0834` / jumbo `0453ee95` |
| Audio sample sum | Cả 4 combo | `124.04347518575378`, `lied=false`, `noise=0` |
| Turnstile demo (`turnstile-demo.pages.dev`) | 4 bundled combo + Chrome 159 + Edge 151 | 6/6 lấy được token 816–837 ký tự, 0 page error |

**Ghi chú:**
- `math`: `Math.atan(Math.PI) = 1.2626272556789118` và `1 calculation discarded` là kết quả native của V8/Chromium hiện tại; iNooJS không sửa `Math`.
- `proxy`: hash `0453ee95` giống hệt plain Chromium; bảng tham chiếu của CreepJS dùng dữ liệu cũ nên đánh dấu đỏ.
- **Turnstile:** SDK không chứa logic riêng cho bất kỳ captcha nào; trang demo chỉ dùng để kiểm tra worker dưới CSP nghiêm ngặt (`worker-src blob:`, `script-src 'nonce-...'`), Trusted Types và ẩn dấu vết trong `Error.stack` / `Function.prototype.toString`.

### Quy mô SDK

| Thành phần | Số lượng |
|---|---|
| Module bảo vệ | 23 module (10 module bật ở preset `light`, 23 ở preset `full`) |
| GPU / WebGL renderer profiles | 56 profile (AMD / Intel / NVIDIA / ARM / Qualcomm) |
| WebGL info presets | 10 |
| Ngôn ngữ / vùng | 72 locale / 419 region |
| Phụ thuộc runtime | 0 (ESM thuần Node.js `>= 18`) |

---

## Hướng dẫn sử dụng

### Playwright

```js
import { chromium } from "playwright";
import { generateProfile, playwright as inooPlaywright } from "inoojs-fingerprint";

const profile = generateProfile({
  platform: "windows", // "windows" | "android"
  browser: "chrome",   // "chrome" | "edge"
  seed: 12345,
  language: "en-US,en;q=0.9",
  timezone: "America/New_York",
});

const browser = await chromium.launch({ headless: false });
const { context } = await inooPlaywright.createContext(browser, profile);
const page = await context.newPage();

await page.goto("https://example.com");
await browser.close();
```

### Patchright

```js
import { chromium } from "patchright";
import { generateProfile, patchright as inooPatchright } from "inoojs-fingerprint";

const profile = generateProfile({ platform: "windows", browser: "chrome" });

// Context thông thường
const browser = await chromium.launch({ headless: false });
const { context } = await inooPatchright.createContext(browser, profile);

// Hoặc Persistent Context
const { context: persistentCtx } = await inooPatchright.createPersistentContext(
  chromium,
  "./user-data",
  profile,
);
```

### Puppeteer

```js
import puppeteer from "puppeteer";
import { generateProfile, puppeteer as inooPuppeteer } from "inoojs-fingerprint";

const profile = generateProfile({ platform: "windows", browser: "chrome" });
const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();

await inooPuppeteer.applyToPage(page, profile);
// Hoặc áp dụng cho toàn bộ tab hiện tại & tab mới:
// await inooPuppeteer.applyToBrowser(browser, profile);

await page.goto("https://example.com");
```

### Tùy chỉnh module (`preset` & `enables`)

```js
import { ALL_ENABLES, generateProfile } from "inoojs-fingerprint";

const profile = generateProfile({
  preset: "full", // "light" (10 modules, mặc định) | "full" (23 modules)
  platform: "android",
  browser: "chrome",
  enables: {
    webrtc: false,
    audio: false, // Tắt riêng WebRTC & Audio
  },
});
```

---

## Danh sách 23 Module (`ALL_ENABLES`)

<details>
<summary>Xem chi tiết toàn bộ 23 module và preset mặc định</summary>

| Key | Preset | Nhóm | API / Prototype được hook |
|---|---|---|---|
| `navigator` | `light` | Identity | `Navigator.prototype`, `NavigatorUAData.prototype`, `Number.prototype.toFixed` |
| `screen` | `light` | Display | `Screen.prototype`, `window.devicePixelRatio` / kích thước, `VisualViewport`, `ScreenOrientation` |
| `webglParams` | `light` | GPU / 3D | `WebGLRenderingContext` & `WebGL2RenderingContext` (`getParameter`) |
| `webgpu` | `light` | GPU / 3D | `GPU.prototype.requestAdapter`, `GPUAdapter` (`info`, `features`, `limits`) |
| `date` | `light` | Time / Locale | `Date.prototype`, toàn bộ constructor `Intl` (locale, timezone, `resolvedOptions`) |
| `location` | `light` | Geo | `GeolocationCoordinates.prototype` (`latitude`, `longitude`) |
| `media` | `light` | Media Query | `window.matchMedia` (`pointer`, `hover`, `prefers-color-scheme`, `resolution`) |
| `native` | `light` | Anti-Detect | `Function.prototype.toString`, lọc frame nội bộ của wrapper khỏi `Error.stack` |
| `humanLike` | `light` | Automation | `Navigator.prototype.webdriver` (`false`), `Document.prototype.visibilityState` (`"visible"`) |
| `env` | `light` | Custom | `profile.customVars`, `profile.customProtos`, touch events trên mobile |
| `webglRender` | `full` | GPU / 3D | `WebGLRenderingContext` / `WebGL2RenderingContext` (`shaderSource`) |
| `canvas` | `full` | Graphics | `HTMLCanvasElement` (`toDataURL`, `toBlob`), `CanvasRenderingContext2D.getImageData`, `OffscreenCanvas` |
| `audio` | `full` | Audio | `AudioBuffer.prototype.getChannelData`, `AnalyserNode.prototype` |
| `clientRect` | `full` | Layout | `Element.prototype.getClientRects`, `Element.prototype.getBoundingClientRect` |
| `fonts` | `full` | Typography | `FontFaceSet.prototype.check` (`document.fonts.check`) |
| `voice` | `full` | Speech | `SpeechSynthesis.prototype.getVoices` |
| `webrtc` | `full` | Network | `RTCPeerConnection` / ICE servers config |
| `worker` | `full` | Concurrency | `window.Worker`, `window.SharedWorker`, `MessageEvent.prototype.data` |
| `iframe` | `full` | Frames | `HTMLIFrameElement.prototype`, `Document.prototype`, `Node.prototype.appendChild` |
| `plugin` | `full` | Plugins | `Navigator.prototype.plugins` (ẩn Shockwave Flash khi `hideFlash: true`) |
| `feature` | `full` | Compatibility | Hook tương thích feature theo engine (an toàn mặc định) |
| `driver` | `full` | Environment | `outerWidth`/`outerHeight`, `screenX`/`screenLeft`, `originAgentCluster`, `antiDebugger` |
| `trace` | `full` | Debug | `Array.prototype` (chỉ chạy khi đặt `functionTrace: true`) |

</details>

---

## API Reference

<details>
<summary><code>generateProfile(options?)</code> &amp; các hàm export chính</summary>

| Tham số | Kiểu | Mặc định | Mô tả |
|---|---|---|---|
| `preset` | `"light" \| "full"` | `"light"` | `"light"` bật 10 module cốt lõi; `"full"` bật cả 23 module. |
| `platform` | `"windows" \| "android"` | `"windows"` | Hệ điều hành mục tiêu. |
| `browser` | `"chrome" \| "edge"` | `"chrome"` | Trình duyệt mục tiêu. |
| `seed` | `number` | Random 32-bit | Seed cố định giúp tái tạo profile giống hệt nhau. |
| `language` | `string` | `"en-US,en;q=0.9"` | Chuỗi `Accept-Language` và `navigator.languages`. |
| `timezone` | `string` | `"America/New_York"` | Múi giờ IANA (vd: `"Asia/Ho_Chi_Minh"`). |
| `timezoneAuto` | `boolean` | `false` | `true` để giữ múi giờ thật của máy. |
| `location` | `{ lat: number, lng: number }` | `{ lat: 0, lng: 0 }` | Tọa độ GPS giả lập (áp dụng khi khác `0, 0`). |
| `screen` | `object` | Auto | `{ width, height, dpr, colorDepth, pixelDepth, maxTouchPoints, noise, scheme }`. |
| `webglInfo` | `object \| "auto"` | `"auto"` | Tự chọn GPU khớp OS hoặc truyền `{ UNMASKED_VENDOR_WEBGL, UNMASKED_RENDERER_WEBGL }`. |
| `memoryCapacity` | `number \| "auto"` | `"auto"` | RAM (`4` hoặc `8` GB). |
| `processors` | `number \| "auto"` | `"auto"` | Số luồng CPU (`6`, `8`, `10`, `12`, `16`). |
| `enables` | `Record<string, boolean>` | Theo `preset` | Ghi đè bật/tắt từng module trong `ALL_ENABLES`. |
| `humanLike` | `boolean` | `true` | Ẩn `navigator.webdriver` và giữ `visibilityState = "visible"`. |
| `antiDebugger` | `boolean` | `false` | Bỏ `debugger` trong `setInterval`. |
| `disableWorker` | `boolean` | `false` | Chặn `addEventListener` trên Worker. |
| `functionTrace` | `boolean` | `false` | Bật/tắt trace `Array.prototype`. |
| `hideFlash` | `boolean` | `true` | Ẩn Shockwave Flash khỏi `navigator.plugins`. |

**Exports khác:**
- `buildHeaders(profile)` · `buildUserAgentMetadata(profile)` · `buildInitScript(profile, options?)` · `makeKeyId(key, seed?, date?)`
- `logoPath` (đường dẫn tới [`icon/logo.png`](./icon/logo.png))
- `playwright` (`getContextOptions`, `applyToContext`, `createContext`)
- `patchright` (`createContext`, `createPersistentContext`)
- `puppeteer` (`applyToPage`, `applyToBrowser`)

</details>

---

## License

Phát hành theo giấy phép **[MIT](./LICENSE)**.
