import { formatMoney, formatDateShort } from "./fx.js";
import { renderClubBadgeHtml } from "./clubs.js";

function getStatusClass(status) {
  switch (status) {
    case "Gelistet":
      return "status-gelistet";
    case "Transfer offen":
      return "status-transfer";
    case "Delivered":
      return "status-delivered";
    case "Collected/Ban":
      return "status-collected";
    default:
      return "status-gelistet";
  }
}

export function renderFxSummary(
  targetEl,
  {
    buyAmount,
    buyCurrency,
    sellAmount,
    sellCurrency,
    bufferPct,
    buyCalc,
    sellCalc,
    sellInGbp,
    buyInGbp,
    rate,
    rateDate
  }
) {
  const profit = sellCalc.baseEur - buyCalc.bufferedEur;
  const marginPct = sellCalc.baseEur > 0 ? (profit / sellCalc.baseEur) * 100 : 0;

  targetEl.innerHTML = `
    <div class="result-line">
      <span>Einkauf (${formatMoney(buyAmount, buyCurrency)}):</span>
      <span>${formatMoney(buyCalc.baseEur, "EUR")} / ${formatMoney(buyInGbp, "GBP")}</span>
    </div>
    <div class="result-line">
      <span>Einkauf inkl. ${buyCurrency === "GBP" ? `${bufferPct}% FX-Puffer` : "0% FX-Puffer (EUR)"}:</span>
      <strong>${formatMoney(buyCalc.bufferedEur, "EUR")}</strong>
    </div>
    <div class="result-line">
      <span>Verkauf (${formatMoney(sellAmount, sellCurrency)}):</span>
      <span>${formatMoney(sellCalc.baseEur, "EUR")} / ${formatMoney(sellInGbp, "GBP")}</span>
    </div>
    <div class="result-divider"></div>
    <div class="result-line result-highlight">
      <span>Geschätzte Brutto-Marge:</span>
      <strong class="${profit >= 0 ? "pos" : "neg"}">${formatMoney(profit, "EUR")} (${marginPct.toFixed(1)}%)</strong>
    </div>
    <div class="result-line">
      <span>Grundlage (${formatDateShort(rateDate)}):</span>
      <span>1 &euro; = &pound;${rate.toFixed(4)}</span>
    </div>
  `;
}

export function renderInventoryTable(tbodyEl, summaryEl, enrichedRows, totals, editingId = null) {
  if (!enrichedRows.length) {
    tbodyEl.innerHTML = `
      <tr>
        <td colspan="10" class="empty-row">Noch keine Tickets im Inventar. Oben ein Ticket hinzufügen.</td>
      </tr>
    `;
  } else {
    tbodyEl.innerHTML = enrichedRows
      .map((row) => {
        const marginClass = row.profitEur >= 0 ? "pos" : "neg";
        const isEditing = row.id === editingId;
        const statusCls = getStatusClass(row.status);
        const crestHtml = renderClubBadgeHtml(row.club, row.clubLogo);

        const sellDisplay = row.isBanned
          ? `<span class="neg"><s>${formatMoney(row.sellAmount, row.sellCurrency)}</s></span><span class="sub-val">Ausfall / Ban</span>`
          : `<strong>${formatMoney(row.sellAmount, row.sellCurrency)}</strong>${
              row.sellCurrency === "GBP"
                ? `<span class="sub-val">&approx; ${formatMoney(row.sellEur, "EUR")}</span>`
                : ""
            }`;

        const marginDisplay = row.isBanned
          ? `<strong>${formatMoney(row.profitEur, "EUR")}</strong> <span class="sub-val">Verlust</span>`
          : `<strong>${formatMoney(row.profitEur, "EUR")}</strong> (${row.marginPct.toFixed(1)}%)`;

        return `
          <tr class="${isEditing ? "editing-row" : ""}">
            <td>
              <div class="club-cell">
                ${crestHtml}
                <strong>${row.club}</strong>
              </div>
            </td>
            <td>${row.match}</td>
            <td>${row.section || "-"}</td>
            <td>
              ${formatDateShort(row.date)}
              <span class="sub-val">1&euro; = &pound;${row.fxRate.toFixed(4)}</span>
            </td>
            <td>
              ${formatMoney(row.buyAmount, row.buyCurrency)}
              <span class="sub-val">${row.buyCurrency}</span>
            </td>
            <td>${formatMoney(row.buyBufferedEur, "EUR")}</td>
            <td>${sellDisplay}</td>
            <td class="${marginClass}">${marginDisplay}</td>
            <td><span class="status-pill ${statusCls}">${row.status}</span></td>
            <td class="actions-cell">
              <button type="button" class="btn-icon" data-edit-id="${row.id}" title="Ticket bearbeiten">&#9998;</button>
              <button type="button" class="btn-icon delete" data-delete-id="${row.id}" title="Ticket entfernen">&#10005;</button>
            </td>
          </tr>
        `;
      })
      .join("");
  }

  summaryEl.innerHTML = `
    <span>Tickets: <strong>${totals.count}</strong></span>
    <span>Einkauf gesamt (EUR): <strong>${formatMoney(totals.totalBuyEur, "EUR")}</strong></span>
    <span>Verkauf aktiv (EUR): <strong>${formatMoney(totals.totalSellEur, "EUR")}</strong></span>
    <span>Gesamt-Marge: <strong class="${totals.totalProfitEur >= 0 ? "pos" : "neg"}">${formatMoney(totals.totalProfitEur, "EUR")}</strong></span>
  `;
}
