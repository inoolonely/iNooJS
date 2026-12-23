import { resolveProfileArg } from "./playwright.js";
import { buildHeaders, buildUserAgentMetadata } from "../core/headers.js";
import { buildInitScript } from "../core/injector.js";

function resolvePlatformName(profile) {
  const os = (profile.os || "").toLowerCase();
  if (os === "android") return "Linux armv81";
  return "Win32";
}

export async function applyToPage(page, profileOrOptions = {}, options = {}) {
  const profile = resolveProfileArg(profileOrOptions);
  const headers = buildHeaders(profile);
  const ua = headers["User-Agent"] || profile.userAgent || "";
  delete headers["User-Agent"];

  if (typeof page.setViewport === "function" && profile.viewport) {
    await page.setViewport({
      width: profile.viewport.width || 1920,
      height: profile.viewport.height || 1080,
      deviceScaleFactor: Number(profile.screen?.dpr) || 1,
      isMobile: Boolean(profile.mobile),
      hasTouch: Boolean(profile.mobile || (profile.screen?.maxTouchPoints || 0) > 0),
    });
  }

  if (typeof page.setExtraHTTPHeaders === "function" && Object.keys(headers).length > 0) {
    await page.setExtraHTTPHeaders(headers);
  }

  const userAgentMetadata = buildUserAgentMetadata(profile);
  const primaryLocale = (profile.language || "en-US")
    .split(",")[0]
    .split(";")[0]
    .trim();

  let cdpApplied = false;
  if (typeof page.createCDPSession === "function") {
    try {
      const client = await page.createCDPSession();
      if (ua) {
        const payload = {
          userAgent: ua,
          acceptLanguage: profile.language || "en-US,en;q=0.9",
          platform: resolvePlatformName(profile),
        };
        if (userAgentMetadata) payload.userAgentMetadata = userAgentMetadata;
        await client.send("Emulation.setUserAgentOverride", payload);
      }
      if (profile.timezone && !profile.timezoneAuto) {
        await client.send("Emulation.setTimezoneOverride", { timezoneId: profile.timezone });
      }
      if (primaryLocale) {
        await client.send("Emulation.setLocaleOverride", { locale: primaryLocale });
      }
      if (
        profile.location &&
        typeof profile.location.lat === "number" &&
        typeof profile.location.lng === "number" &&
        (profile.location.lat !== 0 || profile.location.lng !== 0)
      ) {
        await client.send("Emulation.setGeolocationOverride", {
          latitude: profile.location.lat,
          longitude: profile.location.lng,
          accuracy: 50,
        });
      }
      cdpApplied = true;
    } catch (_) {
      cdpApplied = false;
    }
  }

  if (!cdpApplied && ua && typeof page.setUserAgent === "function") {
    await page.setUserAgent(ua, userAgentMetadata);
  }

  const initScript = buildInitScript(profile, options);
  await page.evaluateOnNewDocument(initScript);
  return { profile, initScript };
}

export async function applyToBrowser(browser, profileOrOptions = {}, options = {}) {
  const profile = resolveProfileArg(profileOrOptions);
  if (typeof browser.pages === "function") {
    const pages = await browser.pages();
    for (const page of pages) {
      await applyToPage(page, profile, options);
    }
  }
  if (typeof browser.on === "function") {
    browser.on("targetcreated", async (target) => {
      try {
        if (typeof target.type === "function" && target.type() !== "page") return;
        const page = typeof target.page === "function" ? await target.page() : null;
        if (page) await applyToPage(page, profile, options);
      } catch (_) {}
    });
  }
  return { profile };
}
