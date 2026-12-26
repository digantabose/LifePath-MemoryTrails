import { CurrencyCode } from '../types';

export interface CurrencyMeta {
  code: CurrencyCode;
  symbol: string;
  label: string;
  rateFromUsd: number;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', symbol: '$', label: 'US Dollar', rateFromUsd: 1 },
  { code: 'EUR', symbol: '€', label: 'Euro', rateFromUsd: 0.92 },
  { code: 'GBP', symbol: '£', label: 'British Pound', rateFromUsd: 0.79 },
  { code: 'JPY', symbol: '¥', label: 'Japanese Yen', rateFromUsd: 155 },
  { code: 'INR', symbol: '₹', label: 'Indian Rupee', rateFromUsd: 84 },
  { code: 'BDT', symbol: '৳', label: 'Bangladeshi Taka', rateFromUsd: 119 },
  { code: 'CAD', symbol: 'CA$', label: 'Canadian Dollar', rateFromUsd: 1.38 },
  { code: 'AUD', symbol: 'A$', label: 'Australian Dollar', rateFromUsd: 1.52 },
];

const RATE_MAP: Record<CurrencyCode, CurrencyMeta> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c]),
) as Record<CurrencyCode, CurrencyMeta>;

export function convertCurrency(amount: number, from: CurrencyCode, to: CurrencyCode): number {
  if (!Number.isFinite(amount)) return 0;
  if (from === to) return amount;
  const fromRate = RATE_MAP[from]?.rateFromUsd ?? 1;
  const toRate = RATE_MAP[to]?.rateFromUsd ?? 1;
  return (amount / fromRate) * toRate;
}

export function formatMoney(amount: number, code: CurrencyCode): string {
  const meta = RATE_MAP[code] ?? RATE_MAP.USD;
  const digits = code === 'JPY' ? 0 : 2;
  return `${meta.symbol}${amount.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}
