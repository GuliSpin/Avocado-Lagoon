export const config = {
  brand: {
    name: "Avocado Lagoon",
    subtitle: "Ticket Reselling, Tageskurs-Kalkulation & Inventar"
  },
  fx: {
    fallbackEurToGbp: 0.8368,
    bufferPercent: 2.5
  },
  statuses: [
    "Gelistet",
    "Transfer offen",
    "Delivered",
    "Collected/Ban"
  ],
  speedBanGifs: [
    "https://media.tenor.com/STHcdF9OdeYAAAAC/my-mom-is-kinda-homeless.gif",
    "https://media1.tenor.com/m/glzfrXj8H4YAAAAC/speed-try-not-to-laugh-speed-dont-laugh.gif"
  ],
  initialTickets: [
    {
      id: "tkt-1",
      club: "Arsenal FC",
      clubLogo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/4us2nCgl6kgZc0t3hpW75Q_500x500.png",
      match: "ARS vs CHE",
      section: "Clock End Lower",
      date: new Date().toISOString().slice(0, 10),
      buyAmount: 115,
      buyCurrency: "GBP",
      sellAmount: 185,
      sellCurrency: "EUR",
      fxRate: 0.8368,
      status: "Delivered"
    },
    {
      id: "tkt-2",
      club: "Chelsea FC",
      clubLogo: "https://ssl.gstatic.com/onebox/media/sports/logos/optimized/fhBITrIlbQxhVB6IjxUO6Q_500x500.png",
      match: "CHE vs TOT",
      section: "Matthew Harding Stand",
      date: new Date().toISOString().slice(0, 10),
      buyAmount: 95,
      buyCurrency: "GBP",
      sellAmount: 155,
      sellCurrency: "EUR",
      fxRate: 0.8368,
      status: "Transfer offen"
    }
  ]
};
