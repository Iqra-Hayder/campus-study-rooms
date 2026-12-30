import { expect, test } from "@playwright/test";

test("student1 logs in, books a room and sees it in the list", async ({ page }) => {
  // A random far-off date so that reruns do not clash with earlier bookings.
  const date = new Date(Date.now() + (30 + Math.random() * 3000) * 86_400_000).toISOString().slice(0, 10);
  const purpose = `End to end check ${Date.now()}`;

  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page.getByRole("heading", { name: "My bookings" })).toBeVisible();

  const fillForm = async () => {
    await page.getByLabel("Study room").selectOption("sr-102");
    await page.getByLabel("Date").fill(date);
    await page.getByLabel("Start time").selectOption("10:00");
    await page.getByLabel("End time").selectOption("11:00");
    await page.getByLabel("Purpose (optional)").fill(purpose);
    await page.getByRole("button", { name: "Book room" }).click();
  };

  await fillForm();
  await expect(page.getByRole("status")).toHaveText("Room booked.");
  const mine = page.getByTestId("booking-list").getByRole("listitem").filter({ hasText: purpose });
  await expect(mine).toHaveCount(1);
  await expect(mine).toContainText("10:00 to 11:00");
  await expect(mine).toContainText("pending");

  // The same slot again: the API answers 409 and the optimistic entry is rolled back.
  await fillForm();
  await expect(page.getByRole("alert").filter({ hasText: "Time slot overlaps" })).toBeVisible();
  await expect(mine).toHaveCount(1);
});
