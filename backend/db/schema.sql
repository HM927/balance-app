CREATE TABLE public.base_info (
    id integer PRIMARY KEY,
    balance bigint NOT NULL,
    base_date date NOT NULL,
    CONSTRAINT base_info_id_check CHECK (id = 1)
);

CREATE TABLE public.transactions (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type varchar(7) NOT NULL,
    amount bigint NOT NULL,
    transaction_date date NOT NULL,
    memo text NOT NULL,
    CONSTRAINT transactions_type_check
        CHECK (type IN ('income', 'expense')),
    CONSTRAINT transactions_amount_check
        CHECK (amount > 0),
    CONSTRAINT transactions_memo_check
        CHECK (length(trim(memo)) > 0)
);