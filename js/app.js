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
