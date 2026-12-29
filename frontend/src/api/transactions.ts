import type { Transaction, TransactionInput } from "../types/transaction";
import { API_BASE_URL } from "./config";

type SearchConditions = {
    type?: "income" | "expense" | "";
    keyword?: string;
};

export async function fetchTransactions(
    conditions: SearchConditions = {}
) : Promise<Transaction[]> {
    const params = new URLSearchParams();

    if(conditions.type) {
        params.set("type", conditions.type);
    }

    if(conditions.keyword) {
        params.set("keyword", conditions.keyword);
    }

    const response = await fetch(`${API_BASE_URL}/transactions?${params.toString()}`);

    if (!response.ok) {
        throw new Error("収支の取得に失敗しました");
    }

    return response.json();
}

export async function deleteTransaction(id: number) {
    const response = await fetch(
        `${API_BASE_URL}/transactions/${id}`,
        { method: "DELETE"},
    );

    if (response.status === 404) {
        throw new Error("対象の収支が見つかりません");
    }

    if (!response.ok) {
        throw new Error("収支の削除に失敗しました");
    }
}

export async function addTransaction(
    values: TransactionInput,
): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/transactions`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(values),
        },
    );

    if (!response.ok) {
        throw new Error("収支の追加に失敗しました")
    }
}

export async function updateTransaction(
    id: number,
    values: TransactionInput,
): Promise<void> {
    const response = await fetch(
        `${API_BASE_URL}/transactions/${id}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(values),
        },
    );

    if (response.status === 404) {
        throw new Error("対象の収支が見つかりません");
    }

    if (!response.ok) {
        throw new Error("収支の更新に失敗しました");
    }
}