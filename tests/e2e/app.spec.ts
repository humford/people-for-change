import { expect, test } from "@playwright/test";

test("home page loads core chrome", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /propose it\. argue it\. vote it forward\./i })).toBeVisible();
  await expect(page.getByRole("link", { name: /submit a proposal/i })).toBeVisible();
});
