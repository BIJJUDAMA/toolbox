import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const demo = new URL("index.html", import.meta.url).href;
const browser = await chromium.launch();
const errors = [];

async function checkWidth(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  assert.ok(overflow <= 0, `Horizontal overflow of ${overflow}px`);
}

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 940 }, colorScheme: "light" });
  page.on("pageerror", error => errors.push(error));
  const input = page.getByLabel("New name");
  const count = page.getByRole("status");
  const undo = page.getByRole("button", { name: "Undo import" });

  for (const view of ["before", "after"]) {
    await page.goto(view === "before" ? demo + "?before" : demo);
    await checkWidth(page);
    if (process.argv.includes("--capture")) {
      const path = fileURLToPath(new URL(view + ".png", import.meta.url));
      await page.screenshot({ path, fullPage: true });
    }
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    assert.ok(await input.evaluate(node => node.matches(":focus-visible")));
    await input.fill("  Tide POOLS.wav ");
    await page.keyboard.press("Enter");
    assert.equal(await input.getAttribute("aria-invalid"), "true");
    assert.match(await page.getByRole("alert").innerText(), /taken/);
    assert.equal(await count.innerText(), "3 of 4 imported");
    await input.fill("Reeds");
    await page.keyboard.press("Enter");
    assert.ok(await page.getByRole("heading", { name: "Reeds.wav" }).isVisible());
    assert.equal(await count.innerText(), "4 of 4 imported");
    assert.ok(await undo.evaluate(node => node.matches(":focus")));
    await page.keyboard.press("Space");
    assert.equal(await count.innerText(), "3 of 4 imported");
    assert.ok(await input.evaluate(node => node.matches(":focus")));
  }

  await page.setViewportSize({ width: 1024, height: 760 });
  await checkWidth(page);
  const paper = () => page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await paper();
  await page.getByLabel("Theme").selectOption({ label: "Dark" });
  assert.notEqual(await paper(), light);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByLabel("Theme").selectOption({ label: "Light" });
  assert.equal(await paper(), light);
  await page.getByLabel("Theme").selectOption({ label: "System" });
  assert.notEqual(await paper(), light);

  const phone = await browser.newPage({
    viewport: { width: 320, height: 568 }, hasTouch: true, colorScheme: "dark", reducedMotion: "reduce"
  });
  phone.on("pageerror", error => errors.push(error));
  await phone.goto(demo);
  await phone.addStyleTag({ content: ":root { font-size: 200% }" });
  const submit = phone.getByRole("button", { name: "Import copy" });
  assert.equal(await submit.evaluate(node => getComputedStyle(node).transitionDuration), "0s");
  await phone.getByLabel("New name").fill(" ");
  await submit.tap();
  assert.match(await phone.getByRole("alert").innerText(), /Enter a name/);
  await checkWidth(phone);
  await phone.getByLabel("New name").fill("W".repeat(60));
  await submit.tap();
  assert.equal(await phone.getByRole("status").innerText(), "4 of 4 imported");
  await checkWidth(phone);
  assert.deepEqual(errors, []);
  console.log("Passed keyboard recovery, undo, themes, touch, reduced motion and reflow checks.");
} finally {
  await browser.close();
}
