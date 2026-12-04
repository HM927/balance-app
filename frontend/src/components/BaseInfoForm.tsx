import { useState } from "react";
import type { FormEvent } from "react";
import type { BaseInfo } from "../types/baseInfo";

type Props = {
    initialValues: BaseInfo | null;
    saving: boolean;
    onSave: (values: BaseInfo) => Promise<void>;
};

export default function BaseInfoForm({
    initialValues,
    saving,
    onSave,
}: Props) {
    const [balance, setBalance] = useState(
        initialValues === null ? "" : String(initialValues.balance),
    );
    const [baseDate, setBaseDate] = useState(
        initialValues === null ? "" : initialValues?.baseDate,
    );
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) {
            return;
        }

        setError("");
        setMessage("");

        const numericBalance = Number(balance);

        if (
            balance.trim() === "" ||
            !Number.isSafeInteger(numericBalance) ||
            baseDate === ""
        ) {
            setError("整数の基準残高と基準日を入力してください");
            return;
        }

        try {
            await onSave({
                balance: numericBalance,
                baseDate,
            });

            setMessage("基準情報を保存しました");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "基準情報の保存に失敗しました"
            );
        }
    }

    return (
        <section
            className="card settings-card"
            aria-labelledby="react-base-info-heading"
        >
            <h3 id="react-base-info-heading">基準情報の設定</h3>

            <p className="helper-text">
                基準日と、その日時点の残高を入力してください。
            </p>

            <form onSubmit={handleSubmit}>
                <fieldset disabled={saving}>
                    <legend>基準残高と基準日</legend>

                    <div className="form-fields">
                        <div>
                            <label htmlFor="base-balance">
                                基準残高（円）
                            </label>
                            <input
                                id="base-balance"
                                type="number"
                                step="1"
                                value={balance}
                                onChange={event => {
                                    setBalance(event.target.value);
                                    setMessage("");
                                }}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="base-date">基準日</label>
                            <input
                                id="base-date"
                                type="date"
                                value={baseDate}
                                onChange={event => {
                                    setBaseDate(event.target.value);
                                    setMessage("");
                                }}
                                required
                            />
                        </div>
                    </div>

                    {error && <p role="alert">{error}</p>}
                    {message && <p role="status">{message}</p>}

                    <button type="submit" className="primary-button">
                        {saving ? "保存中…" : "基準情報を保存する"}
                    </button>
                </fieldset>
            </form>
        </section>
    );
}