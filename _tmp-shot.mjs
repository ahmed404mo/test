import { chromium } from "playwright";

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1200 } });
await page.goto("http://localhost:3000/", { waitUntil: "load", timeout: 60000 });
await page.waitForTimeout(1500);

const play = page.locator("button").filter({ hasText: "العب" }).first();
await play.hover();
await page.waitForTimeout(200);

const state = await play.evaluate((el) => {
  const btnStyle = getComputedStyle(el);
  const shine = el.querySelector(".animate-shine, [class*=translate-x-full]");
  return {
    btnTransform: btnStyle.transform,
    btnTransition: btnStyle.transitionDuration,
    shineAnimation: shine ? getComputedStyle(shine).animationName : "NO-SHINE",
    shineTransform: shine ? getComputedStyle(shine).transform : null,
  };
});
console.log(JSON.stringify(state, null, 2));
await page.screenshot({ path: "C:/Users/SMART/AppData/Local/Temp/opencode/shine-hover.png" });
await browser.close();
