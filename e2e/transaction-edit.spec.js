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
    await expect(page.locator("#transactionCount")).toHaveText("2件");
    await page.getByRole("navigation").getByRole("button", {
        name: "収支管理", exact: true
    }).click();
});

test("現在値を編集して保存でき、再読み込み後も残る", async ({ page }) => {
    const list = page.locator("#transactionList");
    await list.getByRole("listitem").filter({ hasText: "給料" })
        .getByRole("button", { name: "編集", exact: true }).click();

    await expect(page.locator("#transactionFormPanel")).toBeVisible();
    await expect(page.locator("#transactionType")).toHaveValue("income");
    await expect(page.locator("#transactionDate")).toHaveValue("2026-11-11");
    await expect(page.locator("#transactionAmount")).toHaveValue("3000");
    await expect(page.locator("#transactionMemo")).toHaveValue("給料");

    await page.locator("#transactionAmount").fill("5000");
    await page.locator("#transactionMemo").fill("給料の修正");
    await page.locator("#addTransactionButton").click();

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

    await page.locator("#transactionList").getByRole("listitem")
        .filter({ hasText: "給料" })
        .getByRole("button", { name: "編集", exact: true }).click();

    await page.locator("#transactionAmount").fill("99999");
    await page.locator("#transactionMemo").fill("保存しない変更");
    await page.getByRole("button", { name: "キャンセル", exact: true }).click();

    await expect(page.locator("#transactionFormPanel")).toBeHidden();
    const afterResponse = await request.get(`${API_URL}/transactions`);
    expect(afterResponse.status()).toBe(200);
    expect(await afterResponse.json()).toEqual(before);
});

test("編集後も検索条件を維持し、変更を残高へ反映する", async ({ page }) => {
    const nav = page.getByRole("navigation");
    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();
    await page.locator('#calendar [data-date="2026-11-12"]').click();
    await expect(page.locator("#calculatedBalanceDisplay")).toHaveText("11000円");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();
    const tabs = page.getByRole("group", { name: "収支の種別" });
    await tabs.getByRole("button", { name: "支出", exact: true }).click();
    await page.getByLabel("メモを検索").fill("食費");

    const list = page.locator("#transactionList");
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await list.getByRole("button", { name: "編集", exact: true }).click();
    await page.locator("#transactionAmount").fill("2500");
    await page.locator("#transactionMemo").fill("交通費");
    await page.locator("#addTransactionButton").click();

    // 支出は保存されたが、「食費」の検索には一致しなくなる。
    await expect(page.locator("#transactionCount")).toHaveText("0件");
    await expect(list.getByRole("listitem")).toHaveCount(0);
    await expect(page.locator("#transactionEmptyMessage")).toBeVisible();
    await expect(page.getByLabel("メモを検索")).toHaveValue("食費");
    await expect(tabs.getByRole("button", { name: "支出", exact: true }))
        .toHaveAttribute("aria-pressed", "true");

    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();
    await page.locator('#calendar [data-date="2026-11-12"]').click();
    await expect(page.locator("#calculatedBalanceDisplay")).toHaveText("10500円");
    await expect(page.locator("#selected-date-transactionList")).toContainText("交通費");
    await expect(page.locator("#selected-date-transactionList")).toContainText("2500円");
});
