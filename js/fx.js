const FX_CACHE_KEY = "avocado_lagoon_fx_cache_v2";

function readCache() {
  try {
    const raw = localStorage.getItem(FX_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeCache(cache) {
  try {
    localStorage.setItem(FX_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignorieren falls Storage voll
  }
}

export function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export async function fetchDailyEurToGbp(dateStr = "", fallbackRate = 0.8368, forceRefresh = false) {
  const today = getTodayIso();
  const requestedDate = dateStr && dateStr <= today ? dateStr : today;
  const cache = readCache();

  if (!forceRefresh && cache[requestedDate] && cache[requestedDate].rate > 0) {
    return {
      rate: cache[requestedDate].rate,
      date: cache[requestedDate].date,
      source: "Tageskurs (gecacht)"
    };
  }

  // 1. Primär: Frankfurter API v2 (offizielle EZB-Referenzkurse, tagesgebunden)
  const isToday = requestedDate === today;
  const endpoints = isToday
    ? [
        "https://api.frankfurter.dev/v2/rate/eur/gbp",
        "https://api.frankfurter.app/latest?from=EUR&to=GBP"
      ]
    : [
        `https://api.frankfurter.dev/v2/rate/eur/gbp?date=${requestedDate}`,
        `https://api.frankfurter.app/${requestedDate}?from=EUR&to=GBP`
      ];

  for (const url of endpoints) {
    try {
      const res = await fetch(url);
      if (!res.ok) continue;
      const data = await res.json();
      const rate = typeof data?.rate === "number" ? data.rate : data?.rates?.GBP;
      const effectiveDate = data?.date || requestedDate;
      if (Number.isFinite(rate) && rate > 0) {
        cache[requestedDate] = { rate, date: effectiveDate };
        writeCache(cache);
        return {
          rate,
          date: effectiveDate,
          source: `EZB ${formatDateShort(effectiveDate)}`
        };
      }
    } catch {
      // nächsten Endpoint probieren
    }
  }

  return {
    rate: fallbackRate,
    date: requestedDate,
    source: "Offline-Fallback"
  };
}

export function toEur(amount, currency, eurToGbpRate, bufferPct = 0) {
  const safeRate = eurToGbpRate > 0 ? eurToGbpRate : 0.8368;
  const val = Number.isFinite(amount) ? amount : 0;
  if (currency === "GBP") {
    const baseEur = val / safeRate;
    const bufferedEur = baseEur * (1 + Math.max(0, bufferPct) / 100);
    return { baseEur, bufferedEur };
  }
  return { baseEur: val, bufferedEur: val };
}

export function toGbp(amount, currency, eurToGbpRate) {
  const safeRate = eurToGbpRate > 0 ? eurToGbpRate : 0.8368;
  const val = Number.isFinite(amount) ? amount : 0;
  return currency === "GBP" ? val : val * safeRate;
}

export function formatMoney(amount, currency = "EUR") {
  const value = Number.isFinite(amount) ? amount : 0;
  const locale = currency === "GBP" ? "en-GB" : "de-DE";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
}

export function formatDateShort(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || "-";
  const [y, m, d] = isoDate.split("-");
  return `${d}.${m}.${y}`;
}
