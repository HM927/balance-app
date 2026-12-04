import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { TransactionInput } from "../types/transaction";

type Props = {
    mode: "create" | "edit";
    initialValues: TransactionInput;
    onSave: (values: TransactionInput) => Promise<void>
    onCancel: () => void;
    onDirtyChange: (dirty: boolean) => void;
};

export default function TransactionForm({
    mode,
    initialValues,
    onSave,
    onCancel,
    onDirtyChange,
}: Props) {
    const [type, setType] = useState(initialValues.type);
    const [date, setDate] = useState(initialValues.date);
    const [amount, setAmount] = useState(
        initialValues.amount === 0 ? "" : String(initialValues.amount),
    );
    const [memo, setMemo] = useState(initialValues.memo);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const initialAmount = initialValues.amount === 0 ? "" : String(initialValues.amount);

    const dirty =
        type !== initialValues.type ||
        date !== initialValues.date ||
        amount !== initialAmount ||
        memo !== initialValues.memo;

    useEffect(() => {
        onDirtyChange(dirty);
    }, [dirty, onDirtyChange]);

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (saving) {
            return;
        }

        const numericAmount = Number(amount);

        if (
            date === "" ||
            !Number.isSafeInteger(numericAmount) ||
            numericAmount <= 0 ||
            memo.trim() === ""
        ) {
            setError("日付、1円以上の整数の金額、メモを入力してください");
            return;
        }

        setSaving(true);
        setError("");

        try {
            await onSave({
                type,
                date,
                amount: numericAmount,
                memo: memo.trim(),
            });
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "収支の保存に失敗しました"
            );
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="card transaction-form-card" aria-labelledby="react-transaction-form-heading">
            <h3 id="react-transaction-form-heading">{mode === "create" ? "収支を追加" : "収支を編集"}</h3>
            <form onSubmit={handleSubmit}>
                <fieldset disabled={saving}>
                    <legend>収支情報</legend>

                    <div className="form-fields">
                        <div>
                            <label htmlFor="transaction-type">種別</label>
                            <select
                                id="transaction-type"
                                value={type}
                                onChange={event =>
                                    setType(
                                        event.target.value === "income"
                                            ? "income"
                                            : "expense",
                                    )
                                }
                            >
                                <option value="income">収入</option>
                                <option value="expense">支出</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="transaction-date">日付</label>
                            <input
                                id="transaction-date"
                                type="date"
                                value={date}
                                onChange={event => setDate(event.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="transaction-amount">金額（円）</label>
                            <input
                                id="transaction-amount"
                                type="number"
                                min="1"
                                step="1"
                                value={amount}
                                onChange={event => setAmount(event.target.value)}
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor="transaction-memo">メモ</label>
                            <input
                                id="transaction-memo"
                                type="text"
                                value={memo}
                                onChange={event => setMemo(event.target.value)}
                                required
                            />
                        </div>

                    </div>

                    {error && <p className="transaction-error" role="alert">{error}</p>}

                    <div className="transaction-form-actions">

                        <button type="submit" className="primary-button">{
                            saving
                            ? "保存中"
                            : mode === "create"
                                ? "収支を追加する"
                                : "変更を保存する"}
                        </button>

                        <button type="button" className="secondary-button" onClick={onCancel}>キャンセル</button>
                    </div>
                </fieldset>
            </form>
        </section>
    );
}