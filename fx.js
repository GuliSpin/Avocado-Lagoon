export function gbpToEur(gbpAmount, eurToGbpRate, bufferPercent = 0) {
  const safeRate = eurToGbpRate > 0 ? eurToGbpRate : 0.84;
  const baseEur = gbpAmount / safeRate;
  const bufferedEur = baseEur * (1 + bufferPercent / 100);
  return { baseEur, bufferedEur };
}

export function eurToGbp(eurAmount, eurToGbpRate) {
  const safeRate = eurToGbpRate > 0 ? eurToGbpRate : 0.84;
  return eurAmount * safeRate;
}

export function formatMoney(amount, currency = "EUR", locale = "de-DE") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}
