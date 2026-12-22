import { toEur, getTodayIso } from "./fx.js";
import { resolveClubByPrefix } from "./clubs.js";

export function normalizeStatus(rawStatus) {
  if (rawStatus === "Geliefert") return "Delivered";
  if (rawStatus === "Storniert") return "Collected/Ban";
  if (["Gelistet", "Transfer offen", "Delivered", "Collected/Ban"].includes(rawStatus)) {
    return rawStatus;
  }
  return "Gelistet";
}

export function normalizeTicket(ticket, fallbackRate = 0.8368) {
  const matchedClub = ticket.clubLogo ? null : resolveClubByPrefix(ticket.club);
  return {
    id: ticket.id || `tkt-${Date.now()}`,
    club: ticket.club || "Unbekannter Verein",
    clubLogo: ticket.clubLogo || matchedClub?.logo || "",
    match: ticket.match || "",
    section: ticket.section || "",
    date: ticket.date || getTodayIso(),
    buyAmount: Number.isFinite(Number(ticket.buyAmount))
      ? Number(ticket.buyAmount)
      : Number(ticket.buyGbp) || 0,
    buyCurrency: ticket.buyCurrency === "EUR" ? "EUR" : "GBP",
    sellAmount: Number.isFinite(Number(ticket.sellAmount))
      ? Number(ticket.sellAmount)
      : Number(ticket.sellEur) || 0,
    sellCurrency: ticket.sellCurrency === "GBP" ? "GBP" : "EUR",
    fxRate: Number(ticket.fxRate) > 0 ? Number(ticket.fxRate) : fallbackRate,
    status: normalizeStatus(ticket.status)
  };
}

export function enrichTicket(ticket, fallbackRate, bufferPct) {
  const norm = normalizeTicket(ticket, fallbackRate);
  const rate = norm.fxRate > 0 ? norm.fxRate : fallbackRate;

  const buyCalc = toEur(norm.buyAmount, norm.buyCurrency, rate, bufferPct);
  const sellCalc = toEur(norm.sellAmount, norm.sellCurrency, rate, 0);

  const isBanned = norm.status === "Collected/Ban";
  const effectiveSellEur = isBanned ? 0 : sellCalc.baseEur;
  const profitEur = isBanned ? -buyCalc.bufferedEur : effectiveSellEur - buyCalc.bufferedEur;
  const marginPct = !isBanned && effectiveSellEur > 0
    ? (profitEur / effectiveSellEur) * 100
    : isBanned
      ? -100
      : 0;

  return {
    ...norm,
    fxRate: rate,
    buyBaseEur: buyCalc.baseEur,
    buyBufferedEur: buyCalc.bufferedEur,
    sellEur: sellCalc.baseEur,
    effectiveSellEur,
    profitEur,
    marginPct,
    isBanned
  };
}

export function summarizeTickets(enrichedRows) {
  return enrichedRows.reduce(
    (acc, row) => {
      acc.count += 1;
      acc.totalBuyEur += row.buyBufferedEur;
      acc.totalSellEur += row.effectiveSellEur;
      acc.totalProfitEur += row.profitEur;
      return acc;
    },
    { count: 0, totalBuyEur: 0, totalSellEur: 0, totalProfitEur: 0 }
  );
}
