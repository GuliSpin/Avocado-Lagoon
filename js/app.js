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
  if (dateInputEl.value === dateStr) {
    activeTicketFxRate = res.rate;
    ticketFxHintEl.textContent = `Tageskurs für ${formatDateShort(res.date)}: 1 € = £${res.rate.toFixed(4)}`;
  }

  refreshAll();
}

async function loadTicketDateRate(dateStr) {
  ticketFxHintEl.textContent = "Lade Tageskurs...";
  const res = await fetchDailyEurToGbp(dateStr, config.fx.fallbackEurToGbp);
  activeTicketFxRate = res.rate;
  ticketFxHintEl.textContent = `Tageskurs für ${formatDateShort(res.date)}: 1 € = £${res.rate.toFixed(4)}`;
}

function getCurrentCalcSettings() {
  return {
    rate: parseFloat(fxRateEl.value) || config.fx.fallbackEurToGbp,
    bufferPct: parseFloat(fxBufferEl.value) || 0
  };
}

function getEnrichedRows() {
  const { rate, bufferPct } = getCurrentCalcSettings();
  return tickets.map((t) => enrichTicket(t, rate, bufferPct));
}

function refreshAll() {
  const { rate, bufferPct } = getCurrentCalcSettings();
  const buyAmount = parseFloat(calcBuyPriceEl.value) || 0;
  const buyCurrency = calcBuyCurrencyEl.value;
  const sellAmount = parseFloat(calcSellPriceEl.value) || 0;
  const sellCurrency = calcSellCurrencyEl.value;

  const buyCalc = toEur(buyAmount, buyCurrency, rate, bufferPct);
  const sellCalc = toEur(sellAmount, sellCurrency, rate, 0);
  const buyInGbp = toGbp(buyAmount, buyCurrency, rate);
  const sellInGbp = toGbp(sellAmount, sellCurrency, rate);

  renderFxSummary(fxOutputEl, {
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
    rateDate: calcFxDateEl.value || todayIso
  });

  const enriched = getEnrichedRows();
  const totals = summarizeTickets(enriched);
  renderInventoryTable(tbodyEl, summaryBarEl, enriched, totals, editingTicketId);
}

// Verein-Suche & automatische 3-Buchstaben-Logo-Erkennung
function renderClubSuggestions(list) {
  if (!list.length) {
    clubSuggestionsEl.innerHTML = `<div class="club-suggestion-empty">Kein Treffer – du kannst den Vereinsnamen frei eintragen.</div>`;
    clubSuggestionsEl.hidden = false;
    return;
  }

  clubSuggestionsEl.innerHTML = list
    .map(
      (club, idx) => `
        <button type="button" class="club-suggestion-item${idx === 0 ? " active" : ""}" data-club-name="${club.name.replace(/"/g, "&quot;")}" data-club-logo="${club.logo || ""}">
          ${renderClubBadgeHtml(club.name, club.logo)}
          <span>${club.name}</span>
          <span class="club-suggestion-meta">${club.league || ""}</span>
        </button>
      `
    )
    .join("");
  clubSuggestionsEl.hidden = false;
}

clubInputEl.addEventListener("input", () => {
  const val = clubInputEl.value.trim();

  // Sofortige 3-Buchstaben-Erkennung für die Logo-Vorschau
  const instantMatch = resolveClubByPrefix(val);
  if (instantMatch) {
    selectedClubLogo = instantMatch.logo || "";
    updateClubPreview(instantMatch.name, selectedClubLogo);
  } else {
    selectedClubLogo = "";
    updateClubPreview(val, "");
  }

  clearTimeout(clubSearchTimer);
  if (!val) {
    clubSuggestionsEl.hidden = true;
    return;
  }

  clubSearchTimer = setTimeout(async () => {
    const results = await searchClubsWorldwide(val);
    if (document.activeElement === clubInputEl) {
      renderClubSuggestions(results);
      if (!selectedClubLogo && results.length > 0 && val.length >= 3) {
        selectedClubLogo = results[0].logo || "";
        updateClubPreview(results[0].name, selectedClubLogo);
      }
    }
  }, 180);
});

clubInputEl.addEventListener("focus", async () => {
  const results = await searchClubsWorldwide(clubInputEl.value.trim());
  renderClubSuggestions(results);
});

clubSuggestionsEl.addEventListener("mousedown", (e) => {
  const item = e.target.closest(".club-suggestion-item");
  if (!item) return;
  e.preventDefault();
  const name = item.getAttribute("data-club-name") || "";
  const logo = item.getAttribute("data-club-logo") || "";
  clubInputEl.value = name;
  selectedClubLogo = logo;
  updateClubPreview(name, logo);
  clubSuggestionsEl.hidden = true;
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".club-input-wrap")) {
    clubSuggestionsEl.hidden = true;
  }
});

// Edit-Modus für bestehende Zeilen
function setEditMode(ticket) {
  editingTicketId = ticket.id;
  clubInputEl.value = ticket.club;
  selectedClubLogo = ticket.clubLogo || "";
  updateClubPreview(ticket.club, selectedClubLogo);

  matchInputEl.value = ticket.match;
  sectionInputEl.value = ticket.section || "";
  dateInputEl.value = ticket.date || todayIso;
  buyAmountInputEl.value = String(ticket.buyAmount);
  buyCurrencySelectEl.value = ticket.buyCurrency || "GBP";
  sellAmountInputEl.value = String(ticket.sellAmount);
  sellCurrencySelectEl.value = ticket.sellCurrency || "EUR";
  statusSelectEl.value = ticket.status;
  activeTicketFxRate = ticket.fxRate || config.fx.fallbackEurToGbp;
  ticketFxHintEl.textContent = `Gespeicherter Tageskurs (${formatDateShort(dateInputEl.value)}): 1 € = £${activeTicketFxRate.toFixed(4)}`;

  formHeadingEl.innerHTML = `<span class="section-dot"></span>Ticket bearbeiten`;
  submitBtnEl.textContent = "Änderungen speichern";
  cancelEditBtn.hidden = false;
  ticketFormEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
  matchInputEl.focus();
  refreshAll();
}

