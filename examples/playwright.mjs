import { chromium } from "playwright";
import { generateProfile, playwright as inooPlaywright } from "../index.js";

const profile = generateProfile({
  platform: "windows",
  browser: "chrome",
  language: "en-US,en;q=0.9",
  timezone: "America/New_York",
});

const browser = await chromium.launch({ headless: false });
const { context } = await inooPlaywright.createContext(browser, profile);
const page = await context.newPage();

await page.goto("https://example.com");
console.log("Applied UA:", await page.evaluate(() => navigator.userAgent));

await browser.close();
