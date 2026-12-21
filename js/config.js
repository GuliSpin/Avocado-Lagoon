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
      id: "arsenal",
      name: "Arsenal FC",
      stadium: "Emirates Stadium",
      delivery: "Digital Pass / WhatsApp",
      accent: "#ef4444"
    },
    {
      id: "chelsea",
      name: "Chelsea FC",
      stadium: "Stamford Bridge",
      delivery: "Ticket Forwarding / Membership",
      accent: "#3b82f6"
    },
    {
      id: "spurs",
      name: "Tottenham Hotspur",
      stadium: "Tottenham Hotspur Stadium",
      delivery: "Digital Pass / WhatsApp",
      accent: "#cbd5e1"
    },
    {
      id: "lfc",
      name: "Liverpool FC",
      stadium: "Anfield",
      delivery: "NFC / Member Transfer",
      accent: "#e11d48"
    }
  ],
  initialTickets: [
    {
      id: "tkt-101",
      club: "Arsenal FC",
      match: "ARS vs CHE",
      section: "Clock End Lower",
      buyGbp: 115,
      sellEur: 185,
      status: "Geliefert"
    },
    {
      id: "tkt-102",
      club: "Chelsea FC",
      match: "CHE vs TOT",
      section: "Matthew Harding Stand",
      buyGbp: 95,
      sellEur: 155,
      status: "Transfer offen"
    }
  ],
  sync: {
    docPath: "avocado_lagoon/main_workspace",
    firebase: {
      apiKey: "",
      authDomain: "",
      projectId: "",
      storageBucket: "",
      messagingSenderId: "",
      appId: ""
    }
  }
};
