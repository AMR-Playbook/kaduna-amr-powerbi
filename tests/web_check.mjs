// Opens the web report in a headless browser at phone and computer widths.
//   npm install playwright && npx playwright install chromium && node tests/web_check.mjs
// It checks numbers against the answer key, and that nothing runs off the screen.
import { createRequire } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
import assert from "node:assert/strict";
import fs from "node:fs";

const { chromium } = createRequire(process.env.PLAYWRIGHT_FROM || import.meta.url)("playwright");
const web = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "web");
const url = f => pathToFileURL(path.join(web, f.split("#")[0])).href + (f.includes("#") ? "#" + f.split("#")[1] : "");
const shots = process.env.SHOTS;
if (shots) fs.mkdirSync(shots, { recursive: true });

const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const errors = [];
for (const [name, width, height] of [["phone", 360, 740], ["computer", 1280, 900]]) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.on("pageerror", e => errors.push(String(e)));
  page.on("console", m => m.type() === "error" && errors.push(m.text()));
  const pick = async (key, value) => page.locator(`select[data-k="${key}"]:visible`).first().selectOption(value);
  for (const f of ["index.html#antibiogram", "index.html#first", "index.html#management", "evidence.html"]) {
    await page.goto("about:blank");
    await page.goto(url(f));
    // Devices have different fonts, so also check with text about 10% wider.
    if (name === "phone") {
      const wide = await page.addStyleTag({ content: "body *{letter-spacing:.05em!important}" });
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert.ok(over <= 0, `${f} is ${over}px too wide with a wide font`);
      await wide.evaluate(x => x.remove());
    }
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    assert.ok(extra <= 0, `${f} is ${extra}px too wide at ${width}px`);
    const banner = await page.locator(".banner").innerText(), body = await page.locator("body").innerText();
    if (f.startsWith("evidence")) {
      assert.match(banner, /^REAL/); assert.match(body, /34 of 42/); assert.ok(!/HOSP-|susceptible/.test(body));
    } else {
      assert.match(banner, /^SYNTHETIC PRACTICE DATA/); assert.ok(!/64,500|34 of 42/.test(body), "real figure on a synthetic page");
    }
    for (const el of await page.locator("nav a, select:visible").all()) {
      const b = await el.boundingBox(); assert.ok(b.height >= 40, "a control is too small to tap");
    }
    if (shots) await page.screenshot({ path: path.join(shots, `${name}-${f.replace(/.*#|\.html/g, "")}.png`), fullPage: true });
  }

  // Antibiogram: E. coli and ceftriaxone in 2024 must be 118 susceptible of 326 (36%).
  await page.goto("about:blank"); await page.goto(url("index.html#antibiogram"));
  await pick("year", "2024");
  if (name === "computer") {
    await page.locator('button[data-o="Escherichia coli"][data-a="Ceftriaxone"]').click();
    assert.match(await page.locator("#detail").innerText(), /36\.2% susceptible: 118 of 326/);
    await pick("specimen", "Stool");
    const small = page.locator(".grid button.few");
    assert.ok(await small.count() > 0);
    for (const t of await small.allInnerTexts()) { assert.ok(!t.includes("%")); assert.ok(Number(t.replace(/\D/g, "")) < 30); }
  } else {
    await pick("organism", "Escherichia coli");
    assert.match(await page.locator("#main").innerText(), /118 susceptible of 326 tested/);
  }

  // Which antibiotic first: sorted, 30 or more tested, no screening test, re-ranks when the specimen changes.
  await page.goto("about:blank"); await page.goto(url("index.html#first"));
  const read = async () => (await page.locator("#ranked li").allInnerTexts()).map(t => {
    const [, k, n] = t.replace(/,/g, "").match(/(\d+) of (\d+) tested/); return { name: t.split("\n")[0], k: +k, n: +n };
  });
  const before = await read();
  await pick("specimen", "Urine");
  const after = await read();
  assert.notDeepEqual(before.map(x => x.name), after.map(x => x.name));
  for (const list of [before, after]) for (let i = 0; i < list.length; i++) {
    assert.ok(list[i].n >= 30); assert.ok(!i || list[i - 1].k / list[i - 1].n >= list[i].k / list[i].n);
  }
  const text = await page.locator("#main").innerText();
  assert.ok(!/MRSA/.test(text)); assert.match(text, /What worked for: Urine/);
  assert.ok(!(await page.locator("#ranked").innerText()).includes("Linezolid"));

  // Management: the totals must match the answer key.
  await page.goto("about:blank"); await page.goto(url("index.html#management"));
  assert.match(await page.locator("#turn").innerText(), /All\s+3\.49\s+9,108/);
  assert.match(await page.locator("#mdr").innerText(), /ICU\s+93\.5%/);
  assert.match(await page.locator("#mdr").innerText(), /All\s+85\.7%/);
  assert.match(await page.locator("#main").innerText(), /94,454 tests/);
  assert.equal(await page.locator("#trends li").count(), 6);
  // No table may hide a column off the side of a phone.
  for (const w of await page.locator("table:visible").evaluateAll(a => a.map(x => x.getBoundingClientRect().right - innerWidth))) assert.ok(w <= 0);
  await page.close();
  console.log(`PASS  ${name}, ${width} px`);
}
await browser.close();
assert.deepEqual(errors, []);
console.log("PASS  web report");
