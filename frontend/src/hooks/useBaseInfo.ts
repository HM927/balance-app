import { useEffect, useState } from "react";
import type { BaseInfo } from "../types/baseInfo";
import { fetchBaseInfo, saveBaseInfo } from "../api/baseInfo";

export function useBaseInfo() {
    const [baseInfo, setBaseInfo] = useState<BaseInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError]= useState("");
    const [saving, setSaving] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);
    const [loaded, setLoaded] = useState(false);

    function refresh() {
        setRefreshKey(previouse => previouse + 1);
    }

    useEffect(() => {
        let ignore = false;

        async function loadBaseInfo() {
            setLoading(true);
            setError("");

            try {
                const data = await fetchBaseInfo();

                if (!ignore) {
                    setBaseInfo(data);
                    setLoaded(true);
                }
            } catch {
                if (!ignore) {
                    setError("基本情報の取得に失敗しました");
                }
            } finally {
                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadBaseInfo();

        return () => {
            ignore = true;
        };
    }, [refreshKey]);

    async function save(values: BaseInfo) {
        setSaving(true);

        try {
            await saveBaseInfo(values);
            refresh();
        } finally {
            setSaving(false);
        }
    }

    return {
        baseInfo,
        loaded,
        loading,
        error,
        saving,
        save,
        refresh,
    };
}