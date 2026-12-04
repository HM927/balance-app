type TransactionType = "" | "income" | "expense";

type Props = {
    type: TransactionType;
    keyword: string;
    onTypeChange: (type: TransactionType) => void;
    onKeywordChange: (keyword: string) => void;
};

export default function TransactionFilters({
    type,
    keyword,
    onTypeChange,
    onKeywordChange,
}: Props) {
    return (
        <div className="transaction-filter-controls">
            <div className="transaction-type-tabs" role="group" aria-label="収支の種別">
                <button type="button" aria-pressed={type === ""} onClick={() => onTypeChange("")}>すべて</button>
                <button type="button" aria-pressed={type === "income"} onClick={() => onTypeChange("income")}>収入</button>
                <button type="button" aria-pressed={type === "expense"} onClick={() => onTypeChange("expense")}>支出</button>
            </div>

            <div className="transaction-search-controls">
                <div>
                    <label htmlFor="transaction-search">メモを検索</label>
                    <input
                        id="transaction-search"
                        type="search"
                        value={keyword}
                        onChange={event => onKeywordChange(event.target.value)}
                        placeholder="例：給料、食費"
                    />
                </div>
            </div>
        </div>
    );
}
