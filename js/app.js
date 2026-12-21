import { config } from "./config.js";
import { gbpToEur, eurToGbp } from "./fx.js";
import { enrichTicket, summarizeTickets } from "./inventory.js";
import { ticketsToCsv, downloadCsv } from "./csv.js";
import { renderClubs, renderFxSummary, renderInventoryTable } from "./render.js";

document.title = `${config.brand.name} — ${config.brand.subtitle}`;
document.getElementById("brand-title").textContent = config.brand.name;
document.getElementById("brand-subtitle").textContent = config.brand.subtitle;

const gbpPriceEl = document.getElementById("gbp-price");
const eurSaleEl = document.getElementById("eur-sale");
const fxRateEl = document.getElementById("fx-rate");
const fxBufferEl = document.getElementById("fx-buffer");
const fxOutputEl = document.getElementById("fx-output");
const clubsGridEl = document.getElementById("clubs-grid");

const ticketFormEl = document.getElementById("ticket-form");
const clubSelectEl = document.getElementById("tkt-club");
const matchInputEl = document.getElementById("tkt-match");
const sectionInputEl = document.getElementById("tkt-section");
const buyGbpInputEl = document.getElementById("tkt-buy-gbp");
const sellEurInputEl = document.getElementById("tkt-sell-eur");
const statusSelectEl = document.getElementById("tkt-status");

const tbodyEl = document.getElementById("inventory-tbody");
const summaryBarEl = document.getElementById("inventory-summary");
const exportCsvBtn = document.getElementById("export-csv-btn");

let tickets = [...config.initialTickets];

clubSelectEl.innerHTML = config.clubs
  .map((c) => `<option value="${c.name}">${c.name}</option>`)
  .join("");

gbpPriceEl.value = "120";
eurSaleEl.value = "185";
fxRateEl.value = String(config.fx.eurToGbp);
fxBufferEl.value = String(config.fx.bufferPercent);

function getCurrentFxSettings() {
  return {
    rate: parseFloat(fxRateEl.value) || config.fx.eurToGbp,
    bufferPct: parseFloat(fxBufferEl.value) || 0
  };
}

function getEnrichedRows() {
  const { rate, bufferPct } = getCurrentFxSettings();
  return tickets.map((t) => enrichTicket(t, rate, bufferPct));
}

function refreshAll() {
  const { rate, bufferPct } = getCurrentFxSettings();
  const gbpInput = parseFloat(gbpPriceEl.value) || 0;
  const eurSaleInput = parseFloat(eurSaleEl.value) || 0;

  const gbpCalc = gbpToEur(gbpInput, rate, bufferPct);
  const saleInGbp = eurToGbp(eurSaleInput, rate);

  renderFxSummary(fxOutputEl, {
    eurSaleInput,
    bufferPct,
    gbpCalc,
    saleInGbp
  });

  const enriched = getEnrichedRows();
  const totals = summarizeTickets(enriched);
  renderInventoryTable(tbodyEl, summaryBarEl, enriched, totals);
}

[gbpPriceEl, eurSaleEl, fxRateEl, fxBufferEl].forEach((input) => {
  input.addEventListener("input", refreshAll);
});

ticketFormEl.addEventListener("submit", (e) => {
  e.preventDefault();
  const match = matchInputEl.value.trim();
  const buyGbp = parseFloat(buyGbpInputEl.value);
  const sellEur = parseFloat(sellEurInputEl.value);

  if (!match || Number.isNaN(buyGbp) || Number.isNaN(sellEur)) return;

  tickets.unshift({
    id: `tkt-${Date.now()}`,
    club: clubSelectEl.value,
    match,
    section: sectionInputEl.value.trim(),
    buyGbp,
    sellEur,
    status: statusSelectEl.value
  });

  matchInputEl.value = "";
  sectionInputEl.value = "";
  buyGbpInputEl.value = "";
  sellEurInputEl.value = "";
  refreshAll();
});

tbodyEl.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-delete-id]");
  if (!btn) return;
  const id = btn.getAttribute("data-delete-id");
  tickets = tickets.filter((t) => t.id !== id);
  refreshAll();
});

exportCsvBtn.addEventListener("click", () => {
  const csv = ticketsToCsv(getEnrichedRows());
  const dateTag = new Date().toISOString().slice(0, 10);
  downloadCsv(csv, `avocado-lagoon-${dateTag}.csv`);
});

