export function isClientHintsEnabled(profile) {
  return Boolean(profile && Array.isArray(profile.brands) && profile.brands.length > 0);
}

function resolvePlatformName(profile) {
  if (profile.platform) return profile.platform;
  const os = (profile.uaInfo?.os?.name || profile.os || "").toLowerCase();
  if (os.includes("android")) return "Android";
  return "Windows";
}

export function buildHeaders(profile) {
  if (!profile) return {};
  const headers = {};
  const ua = profile.userAgent || "";
  const lang = profile.language || "";

  if (lang) headers["Accept-Language"] = lang;
  if (ua) headers["User-Agent"] = ua;

  if (ua && isClientHintsEnabled(profile)) {
    const brandsStr = profile.brands.map((b) => `"${b.brand}";v="${b.version}"`).join(", ");
    const platformStr = resolvePlatformName(profile);
    const isMobile = profile.mobile ? "?1" : "?0";

    let arch = profile.arch || "x86";
    let bitness = profile.bitness || "64";
    if (ua.includes("Win64") || ua.includes("x64") || ua.includes("WOW64")) {
      arch = "x86";
      bitness = "64";
    } else if (ua.includes("arm") || ua.includes("aarch64")) {
      arch = "arm";
      bitness = "64";
    }

    const platformVer = profile.platformVersion || "15.0.0";
    const fullVer =
      profile.uaFullVersion && profile.uaFullVersion.split(".").length >= 4
        ? profile.uaFullVersion
        : profile.uaInfo?.browser?.version || "";

    headers["Sec-Ch-Ua"] = brandsStr;
    headers["Sec-Ch-Ua-Mobile"] = isMobile;
    headers["Sec-Ch-Ua-Platform"] = `"${platformStr}"`;
    headers["Sec-Ch-Ua-Platform-Version"] = `"${platformVer}"`;
    headers["Sec-Ch-Ua-Arch"] = `"${arch}"`;
    headers["Sec-Ch-Ua-Bitness"] = `"${bitness}"`;
    if (fullVer) headers["Sec-Ch-Ua-Full-Version"] = `"${fullVer}"`;
    if (Array.isArray(profile.fullVersionList) && profile.fullVersionList.length) {
      headers["Sec-Ch-Ua-Full-Version-List"] = profile.fullVersionList
        .map((b) => `"${b.brand}";v="${b.version}"`)
        .join(", ");
    }
  }

  return headers;
}

export function buildUserAgentMetadata(profile) {
  if (!profile || !isClientHintsEnabled(profile)) return undefined;
  const platform = resolvePlatformName(profile);
  const fullVersion =
    profile.uaFullVersion || profile.uaInfo?.browser?.version || "";
  return {
    brands: profile.brands.map((b) => ({ brand: String(b.brand), version: String(b.version) })),
    fullVersionList: Array.isArray(profile.fullVersionList)
      ? profile.fullVersionList.map((b) => ({
          brand: String(b.brand),
          version: String(b.version),
        }))
      : [],
    fullVersion,
    platform,
    platformVersion: profile.platformVersion || "15.0.0",
    architecture: profile.arch || "x86",
    model: profile.model || "",
    mobile: Boolean(profile.mobile),
    bitness: String(profile.bitness || "64"),
    wow64: false,
  };
}
