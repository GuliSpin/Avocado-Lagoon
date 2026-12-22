import { formatMoney } from "./fx.js";

export function renderClubs(container, clubs) {
  container.innerHTML = clubs
    .map(
      (club) => `
        <article class="club-card" style="--club-accent: ${club.accent};">
          <h3>${club.name}</h3>
          <p class="meta">${club.stadium}</p>
          <span class="tag">${club.delivery}</span>
        </article>
      `
    )
    .join("");
}

export function renderFxSummary(targetEl, { eurSaleInput, bufferPct, gbpCalc, saleInGbp }) {
  const profit = eurSaleInput - gbpCalc.bufferedEur;
  targetEl.innerHTML = `
    <div class="result-line">
      <span>Einkauf (Basis ohne Puffer):</span>
      <span>${formatMoney(gbpCalc.baseEur, "EUR")}</span>
    </div>
    <div class="result-line">
      <span>Einkauf inkl. ${bufferPct}% FX/Fee-Puffer:</span>
      <strong>${formatMoney(gbpCalc.bufferedEur, "EUR")}</strong>
    </div>
    <div class="result-line">
      <span>Verkaufspreis in GBP (bei ${formatMoney(eurSaleInput, "EUR")}):</span>
      <span>${formatMoney(saleInGbp, "GBP", "en-GB")}</span>
    </div>
    <div class="result-line">
      <span>Geschätzte Brutto-Marge (EUR):</span>
      <strong class="${profit >= 0 ? "pos" : "neg"}">${formatMoney(profit, "EUR")}</strong>
    </div>
  `;
}

export function renderInventoryTable(tbodyEl, summaryEl, enrichedRows, totals, editingId = null) {
  if (!enrichedRows.length) {
    tbodyEl.innerHTML = `
      <tr>
        <td colspan="9" class="empty-row">Noch keine Tickets im Inventar. Oben ein Ticket hinzufügen.</td>
      </tr>
    `;
  } else {
    tbodyEl.innerHTML = enrichedRows
      .map((row) => {
        const marginClass = row.profitEur >= 0 ? "pos" : "neg";
        const isEditing = row.id === editingId;
        return `
          <tr class="${isEditing ? "editing-row" : ""}">
            <td><strong>${row.club}</strong></td>
            <td>${row.match}</td>
            <td>${row.section || "-"}</td>
            <td>${formatMoney(row.buyGbp, "GBP", "en-GB")}</td>
            <td>${formatMoney(row.buyBufferedEur, "EUR")}</td>
            <td>${formatMoney(row.sellEur, "EUR")}</td>
            <td class="${marginClass}"><strong>${formatMoney(row.profitEur, "EUR")}</strong> (${row.marginPct.toFixed(1)}%)</td>
            <td><span class="status-pill">${row.status}</span></td>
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
    <span>Verkauf gesamt (EUR): <strong>${formatMoney(totals.totalSellEur, "EUR")}</strong></span>
    <span>Gesamt-Marge: <strong class="${totals.totalProfitEur >= 0 ? "pos" : "neg"}">${formatMoney(totals.totalProfitEur, "EUR")}</strong></span>
  `;
}
