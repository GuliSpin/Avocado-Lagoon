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
