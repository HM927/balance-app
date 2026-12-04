import { useState } from "react";
import SeettingsPages from "./pages/SettingsPage";
import TransactionPage from "./pages/TransactionsPage";
import CalendarPage from "./pages/CalendarPage";

const pages = [
    {
        id: "calendar",
        label: "カレンダー",
        Component: CalendarPage,
        icon: (
            <>
                <rect x="3" y="5" width="18" height="16" rx="3" />
                <path d="M7 3v4m10-4v4M3 11h18m-13 4h2m4 0h2m-8 3h2" />
            </>
        ),
    },
    {
        id: "transactions",
        label: "収支管理",
        Component: TransactionPage,
        icon: <path d="M4 7h15m-4-4 4 4-4 4M20 17H5m4-4-4 4 4 4" />,
    },
    {
        id: "settings",
        label: "設定",
        Component: SeettingsPages,
        icon: (
            <>
                <path d="M4 6h16M4 12h16M4 18h16" />
                <circle cx="8" cy="6" r="2" fill="currentColor" />
                <circle cx="16" cy="12" r="2" fill="currentColor" />
                <circle cx="10" cy="18" r="2" fill="currentColor" />
            </>
        ),
    },
] as const;

type PageId = (typeof pages)[number]["id"];

export default function App() {
    const [activePage, setActivePage] = useState<PageId>("calendar");

    return (
        <>
            <main className="app-main">
                {pages.map(({ id, Component }) => (
                    <div key={id} id={`${id}-panel`} hidden={activePage !== id}>
                        <Component />
                    </div>
                ))}
            </main>

            <nav className="bottom-nav" aria-label="メインナビゲーション">
                {pages.map(({ id, label, icon }) => (
                    <button
                        key={id}
                        type="button"
                        aria-controls={`${id}-panel`}
                        aria-current={activePage === id ? "true" :  undefined}
                        onClick={() => setActivePage(id)}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                            {icon}
                        </svg>
                        <span>{label}</span>
                    </button>
                ))}
            </nav>
        </>
    );
}
