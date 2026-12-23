import puppeteer from "puppeteer";
import { generateProfile, puppeteer as inooPuppeteer } from "../index.js";

const profile = generateProfile({
  platform: "windows",
  browser: "chrome",
  language: "en-US,en;q=0.9",
  timezone: "America/New_York",
});

const browser = await puppeteer.launch({ headless: false });
const page = await browser.newPage();

await inooPuppeteer.applyToPage(page, profile);
await page.goto("https://example.com");
console.log("Applied UA:", await page.evaluate(() => navigator.userAgent));

await browser.close();
