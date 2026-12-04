export type Transaction = {
    id: number;
    type: "income" | "expense";
    amount: number;
    date: string;
    memo: string;
};

export type TransactionInput = Omit<Transaction, "id">;