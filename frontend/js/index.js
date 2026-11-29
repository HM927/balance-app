import { initTransactionList } from "./transaction-list.js";
import { fetchBaseInfo, saveBaseInfo } from "./api.js";

const balanceInput = document.getElementById("balanceInput");
const baseDateInput = document.getElementById("baseDateInput");
const saveButton = document.getElementById("saveButton");
const balanceDisplay = document.getElementById("balanceDisplay");
const baseDateDisplay = document.getElementById("baseDateDisplay");

function getBaseInfo() {
    return {
        balance: Number(balanceInput.value),
        baseDate: baseDateInput.value
    };
}

function showBaseInfo(baseInfo) {
    balanceDisplay.textContent = baseInfo.balance;
    baseDateDisplay.textContent = baseInfo.baseDate;
}

saveButton.addEventListener("click", async () => {
    if (balanceInput.value === "" || baseDateInput.value === "") {
        return;
    }
    
    const baseInfo = getBaseInfo();
    await saveBaseInfo(baseInfo);

    const savedBaseInfo = await fetchBaseInfo();

    if(savedBaseInfo !== null) {
        showBaseInfo(savedBaseInfo);
    }
});

const savedBaseInfo = await fetchBaseInfo();

if (savedBaseInfo !== null) {
    showBaseInfo(savedBaseInfo);
}

await initTransactionList()