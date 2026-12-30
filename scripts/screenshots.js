// Saves the submission screenshots. Usage: node scripts/screenshots.js [site-url]
const { chromium } = require("@playwright/test");

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const out = "evidence/screenshots";

(async () => {
  const browser = await chromium.launch({ channel: "chrome" });
  const open = async (viewport) => (await browser.newContext({ baseURL: base, viewport })).newPage();
  const page = await open({ width: 1280, height: 800 });

  const shot = async (name, path, target = page) => {
    if (path) await target.goto(path, { waitUntil: "networkidle" });
    await target.screenshot({ path: `${out}/${name}.png`, fullPage: true });
    console.log(name);
  };
  const login = async (username) => {
    await page.context().clearCookies();
    await page.goto("/login", { waitUntil: "networkidle" });
    await page.getByLabel("Username").fill(username);
    await page.getByLabel("Password").fill("pass1234");
    await page.getByRole("button", { name: "Log in" }).click();
    await page.waitForURL("**/dashboard");
    await page.waitForLoadState("networkidle");
  };

  await shot("01-home", "/");
  await shot("02-study-rooms", "/resources");
  await shot("03-search", "/resources?q=library");
  await shot("04-room-detail", "/resources/sr-101");
  await shot("05-room-not-found", "/resources/does-not-exist");
  await shot("06-login", "/login");

  await login("student1");
  const date = new Date(Date.now() + (3 + Math.random() * 20) * 86_400_000).toISOString().slice(0, 10);
  const book = async () => {
    await page.getByLabel("Study room").selectOption("cs-11");
    await page.getByLabel("Date").fill(date);
    await page.getByLabel("Start time").selectOption("09:00");
    await page.getByLabel("End time").selectOption("11:00");
    await page.getByLabel("Purpose (optional)").fill("Final year project meeting");
    await page.getByRole("button", { name: "Book room" }).click();
    await page.waitForLoadState("networkidle");
  };
  await book();
  await page.getByRole("status").or(page.getByRole("alert").filter({ hasText: "taken" })).first().waitFor();
  await shot("07-my-bookings");
  await book();
  await page.getByRole("alert").filter({ hasText: "overlaps" }).waitFor();
  await shot("08-overlap-409");

  await login("staff1");
  await shot("09-staff-desk", "/staff");
  await shot("10-health", "/api/health");

  const phone = await open({ width: 390, height: 844 });
  await shot("11-phone", "/resources", phone);

  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
