import { generateProfile } from "../core/profile.js";
import { buildHeaders } from "../core/headers.js";
import { buildInitScript } from "../core/injector.js";

function isProfileObject(value) {
  return Boolean(value && typeof value === "object" && value.uaInfo && value.userAgent);
}

export function resolveProfileArg(profileOrOptions = {}, browserVersion) {
  if (isProfileObject(profileOrOptions)) return profileOrOptions;
  const options = { ...(profileOrOptions || {}) };
  if (browserVersion && !options.userAgent && !options.browserVersion) {
    options.browserVersion = browserVersion;
  }
  return generateProfile(options);
}

export function getContextOptions(profile, overrides = {}) {
  const headers = buildHeaders(profile);
  delete headers["User-Agent"];

  const primaryLocale = (profile.language || "en-US")
    .split(",")[0]
    .split(";")[0]
    .trim();

  const contextOptions = {
    userAgent: profile.userAgent,
    locale: primaryLocale || "en-US",
    viewport: profile.viewport || {
      width: profile.screen?.width || 1920,
      height: profile.screen?.height || 1080,
    },
    deviceScaleFactor: Number(profile.screen?.dpr) || 1,
    isMobile: Boolean(profile.mobile),
    hasTouch: Boolean(profile.mobile || (profile.screen?.maxTouchPoints || 0) > 0),
    extraHTTPHeaders: headers,
  };

  if (profile.timezone && !profile.timezoneAuto) {
    contextOptions.timezoneId = profile.timezone;
  }

  const scheme = profile.screen?.scheme;
  if (scheme === "light" || scheme === "dark") {
    contextOptions.colorScheme = scheme;
  }

  if (
    profile.location &&
    typeof profile.location.lat === "number" &&
    typeof profile.location.lng === "number" &&
    (profile.location.lat !== 0 || profile.location.lng !== 0)
  ) {
    contextOptions.geolocation = {
      latitude: profile.location.lat,
      longitude: profile.location.lng,
    };
    contextOptions.permissions = ["geolocation"];
  }

  return {
    ...contextOptions,
    ...overrides,
    extraHTTPHeaders: {
      ...contextOptions.extraHTTPHeaders,
      ...(overrides.extraHTTPHeaders || {}),
    },
  };
}

export async function applyToContext(context, profile, options = {}) {
  const resolved = resolveProfileArg(profile);
  const initScript = buildInitScript(resolved, options);
  await context.addInitScript(initScript);
  return { profile: resolved, initScript };
}

export async function createContext(browser, profileOrOptions = {}, contextOverrides = {}) {
  const browserVersion =
    browser && typeof browser.version === "function" ? await browser.version() : undefined;
  const profile = resolveProfileArg(profileOrOptions, browserVersion);
  const contextOptions = getContextOptions(profile, contextOverrides);
  const context = await browser.newContext(contextOptions);
  await applyToContext(context, profile);
  return { context, profile };
}
