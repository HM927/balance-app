import type { BaseInfo } from "../src/types/baseInfo";
import type { Transaction } from "../src/types/transaction";

export function calculateBalance(
    baseInfo: BaseInfo,
    transactions: Transaction[],
    targetDate: string,
): number;
