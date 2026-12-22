const BUILTIN_CLUBS = [
  // Premier League & England
  { name: "Arsenal FC", codes: ["ARS", "GUN"], league: "Premier League", color: "#ef4444", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/4us2nCgl6kgZc0t3hpW75Q_500x500.png" },
  { name: "Chelsea FC", codes: ["CHE", "CFC"], league: "Premier League", color: "#2563eb", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/fhBITrIlbQxhVB6IjxUO6Q_500x500.png" },
  { name: "Tottenham Hotspur", codes: ["TOT", "SPU", "THS"], league: "Premier League", color: "#e2e8f0", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/k3Q_mKE98Dnohrcea0JFgQ_500x500.png" },
  { name: "Liverpool FC", codes: ["LIV", "LFC"], league: "Premier League", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/nGfV05dipbAc7zzojivKew_500x500.png" },
  { name: "Manchester City", codes: ["MCI", "CIT", "MAN"], league: "Premier League", color: "#38bdf8", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/z44l-a0W1v5FmgPnemV6Xw_500x500.png" },
  { name: "Manchester United", codes: ["MUN", "UTD", "MUFC"], league: "Premier League", color: "#b91c1c", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/udQ6ns69PctCv143h-GeYw_500x500.png" },
  { name: "Newcastle United", codes: ["NEW", "NUF"], league: "Premier League", color: "#94a3b8", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/96CcNNQ0AYDAbssP0V9LuQ_500x500.png" },
  { name: "Aston Villa", codes: ["AVL", "AST", "VIL"], league: "Premier League", color: "#7c2d12", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/uyNNelfnFvCEnsLrUL-j2Q_500x500.png" },
  { name: "Brighton & Hove Albion", codes: ["BHA", "BRI"], league: "Premier League", color: "#0284c7", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/EKIe0e-ZIphOcfQAwsuEEQ_500x500.png" },
  { name: "West Ham United", codes: ["WHU", "WES"], league: "Premier League", color: "#881337", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/bXkiyIzsbDip3x2FFcUU3A_500x500.png" },
  { name: "Crystal Palace", codes: ["CRY", "PAL"], league: "Premier League", color: "#1d4ed8", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/8piQOzndGmApKYTcvyN9vA_500x500.png" },
  { name: "Brentford FC", codes: ["BRE", "BFC"], league: "Premier League", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/QOUce0WQBYqnkSmN6_TxGA_500x500.png" },
  { name: "Fulham FC", codes: ["FUL", "FFC"], league: "Premier League", color: "#cbd5e1", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/Gh7_5p3n364p4vxeM8FhNg_500x500.png" },
  { name: "Everton FC", codes: ["EVE", "EFC"], league: "Premier League", color: "#1e40af", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/C3J47ea36cMBc4XPbp9aaA_500x500.png" },
  { name: "Nottingham Forest", codes: ["NFO", "NOT", "FOR"], league: "Premier League", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/Zr6FbE-8pDH7UBpWCO8U9A_500x500.png" },
  { name: "AFC Bournemouth", codes: ["BOU", "AFB"], league: "Premier League", color: "#b91c1c", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/IcOt-hrK04B-RlRwI3R0yA_500x500.png" },
  { name: "Leeds United", codes: ["LEE", "LUF"], league: "England", color: "#facc15", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/5dqfOKpjjW6EwTAx_FysKQ_500x500.png" },
  { name: "Sunderland AFC", codes: ["SUN", "SAF"], league: "England", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/CQFeTfHrtxqgr3VKWtTwfA_500x500.png" },
  { name: "Ipswich Town", codes: ["IPS", "ITF"], league: "England", color: "#2563eb", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/56vquJBk5U16Dng7txLXCw_500x500.png" },
  { name: "Southampton FC", codes: ["SOU", "SFC"], league: "England", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/ZD8Y0icSEYFu49wMl_nf4w_500x500.png" },
  { name: "Coventry City", codes: ["COV"], league: "England", color: "#38bdf8", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/KHpmY4tIwqiutl8Cfl0MAw_500x500.png" },
  { name: "Hull City", codes: ["HUL"], league: "England", color: "#f59e0b", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/riiyZbb1JHuFQgZ3831jUQ_500x500.png" },
  { name: "Birmingham City", codes: ["BIR"], league: "England", color: "#2563eb", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/vZkXVHm56WFEs_I5q9OnJQ_500x500.png" },

  // Europa Top-Vereine
  { name: "FC Bayern München", codes: ["BAY", "FCB", "BMU"], league: "Bundesliga", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/-_cmntP5q_pHL7g5LfkRiw_500x500.png" },
  { name: "Borussia Dortmund", codes: ["BVB", "DOR", "BOR"], league: "Bundesliga", color: "#eab308", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/FZnTSH2rbHFos4BnlWAItw_500x500.png" },
  { name: "Real Madrid", codes: ["RMA", "REA", "MAD"], league: "La Liga", color: "#f8fafc", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/Th4fAVAZeCJWRcKoLW7koA_500x500.png" },
  { name: "FC Barcelona", codes: ["BAR", "FCB"], league: "La Liga", color: "#1d4ed8", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/paYnEE8hcrP96neHRNofhQ_500x500.png" },
  { name: "Real Betis", codes: ["BET", "RBB"], league: "La Liga", color: "#16a34a", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/XDClkrMKtkm3UTP2YKN6oQ_500x500.png" },
  { name: "Paris Saint-Germain", codes: ["PSG", "PAR"], league: "Ligue 1", color: "#1e3a8a", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/mcpMspef1hwHwi9qrfp4YQ_500x500.png" },
  { name: "Olympique Lyon", codes: ["LYO", "OLY"], league: "Ligue 1", color: "#2563eb", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/SrKK55dUkCxe4mJsyshfCg_500x500.png" },
  { name: "LOSC Lille", codes: ["LIL", "LOS"], league: "Ligue 1", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/D2AQe8qoyPIP4K8MzLvwuA_500x500.png" },
  { name: "Inter Mailand", codes: ["INT", "MIL"], league: "Serie A", color: "#1d4ed8", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/gpWqqaYc9yESzfkfspryoA_500x500.png" },
  { name: "SSC Neapel", codes: ["NAP", "NEA"], league: "Serie A", color: "#0ea5e9", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/ueX_32AIja-hLmJSHpUuFg_500x500.png" },
  { name: "Benfica Lissabon", codes: ["BEN", "SLB"], league: "Primeira Liga", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/nFwABZ-4n_A3BGXT9A7Adg_500x500.png" },
  { name: "Slavia Prag", codes: ["SLA", "PRG"], league: "Europa", color: "#dc2626", logo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/gfoznySB_HVFREKTmomtlg_500x500.png" }
];

const remoteCache = new Map();

function normalize(str) {
  return String(str || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function getClubInitials(name) {
  const clean = String(name || "").trim();
  if (!clean) return "?";
  const words = clean.split(/\s+/).filter((w) => !["fc", "afc", "sc", "cf", "ac", "sv", "1."].includes(w.toLowerCase()));
  const base = words[0] || clean;
  return base.slice(0, 3).toUpperCase();
}

export function renderClubBadgeHtml(name, logoUrl) {
  const safeName = String(name || "").replace(/"/g, "&quot;");
  const initials = getClubInitials(name);
  if (logoUrl) {
    return `<img class="club-crest-img" src="${logoUrl}" alt="${safeName}" loading="lazy" onerror="this.replaceWith(Object.assign(document.createElement('span'),{className:'club-crest-fallback',textContent:'${initials}'}))" />`;
  }
  return `<span class="club-crest-fallback">${initials}</span>`;
}

export function findLocalClubs(query) {
  const q = normalize(query);
  if (!q) return BUILTIN_CLUBS.slice(0, 12);

  const q3 = q.slice(0, 3);
  const scored = [];

  for (const club of BUILTIN_CLUBS) {
    const normName = normalize(club.name);
    const words = normName.split(/\s+/);
    const codes = (club.codes || []).map(normalize);

    let score = 0;
    if (codes.includes(q)) score = 100;
    else if (q.length >= 3 && codes.includes(q3)) score = 95;
    else if (normName.startsWith(q)) score = 90;
    else if (words.some((w) => w.startsWith(q))) score = 82;
    else if (q.length >= 3 && words.some((w) => w.startsWith(q3))) score = 70;
    else if (normName.includes(q)) score = 60;

    if (score > 0) {
      scored.push({ club, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.club);
}

export function resolveClubByPrefix(inputText) {
  const q = normalize(inputText);
  if (q.length < 3) return null;

  // Prüfe lokale Liste + gespeicherte Remote-Treffer
  const localMatches = findLocalClubs(inputText);
  if (localMatches.length > 0) return localMatches[0];

  for (const list of remoteCache.values()) {
    for (const club of list) {
      const normName = normalize(club.name);
      if (normName.startsWith(q) || normName.includes(q)) {
        return club;
      }
    }
  }
  return null;
}

export async function searchClubsWorldwide(query) {
  const clean = String(query || "").trim();
  const local = findLocalClubs(clean);
  if (clean.length < 2) return local;

  const cacheKey = normalize(clean);
  let remote = remoteCache.get(cacheKey);

  if (!remote) {
    try {
      const url = `https://site.web.api.espn.com/apis/common/v3/search?region=us&lang=en&query=${encodeURIComponent(clean)}&limit=10&type=team&sport=soccer`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        const items = Array.isArray(data?.items) ? data.items : [];
        remote = items
          .filter((item) => item?.displayName)
          .map((item) => ({
            name: item.displayName,
            codes: item.abbreviation ? [item.abbreviation] : [],
            league: item.league || "Fußball",
            logo: item.image || (item.id ? `https://a.espncdn.com/i/teamlogos/soccer/500/${item.id}.png` : "")
          }));
        remoteCache.set(cacheKey, remote);
      } else {
        remote = [];
      }
    } catch {
      remote = [];
    }
  }

  // Dedupliziere lokale + weltweite Treffer
  const seen = new Set();
  const merged = [];
  for (const club of [...local, ...(remote || [])]) {
    const key = normalize(club.name);
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(club);
    }
  }
  return merged.slice(0, 12);
}
