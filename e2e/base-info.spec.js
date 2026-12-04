import {test, expect} from "./fixtures.js";

test("基準情報を保存・更新でき、再読み込み後も残る", async ({page}) => {
    await page.goto("/");

    const nav = page.getByRole("navigation");
    await nav.getByRole("button", { name: "設定", exact: true }).click();

    await page.getByLabel("基準残高（円）").fill("10000");
    await page.getByLabel("基準日", { exact: true }).fill("2026-11-10");
    await page.getByRole("button", { name: "基準情報を保存する" }).click();
    await expect(page.getByText("基準情報を保存しました")).toBeVisible();

    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".balance-value")).toHaveText("10000");
    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".base-date")).toHaveText("基準日：2026-11-10");

    await page.reload();

    await nav.getByRole("button", { name: "設定", exact: true }).click();

    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".balance-value")).toHaveText("10000");
    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".base-date")).toHaveText("基準日：2026-11-10");

    await page.getByLabel("基準残高（円）").fill("20000");
    await page.getByLabel("基準日", { exact: true }).fill("2026-11-11");
    await page.getByRole("button", { name: "基準情報を保存する" }).click();
    await expect(page.getByText("基準情報を保存しました")).toBeVisible();

    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".balance-value")).toHaveText("20000");
    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".base-date")).toHaveText("基準日：2026-11-11");

    await page.reload();

    await nav.getByRole("button", { name: "設定", exact: true }).click();

    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".balance-value")).toHaveText("20000");
    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".base-date")).toHaveText("基準日：2026-11-11");
});
