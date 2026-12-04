import {test, expect} from "./fixtures.js";

test("複数保存でき、削除ができる", async ({page}) => {
    await page.clock.install({
        time: new Date("2026-11-15T12:00:00+09:00"),
    });

    await page.goto("/");

    const nav = page.getByRole("navigation");
    await nav.getByRole("button", { name: "設定", exact: true }).click();

    await page.getByLabel("基準残高（円）").fill("10000");
    await page.getByLabel("基準日", { exact: true }).fill("2026-11-10");
    await page.getByRole("button", { name: "基準情報を保存する" }).click();
    await expect(page.getByText("基準情報を保存しました")).toBeVisible();
    await expect(page.getByRole("region", { name: "保存した内容" }).locator(".base-date")).toHaveText("基準日：2026-11-10");

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await page.getByRole("button", { name: "＋収支を追加", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();

    await page.getByLabel("種別", { exact: true }).selectOption("income");
    await page.getByLabel("日付", { exact: true }).fill("2026-11-11");
    await page.getByLabel("金額（円）").fill("3000");
    await page.getByLabel("メモ", { exact: true }).fill("給料");
    await page.getByRole("button", { name: "収支を追加する", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("1件");

    await page.getByRole("button", { name: "＋収支を追加", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支を追加" })).toBeVisible();
    await page.getByLabel("種別", { exact: true }).selectOption("expense");
    await page.getByLabel("日付", { exact: true }).fill("2026-11-12");
    await page.getByLabel("金額（円）").fill("2000");
    await page.getByLabel("メモ", { exact: true }).fill("食費");
    await page.getByRole("button", { name: "収支を追加する", exact: true }).click();
    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("2件");

    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();

    await page.getByRole("cell", { name: "November 12, 2026", exact: true }).click();
    await expect(page.getByRole("region", { name: "指定日の残高" }).locator(".calculated-balance")).toHaveText("11000円");
    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    const list = page.getByRole("list", { name: "検索結果の収支" });

    await expect(list.getByRole("listitem")).toHaveCount(2);
    await expect(list.locator(".transaction-date")).toHaveText(["2026-11-11", "2026-11-12"]);
    await expect(list.locator(".transaction-type")).toHaveText(["収入", "支出"]);
    await expect(list.locator(".transaction-amount")).toHaveText(["3000円", "2000円"]);
    await expect(list.locator(".transaction-memo")).toHaveText(["給料", "食費"]);

    await page.reload();

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await expect(list.getByRole("listitem")).toHaveCount(2);
    await expect(list.locator(".transaction-date")).toHaveText(["2026-11-11", "2026-11-12"]);
    await expect(list.locator(".transaction-type")).toHaveText(["収入", "支出"]);
    await expect(list.locator(".transaction-amount")).toHaveText(["3000円", "2000円"]);
    await expect(list.locator(".transaction-memo")).toHaveText(["給料", "食費"]);

    await list.getByRole("listitem").first().getByRole("button", { name: "削除" }).click();
    await expect(list.getByRole("listitem")).toHaveCount(1);

    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();

    await page.getByRole("cell", { name: "November 12, 2026", exact: true }).click();
    await expect(page.getByRole("region", { name: "指定日の残高" }).locator(".calculated-balance")).toHaveText("8000円");
    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list.locator(".transaction-date")).toHaveText(["2026-11-12"]);
    await expect(list.locator(".transaction-type")).toHaveText(["支出"]);
    await expect(list.locator(".transaction-amount")).toHaveText(["2000円"]);
    await expect(list.locator(".transaction-memo")).toHaveText(["食費"]);

    await page.reload();

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list.locator(".transaction-date")).toHaveText(["2026-11-12"]);
    await expect(list.locator(".transaction-type")).toHaveText(["支出"]);
    await expect(list.locator(".transaction-amount")).toHaveText(["2000円"]);
    await expect(list.locator(".transaction-memo")).toHaveText(["食費"]);

    await list.getByRole("listitem").first().getByRole("button", { name: "削除" }).click();
    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");

    await nav.getByRole("button", { name: "カレンダー", exact: true }).click();

    await page.getByRole("cell", { name: "November 12, 2026", exact: true }).click();
    await expect(page.getByRole("region", { name: "指定日の残高" }).locator(".calculated-balance")).toHaveText("10000円");
    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");

    await page.reload();

    await nav.getByRole("button", { name: "収支管理", exact: true }).click();

    await expect(page.getByRole("region", { name: "収支管理" }).getByRole("status")).toHaveText("0件");
});
