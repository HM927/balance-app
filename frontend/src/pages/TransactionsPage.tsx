import TransactionList from "../components/TransactionList";
import TransactionFilters from "../components/TransactionFilters";
import { useTransactions } from "../hooks/useTransactions";
import { useState } from "react";
import TransactionForm from "../components/TransactionForm";
import { addTransaction, updateTransaction } from "../api/transactions";
import type { Transaction, TransactionInput } from "../types/transaction";


type EditorState =
    | {mode: "closed"}
    | {mode : "create"}
    | {mode: "edit"; transaction: Transaction };

const emptyValues: TransactionInput = {
    type: "income",
    date: "",
    amount: 0,
    memo: "",
};

export default function TransactionPage() {
    const {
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
    } = useTransactions();

    const [editor, setEditor] = useState<EditorState>({ mode: "closed"});
    const [dirty, setDirty] = useState(false);
    const [saving, setSaving] = useState(false);

    function canDiscardChanges() {
        return !dirty || window.confirm("未保存の変更を破棄しますか");
    }

    function openCreate() {
        if (saving || editor.mode === "create") {
            return;
        }

        if (!canDiscardChanges()) {
            return;
        }

        setDirty(false);
        setEditor({ mode: "create"});
    }

    function openEdit(transaction: Transaction) {
        if (
            saving ||
            (editor.mode === "edit" &&
                editor.transaction.id === transaction.id
            )
        ) {
            return;
        }

        if (!canDiscardChanges()) {
            return;
        }

        setDirty(false);
        setEditor({ mode: "edit", transaction });
    }

    function closeEditor() {
        if (saving || !canDiscardChanges()) {
            return;
        }

        setDirty(false);
        setEditor({ mode: "closed" });
    }

    async function handleSave(values: TransactionInput) {
        if (editor.mode === "closed" || saving) {
            return;
        }

        setSaving(true);

        try {
            if (editor.mode === "create") {
                await addTransaction(values);
            } else {
                await updateTransaction(editor.transaction.id, values);
            }

            refresh();
            setDirty(false);
            setEditor({ mode: "closed" });
        } finally {
            setSaving(false);
        }
    }

    return (
        <section className="app-main react-transactions" aria-labelledby="react-transactions-heading">
            <div className="page-heading">
                <div>
                    <p className="eyebrow">TRANSACTIONS</p>
                    <h2 id="react-transactions-heading">収支管理</h2>
                </div>
            </div>

            <div className="management-layout">
                {editor.mode !== "closed" && (
                    <TransactionForm
                        key={
                            editor.mode === "edit"
                                ? `edit-${editor.transaction.id}`
                                : "create"
                        }
                        mode={editor.mode}
                        initialValues={
                            editor.mode === "edit"
                                ? editor.transaction
                                : emptyValues
                        }
                        onSave={handleSave}
                        onCancel={closeEditor}
                        onDirtyChange={setDirty}
                    />
                )}

                <section className="card transaction-list-card" aria-labelledby="react-transaction-list-heading">
                    <div className="card-heading">
                        <h3 id="react-transaction-list-heading">収支一覧</h3>
                    </div>
                    <button
                        type="button"
                        className="primary-button open-form-button"
                        onClick={openCreate}
                        disabled={saving}
                    >
                        ＋収支を追加
                    </button>

                    <TransactionFilters
                        type={type}
                        keyword={keyword}
                        onTypeChange={setType}
                        onKeywordChange={setKeyword}
                    />

                    {loading && <p className="transaction-status" role="status">読み込み中です</p>}
                    {error && <p className="transaction-status transaction-error" role="alert">{error}</p>}
                    {deleteError && <p className="transaction-status transaction-error" role="alert">{deleteError}</p>}

                    {!loading && !error && (
                        <>
                            <p className="transaction-result-count" role="status">{transactions.length}件</p>

                            {transactions.length === 0 ? (
                                <p className="empty-state">条件に一致する収支はありません</p>
                            ) : (
                                <TransactionList
                                    transactions={transactions}
                                    onDelete={handleDelete}
                                    onEdit={openEdit}
                                    editingId={editor.mode === "edit" ? editor.transaction.id : undefined}
                                />
                            )}
                        </>
                    )}
                </section>
            </div>
        </section>
    );
}
