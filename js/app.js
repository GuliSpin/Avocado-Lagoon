import { config } from "./config.js";
import { gbpToEur, eurToGbp } from "./fx.js";
import { enrichTicket, summarizeTickets } from "./inventory.js";
import { ticketsToCsv, downloadCsv } from "./csv.js";
import { renderClubs, renderFxSummary, renderInventoryTable } from "./render.js";

const STORAGE_KEY = "avocado_lagoon_tickets_v1";

document.title = `${config.brand.name} — ${config.brand.subtitle}`;
document.getElementById("brand-title").textContent = config.brand.name;
document.getElementById("brand-subtitle").textContent = config.brand.subtitle;

const gbpPriceEl = document.getElementById("gbp-price");
const eurSaleEl = document.getElementById("eur-sale");
const fxRateEl = document.getElementById("fx-rate");
const fxBufferEl = document.getElementById("fx-buffer");
const fxOutputEl = document.getElementById("fx-output");
const clubsGridEl = document.getElementById("clubs-grid");

const formHeadingEl = document.getElementById("form-heading");
const ticketFormEl = document.getElementById("ticket-form");
const clubSelectEl = document.getElementById("tkt-club");
const matchInputEl = document.getElementById("tkt-match");
const sectionInputEl = document.getElementById("tkt-section");
const buyGbpInputEl = document.getElementById("tkt-buy-gbp");
const sellEurInputEl = document.getElementById("tkt-sell-eur");
const statusSelectEl = document.getElementById("tkt-status");
const submitBtnEl = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const tbodyEl = document.getElementById("inventory-tbody");
const summaryBarEl = document.getElementById("inventory-summary");
const exportCsvBtn = document.getElementById("export-csv-btn");

function loadTickets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.warn("Konnte lokale Tickets nicht laden:", err);
  }
  return [...config.initialTickets];
}

function saveTickets() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch (err) {
    console.warn("Konnte Tickets nicht lokal speichern:", err);
  }
}

let tickets = loadTickets();
let editingTicketId = null;

clubSelectEl.innerHTML = config.clubs
  .map((c) => `<option value="${c.name}">${c.name}</option>`)
  .join("");

gbpPriceEl.value = "120";
eurSaleEl.value = "185";
fxRateEl.value = String(config.fx.eurToGbp);
fxBufferEl.value = String(config.fx.bufferPercent);

function setEditMode(ticket) {
  editingTicketId = ticket.id;
  clubSelectEl.value = ticket.club;
  matchInputEl.value = ticket.match;
  sectionInputEl.value = ticket.section || "";
  buyGbpInputEl.value = String(ticket.buyGbp);
  sellEurInputEl.value = String(ticket.sellEur);
  statusSelectEl.value = ticket.status;
  formHeadingEl.textContent = "Ticket bearbeiten";
  submitBtnEl.textContent = "Änderungen speichern";
  cancelEditBtn.hidden = false;
  ticketFormEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  matchInputEl.focus();
  refreshAll();
}

function resetFormMode() {
  editingTicketId = null;
  matchInputEl.value = "";
  sectionInputEl.value = "";
  buyGbpInputEl.value = "";
  sellEurInputEl.value = "";
  statusSelectEl.value = statusSelectEl.options[0]?.value || "Gelistet";
  formHeadingEl.textContent = "Neues Ticket ins Inventar";
  submitBtnEl.textContent = "Hinzufügen";
  cancelEditBtn.hidden = true;
  refreshAll();
}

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
  renderInventoryTable(tbodyEl, summaryBarEl, enriched, totals, editingTicketId);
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

  if (editingTicketId) {
    tickets = tickets.map((t) =>
      t.id === editingTicketId
        ? {
            ...t,
            club: clubSelectEl.value,
            match,
            section: sectionInputEl.value.trim(),
            buyGbp,
            sellEur,
            status: statusSelectEl.value
          }
        : t
    );
  } else {
    tickets.unshift({
      id: `tkt-${Date.now()}`,
      club: clubSelectEl.value,
      match,
      section: sectionInputEl.value.trim(),
      buyGbp,
      sellEur,
      status: statusSelectEl.value
    });
  }

  saveTickets();
  resetFormMode();
});

cancelEditBtn.addEventListener("click", resetFormMode);

tbodyEl.addEventListener("click", (e) => {
  const editBtn = e.target.closest("[data-edit-id]");
  if (editBtn) {
    const id = editBtn.getAttribute("data-edit-id");
    const target = tickets.find((t) => t.id === id);
    if (target) setEditMode(target);
    return;
  }

  const deleteBtn = e.target.closest("[data-delete-id]");
  if (!deleteBtn) return;
  const id = deleteBtn.getAttribute("data-delete-id");
  tickets = tickets.filter((t) => t.id !== id);
  saveTickets();
  if (editingTicketId === id) {
    resetFormMode();
  } else {
    refreshAll();
  }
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
      name: "Arsenal FC",
      stadium: "Emirates Stadium",
      delivery: "Digital Pass / WhatsApp",
      accent: "#ef4444"
    },
    {
      name: "Chelsea FC",
      stadium: "Stamford Bridge",
      delivery: "Ticket Forwarding / Membership",
      accent: "#3b82f6"
    },
    {
      name: "Tottenham Hotspur",
      stadium: "Tottenham Hotspur Stadium",
      delivery: "Digital Pass / WhatsApp",
      accent: "#e2e8f0"
    },
    {
      name: "Liverpool FC",
      stadium: "Anfield",
      delivery: "NFC / Member Transfer",
      accent: "#dc2626"
    }
  ],
  initialTickets: [
    {
      id: "tkt-1",
      club: "Arsenal FC",
      match: "ARS vs CHE",
      section: "Clock End Lower",
      buyGbp: 115,
      sellEur: 185,
      status: "Geliefert"
    },
    {
      id: "tkt-2",
      club: "Chelsea FC",
      match: "CHE vs TOT",
      section: "Matthew Harding Stand",
      buyGbp: 95,
      sellEur: 155,
      status: "Transfer offen"
    }
  ]
};

function escapeCsvCell(value) {
  const str = String(value ?? "");
  if (/[;"\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function ticketsToCsv(enrichedRows) {
  const headers = [
    "Verein",
    "Spiel",
    "Block",
    "Einkauf (GBP)",
    "Einkauf inkl. Puffer (EUR)",
    "Verkauf (EUR)",
    "Marge (EUR)",
    "Marge (%)",
    "Status"
  ];

  const lines = [headers.join(";")];
  for (const row of enrichedRows) {
    lines.push(
      [
        row.club,
        row.match,
        row.section || "",
        row.buyGbp.toFixed(2),
        row.buyBufferedEur.toFixed(2),
        row.sellEur.toFixed(2),
        row.profitEur.toFixed(2),
        row.marginPct.toFixed(1),
        row.status
      ]
        .map(escapeCsvCell)
        .join(";")
    );
  }
  return lines.join("\n");
}

export function downloadCsv(csvContent, filename) {
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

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
