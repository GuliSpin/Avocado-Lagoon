import { config } from "./config.js";
import { formatMoney } from "./fx.js";
import { renderClubBadgeHtml } from "./clubs.js";

let activeTimer = null;

function clearStage(stageEl) {
  if (activeTimer) {
    clearTimeout(activeTimer);
    activeTimer = null;
  }
  stageEl.innerHTML = "";
}

function scheduleDismiss(stageEl, cardEl, durationMs) {
  const dismiss = () => {
    if (!cardEl.isConnected) return;
    cardEl.classList.add("fx-leaving");
    setTimeout(() => {
      if (stageEl.contains(cardEl)) stageEl.innerHTML = "";
    }, 340);
  };

  cardEl.addEventListener("click", dismiss, { once: true });
  activeTimer = setTimeout(dismiss, durationMs);
}

function createBookOfRaSvg() {
  return `
    <svg class="fx-ra-book" viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="raGold" x1="10" y1="8" x2="70" y2="72" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="45%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#b45309"/>
        </linearGradient>
      </defs>
      <rect x="13" y="10" width="54" height="60" rx="7" fill="url(#raGold)" stroke="#fef3c7" stroke-width="2.5"/>
      <rect x="19" y="16" width="42" height="48" rx="4" fill="#451a03" stroke="#fcd34d" stroke-width="1.8"/>
      <path d="M40 24 L51 39 L40 54 L29 39 Z" fill="url(#raGold)" stroke="#fef08a" stroke-width="1.5"/>
      <circle cx="40" cy="39" r="5" fill="#451a03" stroke="#fef08a" stroke-width="1.5"/>
      <circle cx="40" cy="39" r="2" fill="#fde047"/>
      <line x1="16" y1="12" x2="16" y2="68" stroke="#78350f" stroke-width="3"/>
    </svg>
  `;
}

function spawnGoldenSparks(cardEl) {
  for (let i = 0; i < 14; i++) {
    const spark = document.createElement("span");
    spark.className = "fx-spark";
    const angle = (Math.PI * 2 * i) / 14;
    const dist = 70 + Math.random() * 85;
    spark.style.left = "50%";
    spark.style.top = "45%";
    spark.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
    spark.style.setProperty("--dy", `${Math.sin(angle) * dist}px`);
    cardEl.appendChild(spark);
  }
}

export function triggerTicketEffect(stageEl, enrichedTicket) {
  if (!stageEl || !enrichedTicket) return;
  clearStage(stageEl);

  const status = enrichedTicket.status;
  const badgeHtml = renderClubBadgeHtml(enrichedTicket.club, enrichedTicket.clubLogo);

  // 1. Collected / Ban -> Rote Zahl + populäres Speed-GIF
  if (status === "Collected/Ban") {
    const lossAmount = -Math.abs(enrichedTicket.buyBufferedEur);
    const primaryGif = config.speedBanGifs[0];
    const fallbackGif = config.speedBanGifs[1];

    const card = document.createElement("div");
    card.className = "fx-card fx-ban-card";
    card.innerHTML = `
      <span class="fx-ban-badge">Collected / Ban</span>
      <img
        class="fx-speed-gif"
        src="${primaryGif}"
        alt="Speed schließt die Augen und atmet aus"
        referrerpolicy="no-referrer"
      />
      <div class="fx-number-red">${formatMoney(lossAmount, "EUR")}</div>
      <div class="fx-sub-label">${enrichedTicket.club} &middot; ${enrichedTicket.match}</div>
    `;

    const img = card.querySelector("img");
    if (img) {
      img.addEventListener("error", () => {
        if (img.src !== fallbackGif) {
          img.src = fallbackGif;
        } else {
          img.remove();
        }
      });
    }

    stageEl.appendChild(card);
    scheduleDismiss(stageEl, card, 3800);
    return;
  }

  // 2. Gelistet -> Book of Ra Reveal-Animation + grüne Zahl
  if (status === "Gelistet") {
    const displayAmount = enrichedTicket.profitEur >= 0
      ? enrichedTicket.profitEur
      : enrichedTicket.sellEur;
    const sign = displayAmount >= 0 ? "+" : "";

    const card = document.createElement("div");
    card.className = "fx-card fx-book-of-ra";
    card.innerHTML = `
      <div class="fx-ra-rays"></div>
      <div class="fx-ra-content">
        ${createBookOfRaSvg()}
        <div class="fx-ra-title">Ticket Gelistet</div>
        <div class="fx-ra-reel">
          ${badgeHtml}
          <span>${enrichedTicket.club} &middot; ${enrichedTicket.match}</span>
        </div>
        <div class="fx-number-green">${sign}${formatMoney(displayAmount, "EUR")}</div>
        <div class="fx-sub-label">Erwartete Marge im Inventar</div>
      </div>
    `;

    spawnGoldenSparks(card);
    stageEl.appendChild(card);
    scheduleDismiss(stageEl, card, 3100);
    return;
  }

  // 3. Transfer offen / Delivered -> Grüne Zahlen-Animation
  if (status === "Transfer offen" || status === "Delivered") {
    const displayAmount = enrichedTicket.profitEur >= 0
      ? enrichedTicket.profitEur
      : enrichedTicket.sellEur;
    const sign = displayAmount >= 0 ? "+" : "";
    const heading = status === "Delivered" ? "Ticket Delivered" : "Transfer offen";

    const card = document.createElement("div");
    card.className = "fx-card fx-positive-card";
    card.innerHTML = `
      <div class="fx-ra-content">
        <div class="fx-ra-reel">
          ${badgeHtml}
          <span>${heading}</span>
        </div>
        <div class="fx-number-green">${sign}${formatMoney(displayAmount, "EUR")}</div>
        <div class="fx-sub-label">${enrichedTicket.club} &middot; ${enrichedTicket.match}</div>
      </div>
    `;

    stageEl.appendChild(card);
    scheduleDismiss(stageEl, card, 2500);
  }
}
