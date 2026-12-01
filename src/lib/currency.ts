export type CurrencyCode = "USD" | "EUR" | "GBP" | "PKR";

export const CURRENCY_CONFIG: Record<CurrencyCode, { symbol: string; rate: number; decimals: number }> = {
  USD: { symbol: "$", rate: 1, decimals: 2 },
  EUR: { symbol: "€", rate: 0.92, decimals: 2 },
  GBP: { symbol: "£", rate: 0.79, decimals: 2 },
  PKR: { symbol: "Rs. ", rate: 278, decimals: 0 },
};

export function formatPrice(amountUsd: number, currency: CurrencyCode = "USD"): string {
  const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.USD;
  const converted = amountUsd * cfg.rate;
  const formatted = converted.toLocaleString("en-US", {
    minimumFractionDigits: cfg.decimals === 0 ? 0 : converted % 1 === 0 ? 0 : 2,
    maximumFractionDigits: cfg.decimals,
  });
  return `${cfg.symbol}${formatted}`;
}
