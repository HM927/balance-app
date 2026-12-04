import { useCallback, useState, useRef } from "react";
import CalendarGrid from "../components/CalendarGrid";
import { fetchBaseInfo } from "../api/baseInfo";
import { fetchTransactions } from "../api/transactions";
import { calculateBalance } from "../../js/balance.js";
import type { Transaction } from "../types/transaction";
import TransactionList from "../components/TransactionList";

export default function CalendarPage() {
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const [balance, setBalance] = useState<number | null>(null);
    const [dayTransactions, setDayTransactions] = useState<Transaction[]>([]);

    const latestRequest = useRef(0);

    const handleDateSelect = useCallback(async (date: string) => {
        const request = ++latestRequest.current;

        setSelectedDate(date);
        setBalance(null);
        setDayTransactions([]);
        setMessage("取得中…");

        try {
            const baseInfo = await fetchBaseInfo();
            if (request !== latestRequest.current) return;

            if (baseInfo === null) {
                setMessage("設定画面で基準情報を登録してください");
                return;
            }

            const transactions = await fetchTransactions();
            if (request !== latestRequest.current) return;

            setBalance(calculateBalance(baseInfo, transactions, date));
            setMessage("");
            setDayTransactions(
                transactions.filter((transaction) => transaction.date === date),
            );
        } catch {
            setMessage("基本情報を取得できませんでした");
        }
    }, []);

    return (
        <section className="app-main" aria-labelledby="react-calendar-heading">
            <div className="page-heading">
                <div>
                    <p className="eyebrow">CALENDAR</p>
                    <h2 id="react-calendar-heading">カレンダー</h2>
                </div>
            </div>
            <div className="calendar-layout">
                <section className="card calendar-card" aria-label="日付の選択">
                    <CalendarGrid onDateSelect={handleDateSelect} />
                </section>
                <div className="selected-day-panel">
                    <section className="card calculator-card" aria-labelledby="react-selected-date-heading">
                        <h3 id="react-selected-date-heading">指定日の残高</h3>
                        <p className="balance-caption">予想残高</p>
                        <p className="calculated-balance" aria-live="polite">
                            {balance === null ? "未設定" : `${balance}円`}
                        </p>
                        <p className="helper-text">{selectedDate ?? "日付を選択してください"}</p>
                        <p className="helper-text" aria-live="polite">{message}</p>
                    </section>
                    <section
                        className="card transaction-list-card"
                        aria-labelledby="react-selected-date-transaction-list-heading"
                    >
                        <div className="card-heading">
                            <h3 id="react-selected-date-transaction-list-heading">収支一覧</h3>
                        </div>
                        <TransactionList
                            id="react-selected-date-transactionList"
                            ariaLabel="選択日の収支"
                            transactions={dayTransactions}
                        />
                    </section>
                </div>
            </div>
        </section>
    );
}
