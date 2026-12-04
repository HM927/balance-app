import { useEffect, useState } from "react";
import type { Transaction } from "../types/transaction";
import { fetchTransactions, deleteTransaction } from "../api/transactions";

export function useTransactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [type, setType] = useState<"" | "income" | "expense">("");
    const [keyword, setKeyword] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteError, setDeleteError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0)

    function refresh() {
        setRefreshKey(previous => previous + 1);
    }

    useEffect(() => {
        let ignore = false;

        async function loadTransactions() {
            setLoading(true);
            setError("");

            try {
                const data = await fetchTransactions({
                    type,
                    keyword: keyword.trim(),
                });

                if (!ignore) {
                    setTransactions(data);
                }
            } catch {
                if (!ignore) {
                    setError("収支の取得に失敗しました");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadTransactions();

        return () => {
            ignore = true;
        };
    }, [type, keyword, refreshKey]);

    async function handleDelete(id: number) {
        setDeleteError("");

        try {
            await deleteTransaction(id);
            refresh();
        } catch (error) {
            setDeleteError(
                error instanceof Error
                    ? error.message
                    : "収支の削除に失敗しました",
            );
        }
    }

    return {
        transactions,
        type,
        setType,
        keyword,
        setKeyword,
        loading,
        error,
        deleteError,
        handleDelete,
        refresh,
    };
}