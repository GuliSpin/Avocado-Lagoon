import { config } from "./config.js";
import {
  fetchDailyEurToGbp,
  getTodayIso,
  toEur,
  toGbp,
  formatDateShort
} from "./fx.js";
import {
  searchClubsWorldwide,
  resolveClubByPrefix,
  renderClubBadgeHtml
} from "./clubs.js";
import {
  normalizeTicket,
  enrichTicket,
  summarizeTickets
} from "./inventory.js";
import { ticketsToCsv, downloadCsv } from "./csv.js";
import { renderFxSummary, renderInventoryTable } from "./render.js";
import { triggerTicketEffect } from "./effects.js";
import { subscribeTickets, upsertTicket, removeTicket } from "./firebase.js";

const STORAGE_KEY = "avocado_lagoon_tickets_v1";

document.title = `${config.brand.name} — ${config.brand.subtitle}`;

// Topbar & FX Elemente
const liveFxTextEl = document.getElementById("live-fx-text");
const refreshFxBtn = document.getElementById("refresh-fx-btn");
const calcBuyPriceEl = document.getElementById("calc-buy-price");
const calcBuyCurrencyEl = document.getElementById("calc-buy-currency");
const calcSellPriceEl = document.getElementById("calc-sell-price");
const calcSellCurrencyEl = document.getElementById("calc-sell-currency");
const calcFxDateEl = document.getElementById("calc-fx-date");
const fxRateEl = document.getElementById("fx-rate");
const fxBufferEl = document.getElementById("fx-buffer");
const calcRateSourceEl = document.getElementById("calc-rate-source");
const fxOutputEl = document.getElementById("fx-output");

// Formular Elemente
const formHeadingEl = document.getElementById("form-heading");
const ticketFxHintEl = document.getElementById("ticket-fx-hint");
const ticketFormEl = document.getElementById("ticket-form");
const clubInputEl = document.getElementById("tkt-club");
const clubLogoPreviewEl = document.getElementById("club-logo-preview");
const clubSuggestionsEl = document.getElementById("club-suggestions");
const matchInputEl = document.getElementById("tkt-match");
const sectionInputEl = document.getElementById("tkt-section");
const dateInputEl = document.getElementById("tkt-date");
const buyAmountInputEl = document.getElementById("tkt-buy-amount");
const buyCurrencySelectEl = document.getElementById("tkt-buy-currency");
const sellAmountInputEl = document.getElementById("tkt-sell-amount");
const sellCurrencySelectEl = document.getElementById("tkt-sell-currency");
const statusSelectEl = document.getElementById("tkt-status");
const submitBtnEl = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

// Tabelle & Effekte
const tbodyEl = document.getElementById("inventory-tbody");
const summaryBarEl = document.getElementById("inventory-summary");
const exportCsvBtn = document.getElementById("export-csv-btn");
const fxStageEl = document.getElementById("fx-stage");

const todayIso = getTodayIso();
let activeTicketFxRate = config.fx.fallbackEurToGbp;
let selectedClubLogo = "";
let editingTicketId = null;
let clubSearchTimer = null;

function loadTickets() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.map((t) => normalizeTicket(t, config.fx.fallbackEurToGbp));
      }
    }
  } catch (err) {
    console.warn("Konnte lokale Tickets nicht laden:", err);
  }
  return config.initialTickets.map((t) => normalizeTicket(t, config.fx.fallbackEurToGbp));
}

function saveTickets() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch (err) {
    console.warn("Konnte Tickets nicht lokal speichern:", err);
  }
}

let tickets = loadTickets();

// Initialwerte setzen
calcBuyPriceEl.value = "120";
calcSellPriceEl.value = "185";
calcFxDateEl.value = todayIso;
calcFxDateEl.max = todayIso;
dateInputEl.value = todayIso;
dateInputEl.max = todayIso;
fxRateEl.value = String(config.fx.fallbackEurToGbp);
fxBufferEl.value = String(config.fx.bufferPercent);

function updateClubPreview(name, logoUrl) {
  clubLogoPreviewEl.innerHTML = renderClubBadgeHtml(name || "?", logoUrl || "");
}

updateClubPreview("", "");

async function loadCalculatorRate(dateStr, forceRefresh = false) {
  calcRateSourceEl.textContent = "Lade...";
  const res = await fetchDailyEurToGbp(dateStr, config.fx.fallbackEurToGbp, forceRefresh);
  fxRateEl.value = res.rate.toFixed(4);
  calcRateSourceEl.textContent = res.source;

  if (!dateStr || dateStr === todayIso) {
    liveFxTextEl.textContent = `Tageskurs (${formatDateShort(res.date)}): 1 € = £${res.rate.toFixed(4)}`;
  }

  // Aktualisiere den Ticket-Kurs, falls gleiches Datum
  if (dateInputEl.value === dateStr
