import {test, expect} from "./fixtures.js";

test("日付未入力時", async ({page}) => {
    await page.goto("/");

    const nav = page.getByRole("navigation");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await page.getByRole("button", { name: "＋収支を追加", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await page.getByLabel("種別", { exact: true }).selectOption("income");
    await page.getByLabel("金額（円）").fill("3000");
    await page.getByLabel("メモ", { exact: true }).fill("給料");
    await page.getByRole("button", { name: "収支を追加する", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");
});

test("金額未入力時", async ({page}) => {
    await page.goto("/");

    const nav = page.getByRole("navigation");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await page.getByRole("button", { name: "＋収支を追加", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await page.getByLabel("種別", { exact: true }).selectOption("income");
    await page.getByLabel("日付", { exact: true }).fill("2026-11-11");
    await page.getByLabel("メモ", { exact: true }).fill("給料");
    await page.getByRole("button", { name: "収支を追加する", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");
});

test("メモ未入力時", async ({page}) => {
    await page.goto("/");

    const nav = page.getByRole("navigation");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await page.getByRole("button", { name: "＋収支を追加", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await page.getByLabel("種別", { exact: true }).selectOption("income");
    await page.getByLabel("日付", { exact: true }).fill("2026-11-11");
    await page.getByLabel("金額（円）").fill("3000");
    await page.getByRole("button", { name: "収支を追加する", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");
});

test("金額が0円", async ({page}) => {
    await page.goto("/");

    const nav = page.getByRole("navigation");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await page.getByRole("button", { name: "＋収支を追加", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await page.getByLabel("種別", { exact: true }).selectOption("income");
    await page.getByLabel("日付", { exact: true }).fill("2026-11-11");
    await page.getByLabel("金額（円）").fill("0");
    await page.getByLabel("メモ", { exact: true }).fill("給料");
    await page.getByRole("button", { name: "収支を追加する", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");
});