renderClubs(clubsGridEl, config.clubs);
refreshAll();

export const config = {
  brand: {
    name: "Avocado Lagoon",
    subtitle: "Premier League Reselling, EUR/GBP Kalkulation & Inventar"
  },
  fx: {
    eurToGbp: 0.8368,
    bufferPercent: 2.5
  },
  clubs: [
    {
      id: "arsenal",
      name: "Arsenal FC",
      stadium: "Emirates Stadium",
      delivery: "Digital Pass / WhatsApp",
      accent: "#ef4444"
    },
    {
      id: "chelsea",
      name: "Chelsea FC",
      stadium: "Stamford Bridge",
      delivery: "Ticket Forwarding / Membership",
      accent: "#3b82f6"
    },
    {
      id: "spurs",
      name: "Tottenham Hotspur",
      stadium: "Tottenham Hotspur Stadium",
      delivery: "Digital Pass / WhatsApp",
      accent: "#cbd5e1"
    },
    {
      id: "lfc",
      name: "Liverpool FC",
      stadium: "Anfield",
      delivery: "NFC / Member Transfer",
      accent: "#e11d48"
    }
  ],
  initialTickets: [
    {
      id: "tkt-101",
      club: "Arsenal FC",
      match: "ARS vs CHE",
      section: "Clock End Lower",
      buyGbp: 115,
      sellEur: 185,
      status: "Geliefert"
    },
    {
      id: "tkt-102",
      club: "Chelsea FC",
      match: "CHE vs TOT",
      section: "Matthew Harding Stand",
      buyGbp: 95,
      sellEur: 155,
      status: "Transfer offen"
    }
  ],
  sync: {
    docPath: "avocado_lagoon/main_workspace",
    firebase: {
      apiKey: "",
      authDomain: "",
      projectId: "",
      storageBucket: "",
      messagingSenderId: "",
      appId: ""
    }
  }
};

function escapeCsvCell(value) {
  const str = String(value ?? "");
  const needsQuotes = /[;"\n\r]/.test(str);
  const escaped = str.replace(/"/g, '""');
  return needsQuotes ? `"${escaped}"` : escaped;
}

export function ticketsToCsv(enrichedRows, delimiter = ";") {
  const headers = [
    "ID",
    "Verein",
    "Spiel",
    "Block/Tribüne",
    "Einkauf (GBP)",
    "Einkauf inkl. Puffer (EUR)",
    "Verkauf (EUR)",
    "Marge (EUR)",
    "Marge (%)",
    "Status"
  ];

  const lines = enrichedRows.map((r) => [
    r.id,
    r.club,
    r.match,
    r.section,
    r.buyGbp.toFixed(2),
    r.buyBufferedEur.toFixed(2),
    r.sellEur.toFixed(2),
    r.profitEur.toFixed(2),
    r.marginPct.toFixed(1),
    r.status
  ]);

  const csvContent = [headers, ...lines]
    .map((row) => row.map(escapeCsvCell).join(delimiter))
    .join("\r\n");

  return `\uFEFF${csvContent}`;
}

export function downloadCsv(csvString, filename = "avocado-lagoon-inventar.csv") {
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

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
      <span>${formatMoney(saleInGbp, "GBP")}</span>
    </div>
    <div class="result-line">
      <span>Geschätzte Brutto-Marge (EUR):</span>
      <strong class="${profit >= 0 ? "pos" : "neg"}">${formatMoney(profit, "EUR")}</strong>
    </div>
  `;
}

export function renderInventoryTable(tbodyEl, summaryEl, enrichedRows, totals) {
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
        return `
          <tr>
            <td><strong>${row.club}</strong></td>
            <td>${row.match}</td>
            <td>${row.section || "-"}</td>
            <td>${formatMoney(row.buyGbp, "GBP", "en-GB")}</td>
            <td>${formatMoney(row.buyBufferedEur, "EUR")}</td>
            <td>${formatMoney(row.sellEur, "EUR")}</td>
            <td class="${marginClass}"><strong>${formatMoney(row.profitEur, "EUR")}</strong> (${row.marginPct.toFixed(1)}%)</td>
            <td><span class="status-pill">${row.status}</span></td>
            <td>
              <button type="button" class="btn-icon" data-delete-id="${row.id}" title="Ticket entfernen">✕</button>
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
