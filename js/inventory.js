import { gbpToEur } from "./fx.js";

export function enrichTicket(ticket, eurToGbpRate, bufferPct) {
  const { bufferedEur } = gbpToEur(ticket.buyGbp, eurToGbpRate, bufferPct);
  const profitEur = ticket.sellEur - bufferedEur;
  const marginPct = ticket.sellEur > 0 ? (profitEur / ticket.sellEur) * 100 : 0;
  return {
    ...ticket,
    buyBufferedEur: bufferedEur,
    profitEur,
    marginPct
  };
}

export function summarizeTickets(enrichedRows) {
  return enrichedRows.reduce(
    (acc, row) => {
      acc.count += 1;
      acc.totalBuyEur += row.buyBufferedEur;
      acc.totalSellEur += row.sellEur;
      acc.totalProfitEur += row.profitEur;
      return acc;
    },
    { count: 0, totalBuyEur: 0, totalSellEur: 0, totalProfitEur: 0 }
  );
}
