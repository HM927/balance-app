import { test, expect, API_URL } from "./fixtures.js";

test.beforeEach(async ({ page, request }) => {
    const transactions = [
        { type: "income", amount: 3000, date: "2026-11-11", memo: "給料" },
        { type: "expense", amount: 2000, date: "2026-11-12", memo: "食費" }
    ];

    for (const transaction of transactions) {
        const response = await request.post(`${API_URL}/transactions`, { data: transaction });
        expect(response.ok()).toBeTruthy();
    }

    await page.clock.install({ time: new Date("2026-11-15T12:00:00+09:00") });
    await page.goto("/");
    await page.getByRole("navigation").getByRole("button", {
        name: "収支管理", exact: true
    }).click();
    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("2件");
});

test("現在値を編集して保存でき、再読み込み後も残る", async ({ page }) => {
    const list = page.getByRole("list", { name: "検索結果の収支" });
    await list.getByRole("listitem").filter({ hasText: "給料" })
        .getByRole("button", { name: "編集", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支を編集" })).toBeVisible();
    await expect(page.getByLabel("種別", { exact: true })).toHaveValue("income");
    await expect(page.getByLabel("日付", { exact: true })).toHaveValue("2026-11-11");
    await expect(page.getByLabel("金額（円）")).toHaveValue("3000");
    await expect(page.getByLabel("メモ", { exact: true })).toHaveValue("給料");

    await page.getByLabel("金額（円）").fill("5000");
    await page.getByLabel("メモ", { exact: true }).fill("給料の修正");
    await page.getByRole("button", { name: "変更を保存する", exact: true }).click();

    const editedRow = list.getByRole("listitem").filter({ hasText: "給料の修正" });
    await expect(editedRow).toContainText("5000円");
    await expect(list.getByRole("listitem")).toHaveCount(2);

    await page.reload();
    await page.getByRole("navigation").getByRole("button", {
        name: "収支管理", exact: true
    }).click();

    await expect(editedRow).toContainText("5000円");
    await expect(list.getByRole("listitem")).toHaveCount(2);
});

test("編集をキャンセルしてもDBは変わらない", async ({ page, request }) => {
    const beforeResponse = await request.get(`${API_URL}/transactions`);
    expect(beforeResponse.status()).toBe(200);
    const before = await beforeResponse.json();

    await page.getByRole("list", { name: "検索結果の収支" }).getByRole("listitem")
        .filter({ hasText: "給料" })
        .getByRole("button", { name: "編集", exact: true }).click();

    await page.getByLabel("金額（円）").fill("99999");
    await page.getByLabel("メモ", { exact: true }).fill("保存しない変更");
    page.once("dialog", dialog => dialog.accept());
    await page.getByRole("button", { name: "キャンセル", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支を編集" })).toBeHidden();
    const afterResponse = await request.get(`${API_URL}/transactions`);
    expect(afterResponse.status()).toBe(200);
    expect(await afterResponse.json()).toEqual(before);
});

test("編集後も検索条件を維持し、変更を残高へ反映する", async ({ page }) => {
    const nav = page.getByRole("navigation");
    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();
    await page.getByRole("cell", { name: "November 12, 2026", exact: true }).click();
    await expect(page.getByRole("region", { name: "指定日の残高" }).locator(".calculated-balance")).toHaveText("11000円");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();
    const tabs = page.getByRole("group", { name: "収支の種別" });
    await tabs.getByRole("button", { name: "支出", exact: true }).click();
    await page.getByLabel("メモを検索").fill("食費");

    const list = page.getByRole("list", { name: "検索結果の収支" });
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await list.getByRole("button", { name: "編集", exact: true }).click();
    await page.getByLabel("金額（円）").fill("2500");
    await page.getByLabel("メモ", { exact: true }).fill("交通費");
    await page.getByRole("button", { name: "変更を保存する", exact: true }).click();

    // 支出は保存されたが、「食費」の検索には一致しなくなる。
    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");
    await expect(list.getByRole("listitem")).toHaveCount(0);
    await expect(page.getByText("条件に一致する収支はありません", { exact: true })).toBeVisible();
    await expect(page.getByLabel("メモを検索")).toHaveValue("食費");
    await expect(tabs.getByRole("button", { name: "支出", exact: true }))
        .toHaveAttribute("aria-pressed", "true");

    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();
    await page.getByRole("cell", { name: "November 12, 2026", exact: true }).click();
    await expect(page.getByRole("region", { name: "指定日の残高" }).locator(".calculated-balance")).toHaveText("10500円");
    await expect(page.getByRole("list", { name: "選択日の収支" })).toContainText("交通費");
    await expect(page.getByRole("list", { name: "選択日の収支" })).toContainText("2500円");
});
