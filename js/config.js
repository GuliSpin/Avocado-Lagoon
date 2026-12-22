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
