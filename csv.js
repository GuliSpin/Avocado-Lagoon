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
