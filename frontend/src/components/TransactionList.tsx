import type { Transaction } from "../types/transaction";

type Props = {
    transactions: Transaction[];
    onDelete?: (id: number) => void;
    onEdit?: (transaction: Transaction) => void;
    editingId?: number;
    id?: string;
    ariaLabel?: string;
};

export default function TransactionList({
    transactions,
    onDelete,
    onEdit,
    editingId,
    id,
    ariaLabel = "検索結果の収支",
}: Props) {
    return (
        <ul id={id} className="transaction-list" aria-label={ariaLabel}>
            {transactions.map(transaction => (
                <li
                    key={transaction.id}
                    className={`transaction-item ${transaction.type}${editingId === transaction.id ? " is-editing" : ""}`}
                >
                    <span className="transaction-details">
                        <span className="transaction-date">{transaction.date}</span>
                        <span className="transaction-type">
                            {transaction.type === "income" ? "収入" : "支出"}
                        </span>
                        <span className="transaction-amount">{transaction.amount}円</span>
                        <span className="transaction-memo">{transaction.memo}</span>
                    </span>
                    {(onDelete || onEdit) && (
                        <span className="transaction-actions">
                            {onDelete && (
                                <button
                                    type="button"
                                    className="delete-button"
                                    onClick={() => onDelete(transaction.id)}
                                >
                                    削除
                                </button>
                            )}
                            {onEdit && (
                                <button
                                    type="button"
                                    className="edit-button"
                                    onClick={() => onEdit(transaction)}
                                >
                                    編集
                                </button>
                            )}
                        </span>
                    )}
                </li>
            ))}
        </ul>
    );
}