function resetFormMode() {
  editingTicketId = null;
  clubInputEl.value = "";
  selectedClubLogo = "";
  updateClubPreview("", "");
  matchInputEl.value = "";
  sectionInputEl.value = "";
  dateInputEl.value = todayIso;
  buyAmountInputEl.value = "";
  sellAmountInputEl.value = "";
  statusSelectEl.value = "Gelistet";
  formHeadingEl.innerHTML = `<span class="section-dot"></span>Neues Ticket ins Inventar`;
  submitBtnEl.textContent = "Ticket listen";
  cancelEditBtn.hidden = true;
  loadTicketDateRate(todayIso);
  refreshAll();
}

// Event-Listener für Kalkulator & Tageskurs
[calcBuyPriceEl, calcBuyCurrencyEl, calcSellPriceEl, calcSellCurrencyEl, fxRateEl, fxBufferEl].forEach((el) => {
  el.addEventListener("input", refreshAll);
  el.addEventListener("change", refreshAll);
});

calcFxDateEl.addEventListener("change", () => {
  loadCalculatorRate(calcFxDateEl.value || todayIso);
});

refreshFxBtn.addEventListener("click", () => {
  loadCalculatorRate(calcFxDateEl.value || todayIso, true);
});

dateInputEl.addEventListener("change", () => {
  loadTicketDateRate(dateInputEl.value || todayIso);
});

// Formular absenden (Neu anlegen oder Zeile bearbeiten + passende Animation)
ticketFormEl.addEventListener("submit", async (e) => {
  e.preventDefault();

  let clubName = clubInputEl.value.trim();
  const match = matchInputEl.value.trim();
  const buyAmount = parseFloat(buyAmountInputEl.value);
  const sellAmount = parseFloat(sellAmountInputEl.value);

  if (!clubName || !match || Number.isNaN(buyAmount) || Number.isNaN(sellAmount)) return;

  // Falls User nur 3 Buchstaben wie "Ars" eingetippt hat -> automatisch Verein & Logo auflösen
  let clubLogo = selectedClubLogo;
  if (!clubLogo || clubName.length <= 4) {
    const resolved = resolveClubByPrefix(clubName);
    if (resolved) {
      clubLogo = clubLogo || resolved.logo || "";
      if (clubName.length <= 4) {
        clubName = resolved.name;
      }
    }
  }

  const ticketDate = dateInputEl.value || todayIso;
  const fxInfo = await fetchDailyEurToGbp(ticketDate, activeTicketFxRate);
  const ticketRate = fxInfo.rate || activeTicketFxRate;

  const newStatus = statusSelectEl.value;
  let savedTicket = null;
  let shouldAnimate = false;

  if (editingTicketId) {
    const previous = tickets.find((t) => t.id === editingTicketId);
    const statusChanged = !previous || previous.status !== newStatus;
    shouldAnimate = statusChanged || newStatus === "Collected/Ban";

    tickets = tickets.map((t) => {
      if (t.id !== editingTicketId) return t;
      savedTicket = {
        ...t,
        club: clubName,
        clubLogo,
        match,
        section: sectionInputEl.value.trim(),
        date: ticketDate,
        buyAmount,
        buyCurrency: buyCurrencySelectEl.value,
        sellAmount,
        sellCurrency: sellCurrencySelectEl.value,
        fxRate: ticketRate,
        status: newStatus
      };
      return savedTicket;
    });
  } else {
    savedTicket = {
      id: `tkt-${Date.now()}`,
      club: clubName,
      clubLogo,
      match,
      section: sectionInputEl.value.trim(),
      date: ticketDate,
      buyAmount,
      buyCurrency: buyCurrencySelectEl.value,
      sellAmount,
      sellCurrency: sellCurrencySelectEl.value,
      fxRate: ticketRate,
      status: newStatus
    };
    tickets.unshift(savedTicket);
    shouldAnimate = true;
  }

  saveTickets();
  if (savedTicket) {
    upsertTicket(savedTicket).catch((err) =>
      console.warn("Konnte Ticket nicht in Firebase speichern:", err)
    );
  }
  const { bufferPct } = getCurrentCalcSettings();
  const enrichedSaved = savedTicket ? enrichTicket(savedTicket, ticketRate, bufferPct) : null;

  resetFormMode();

  if (shouldAnimate && enrichedSaved) {
    triggerTicketEffect(fxStageEl, enrichedSaved);
  }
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
  removeTicket(id).catch((err) =>
    console.warn("Konnte Ticket nicht in Firebase löschen:", err)
  );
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

// Start: Tagesaktuellen Wechselkurs automatisch laden & Ansicht rendern
refreshAll();
loadCalculatorRate(todayIso);

let hasReceivedFirestoreSnapshot = false;
subscribeTickets((remoteTickets) => {
  if (remoteTickets.length > 0) {
    tickets = remoteTickets.map((t) => normalizeTicket(t, config.fx.fallbackEurToGbp));
    saveTickets();
    refreshAll();
  } else if (!hasReceivedFirestoreSnapshot && tickets.length > 0) {
    for (const t of tickets) {
      upsertTicket(t).catch((err) =>
        console.warn("Konnte lokales Ticket nicht migrieren:", err)
      );
    }
  }
  hasReceivedFirestoreSnapshot = true;
});
