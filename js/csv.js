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
    "Datum",
    "Kurs (1 EUR = GBP)",
    "Einkauf Original",
    "Einkauf Währung",
    "Einkauf inkl. Puffer (EUR)",
    "Verkauf Original",
    "Verkauf Währung",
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
        row.date,
        row.fxRate.toFixed(4),
        row.buyAmount.toFixed(2),
        row.buyCurrency,
        row.buyBufferedEur.toFixed(2),
        row.sellAmount.toFixed(2),
        row.sellCurrency,
        row.effectiveSellEur.toFixed(2),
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
