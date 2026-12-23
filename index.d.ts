export const ALL_ENABLES: string[];
export const LIGHT_ENABLES: string[];
export const logoPath: string;

export interface ProfileOptions {
  preset?: "light" | "full";
  platform?: "windows" | "android";
  browser?: "chrome" | "edge";
  seed?: number;
  factorSeed?: string;
  userAgent?: string;
  browserVersion?: string;
  language?: string;
  timezone?: string;
  timezoneAuto?: boolean;
  location?: { lat: number; lng: number };
  webrtc?: string;
  screen?: {
    width?: number;
    height?: number;
    dpr?: number;
    colorDepth?: number;
    pixelDepth?: number;
    maxTouchPoints?: number;
    noise?: number;
    scheme?: "no-preference" | "light" | "dark";
  };
  webglInfo?: Record<string, unknown> | "auto";
  memoryCapacity?: number | "auto";
  processors?: number | "auto";
  enables?: Record<string, boolean>;
  humanLike?: boolean;
  antiDebugger?: boolean;
  disableWorker?: boolean;
  functionTrace?: boolean;
  hideFlash?: boolean;
  doNotTrack?: boolean;
  javaEnabled?: boolean;
  customVars?: Array<{ path: string; value: unknown }>;
  customProtos?: Array<{ name: string; properties: Array<{ key: string; value: unknown; type: string }> }>;
}

export interface FingerprintProfile extends Record<string, unknown> {
  id: string;
  name: string;
  preset: "light" | "full";
  seed: number;
  os: string;
  deviceType: string;
  userAgent: string;
  language: string;
  timezone: string;
  viewport: { width: number; height: number };
  enables: Record<string, boolean>;
}

export function generateProfile(options?: ProfileOptions): FingerprintProfile;
export function makeKeyId(key: string, seed?: number, date?: Date): string;
export function buildHeaders(profile: FingerprintProfile): Record<string, string>;
export function buildUserAgentMetadata(profile: FingerprintProfile): Record<string, unknown> | undefined;
export function buildInitScript(profile: FingerprintProfile, options?: { enables?: Record<string, boolean> }): string;

export namespace playwright {
  export function getContextOptions(profile: FingerprintProfile, overrides?: Record<string, unknown>): Record<string, unknown>;
  export function applyToContext(context: unknown, profile: FingerprintProfile | ProfileOptions, options?: { enables?: Record<string, boolean> }): Promise<{ profile: FingerprintProfile; initScript: string }>;
  export function createContext(browser: unknown, profileOrOptions?: FingerprintProfile | ProfileOptions, contextOverrides?: Record<string, unknown>): Promise<{ context: unknown; profile: FingerprintProfile }>;
}

export namespace patchright {
  export function getContextOptions(profile: FingerprintProfile, overrides?: Record<string, unknown>): Record<string, unknown>;
  export function applyToContext(context: unknown, profile: FingerprintProfile | ProfileOptions, options?: { enables?: Record<string, boolean> }): Promise<{ profile: FingerprintProfile; initScript: string }>;
  export function createContext(browser: unknown, profileOrOptions?: FingerprintProfile | ProfileOptions, contextOverrides?: Record<string, unknown>): Promise<{ context: unknown; profile: FingerprintProfile }>;
  export function createPersistentContext(chromium: unknown, userDataDir: string, profileOrOptions?: FingerprintProfile | ProfileOptions, launchOverrides?: Record<string, unknown>): Promise<{ context: unknown; profile: FingerprintProfile }>;
}

export namespace puppeteer {
  export function applyToPage(page: unknown, profileOrOptions?: FingerprintProfile | ProfileOptions, options?: { enables?: Record<string, boolean> }): Promise<{ profile: FingerprintProfile; initScript: string }>;
  export function applyToBrowser(browser: unknown, profileOrOptions?: FingerprintProfile | ProfileOptions, options?: { enables?: Record<string, boolean> }): Promise<{ profile: FingerprintProfile }>;
}
