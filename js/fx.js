export function gbpToEur(gbpAmount, eurToGbpRate, bufferPct = 0) {
  const safeRate = eurToGbpRate > 0 ? eurToGbpRate : 0.8368;
  const baseEur = gbpAmount / safeRate;
  const bufferedEur = baseEur * (1 + Math.max(0, bufferPct) / 100);
  return { baseEur, bufferedEur };
}

export function eurToGbp(eurAmount, eurToGbpRate) {
  const safeRate = eurToGbpRate > 0 ? eurToGbpRate : 0.8368;
  return eurAmount * safeRate;
}

export function formatMoney(amount, currency = "EUR", locale = "de-DE") {
  const value = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}
