import { gbpToEur } from "./fx.js";

export function enrichTicket(ticket, rate, bufferPercent) {
  const buyGbp = Number(ticket.buyGbp) || 0;
  const sellEur = Number(ticket.sellEur) || 0;
  const { baseEur, bufferedEur } = gbpToEur(buyGbp, rate, bufferPercent);
  const profitEur = sellEur - bufferedEur;
  const marginPct = sellEur > 0 ? (profitEur / sellEur) * 100 : 0;

  return {
    ...ticket,
    buyGbp,
    sellEur,
    buyBaseEur: baseEur,
    buyBufferedEur: bufferedEur,
    profitEur,
    marginPct
  };
}

export function summarizeTickets(enrichedTickets) {
  return enrichedTickets.reduce(
    (acc, item) => {
      acc.count += 1;
      acc.totalBuyEur += item.buyBufferedEur;
      acc.totalSellEur += item.sellEur;
      acc.totalProfitEur += item.profitEur;
      return acc;
    },
    { count: 0, totalBuyEur: 0, totalSellEur: 0, totalProfitEur: 0 }
  );
}
