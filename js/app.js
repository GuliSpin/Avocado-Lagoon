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
const submitBtnEl = ticketFormEl.querySelector('button[type="submit"]');

const cancelEditBtn = document.createElement("button");
cancelEditBtn.type = "button";
cancelEditBtn.id = "cancel-edit-btn";
cancelEditBtn.className = "btn-secondary";
cancelEditBtn.textContent = "Abbrechen";
cancelEditBtn.style.display = "none";
submitBtnEl.parentElement.appendChild(cancelEditBtn);

const tbodyEl = document.getElementById("inventory-tbody");
const summaryBarEl = document.getElementById("inventory-summary");
const exportCsvBtn = document.getElementById("export-csv-btn");

let tickets = [...config.initialTickets];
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
  submitBtnEl.textContent = "Änderungen speichern";
  cancelEditBtn.style.display = "inline-block";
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
  statusSelectEl.value = statusSelectEl.options[0]?.value || "Geliefert";
  submitBtnEl.textContent = "Ticket hinzufügen";
  cancelEditBtn.style.display = "none";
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
    resetFormMode();
    return;
  }

  tickets.unshift({
    id: `tkt-${Date.now()}`,
    club: clubSelectEl.value,
    match,
    section: sectionInputEl.value.trim(),
    buyGbp,
    sellEur,
    status: statusSelectEl.value
  });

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
