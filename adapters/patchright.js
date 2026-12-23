import {
  resolveProfileArg,
  getContextOptions,
  applyToContext,
  createContext,
} from "./playwright.js";

export { getContextOptions, applyToContext, createContext };

export async function createPersistentContext(
  chromium,
  userDataDir,
  profileOrOptions = {},
  launchOverrides = {},
) {
  const profile = resolveProfileArg(profileOrOptions);
  const contextOptions = getContextOptions(profile, launchOverrides);
  const context = await chromium.launchPersistentContext(userDataDir, contextOptions);
  await applyToContext(context, profile);
  return { context, profile };
}
