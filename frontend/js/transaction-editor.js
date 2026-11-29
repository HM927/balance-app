import { refreshTransactionList } from "./transaction-list";
import { addTransaction, updateTransaction } from "./api";

const transactionType = document.getElementById("transactionType");
const transactionDate = document.getElementById("transactionDate");
const transactionAmount = document.getElementById("transactionAmount");
const transactionMemo = document.getElementById("transactionMemo");
const addTransactionButton = document.getElementById("addTransactionButton");
const transactionList = document.getElementById("transactionList");

const transactionFormPanel = document.getElementById("transactionFormPanel");
const openTransactionFormButton = document.getElementById("openTransactionFormButton");
const cancelTransactionButton = document.getElementById("cancelTransactionButton");

function getTransaction() {
    return {
        type: transactionType.value,
        date: transactionDate.value,
        amount: Number(transactionAmount.value),
        memo: transactionMemo.value
    };
}

addTransactionButton.addEventListener("click", async () => {
    const transaction = getTransaction();

    if (transaction.date === "" || transaction.amount === 0 || transaction.memo === "") {
        return;
    }

    if (editingTransactionId === null) {
        await addTransaction(transaction);
    }
    else {
        await updateTransaction(editingTransactionId, transaction);
    }
    await refreshTransactionList();
});



openTransactionFormButton.addEventListener("click", () => {
    openCreateTransaction();
});

cancelTransactionButton.addEventListener("click", () => {
    transactionFormPanel.hidden = true;
});

let editingTransactionId = null;

function openCreateTransaction() {
    editingTransactionId = null;

    transactionType.value = "income";
    transactionDate.value = "";
    transactionAmount.value = "";
    transactionMemo.value = "";

    document.getElementById("transaction-form-heading").textContent = "収支を追加";
    addTransactionButton.textContent = "収支を追加する";

    transactionFormPanel.hidden = false;
    transactionType.focus();
}

export function openEditTransaction(transaction) {
    editingTransactionId = transaction.id;

    transactionType.value = transaction.type;
    transactionDate.value = transaction.date;
    transactionAmount.value = transaction.amount;
    transactionMemo.value = transaction.memo;

    document.getElementById("transaction-form-heading").textContent = "収支を編集";
    addTransactionButton.textContent = "収支を編集する";

    transactionFormPanel.hidden = false;
    transactionType.focus();
}