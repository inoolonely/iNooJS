import { fileURLToPath } from "node:url";

export {
  DATASETS,
  ALL_ENABLES,
  LIGHT_ENABLES,
  PLATFORM_DEFINITIONS,
  CHROMIUM_VERSIONS,
  generateProfile,
  makeKeyId,
  parseUA,
  buildUA,
  buildProfilePayload,
  resolveWebGLInfo,
  resolveScreen,
  resolveFactors,
  makeGPUProfile,
  Rng,
  hashcode,
} from "./core/profile.js";

export {
  isClientHintsEnabled,
  buildHeaders,
  buildUserAgentMetadata,
} from "./core/headers.js";

export {
  getWindowJsSource,
  buildInitScript,
} from "./core/injector.js";

export * as playwright from "./adapters/playwright.js";
export * as patchright from "./adapters/patchright.js";
export * as puppeteer from "./adapters/puppeteer.js";

export const logoPath = fileURLToPath(new URL("./icon/logo.png", import.meta.url));
