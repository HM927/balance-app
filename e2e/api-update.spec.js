import { test, expect, API_URL } from "./fixtures.js";

test.beforeEach(async ({ request }) => {
    const transactions = [
        { type: "income", amount: 3000, date: "2026-11-11", memo: "給料" },
        { type: "expense", amount: 2000, date: "2026-11-12", memo: "食費" }
    ];

    for (const transaction of transactions) {
        const response = await request.post(`${API_URL}/transactions`, { data: transaction });
        expect(response.ok()).toBeTruthy();
    }
});

test("指定した収支だけ更新し、ID・件数・他の収支は変わらない", async ({ request }) => {
    const beforeResponse = await request.get(`${API_URL}/transactions`);
    expect(beforeResponse.status()).toBe(200);
    const before = await beforeResponse.json();
    const target = before.find(transaction => transaction.memo === "給料");
    const other = before.find(transaction => transaction.memo === "食費");

    const changes = {
        type: "expense",
        amount: 1500,
        date: "2026-11-13",
        memo: "交通費"
    };

    const response = await request.put(`${API_URL}/transactions/${target.id}`, {
        data: changes
    });
    expect(response.status()).toBe(204);

    const afterResponse = await request.get(`${API_URL}/transactions`);
    expect(afterResponse.status()).toBe(200);
    const after = await afterResponse.json();

    expect(after).toHaveLength(2);
    expect(after.find(transaction => transaction.id === target.id)).toEqual({
        id: target.id,
        ...changes
    });
    expect(after.find(transaction => transaction.id === other.id)).toEqual(other);
});

test("存在しないIDの更新は404になり、データは変わらない", async ({ request }) => {
    const beforeResponse = await request.get(`${API_URL}/transactions`);
    expect(beforeResponse.status()).toBe(200);
    const before = await beforeResponse.json();
    const missingId = Math.max(...before.map(transaction => transaction.id)) + 1;

    const response = await request.put(`${API_URL}/transactions/${missingId}`, {
        data: { type: "income", amount: 5000, date: "2026-11-11", memo: "存在しない収支" }
    });
    expect(response.status()).toBe(404);

    const afterResponse = await request.get(`${API_URL}/transactions`);
    expect(afterResponse.status()).toBe(200);
    expect(await afterResponse.json()).toEqual(before);
});
