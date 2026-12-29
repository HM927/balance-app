import type { BaseInfo } from "../types/baseInfo";
import { API_BASE_URL } from "./config";

export async function fetchBaseInfo(): Promise<BaseInfo | null> {
    const response = await fetch(`${API_BASE_URL}/base-info`);

    if (response.status === 404) {
        return null
    }

    if (!response.ok) {
        throw new Error("基本情報の取得に失敗しました");
    }

    return response.json();
}

export async function saveBaseInfo(values: BaseInfo): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/base-info`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
    });

    if(!response.ok) {
        throw new Error("基本情報の保存に失敗しました");
    }
}