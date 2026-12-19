// Future Green (Kolkata) EV scooter lineup based on showroom listings.
// TODO: confirm RTO/license status per model with showroom before launch.
// TODO: replace placeholder images with real showroom photos, and confirm exact prices,
// chargeHours, batteryKwh, warrantyYears, and typicalRange with Dhakuria & Ruby showrooms.
// Classic script global (not ES module export) so index.html works directly via file:// without a server.

/**
 * Helper to create lightweight, offline-safe placeholder images for each scooter.
 * Replace each model's `image` property with a real showroom photo (e.g. "images/komaki-x-one.jpg").
 */
function makeScooterPlaceholder(label, sublabel, bgFrom, bgTo, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="400" height="250" role="img" aria-label="${label}">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${bgFrom}"/>
          <stop offset="100%" stop-color="${bgTo}"/>
        </linearGradient>
      </defs>
      <rect width="400" height="250" fill="url(#bg)"/>
      <circle cx="332" cy="48" r="64" fill="${accent}" fill-opacity="0.09"/>
      <circle cx="48" cy="212" r="46" fill="${accent}" fill-opacity="0.07"/>
      <ellipse cx="200" cy="204" rx="126" ry="10" fill="${accent}" fill-opacity="0.1"/>
      <g fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="118" cy="180" r="24" fill="#ffffff" stroke-width="6"/>
        <circle cx="118" cy="180" r="7" fill="${accent}"/>
        <circle cx="282" cy="180" r="24" fill="#ffffff" stroke-width="6"/>
        <circle cx="282" cy="180" r="7" fill="${accent}"/>
        <path d="M118 180 L154 122 L234 122 C252 122 262 136 268 158 L282 180" fill="${accent}" fill-opacity="0.16"/>
        <path d="M150 122 L138 112 L186 112 L194 122"/>
        <path d="M244 122 L232 84 L214 84"/>
        <path d="M236 94 L256 90" stroke-width="7"/>
        <path d="M158 180 L256 180" stroke-width="6"/>
        <rect x="204" y="142" width="22" height="12" rx="4" fill="${accent}" stroke="none"/>
      </g>
      <rect x="16" y="15" width="128" height="24" rx="12" fill="#ffffff" fill-opacity="0.92"/>
      <text x="80" y="31" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="700" fill="${accent}" letter-spacing="0.35">SHOWROOM PHOTO TODO</text>
      <text x="200" y="226" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="12" font-weight="700" fill="#173124">${label}</text>
      <text x="200" y="241" text-anchor="middle" font-family="system-ui, -apple-system, sans-serif" font-size="10.5" font-weight="500" fill="#43574c">${sublabel}</text>
    </svg>
  `.trim();

  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

const MODELS = [
  {
    id: "future-green-volt-48v",
    name: "Future Green Volt (48V)",
    type: "scooter",
    tier: "under-45",
    price: 36000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lead-Acid",
    batteryPack: "48V Pack",
    batteryKwh: null,
    rangeKm: 50,
    rangeLabel: "40–50 km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "In-house low-speed model · Reverse gear, digital meter",
    petrolBenchmarkPrice: 85000,
    image: makeScooterPlaceholder("Future Green Volt (48V)", "Lead-Acid · Claimed 40–50 km", "#e8f6ee", "#cde8d9", "#0d7a47")
  },
  {
    id: "budget-60v-25ah",
    name: "Assembled 60V 25Ah",
    type: "scooter",
    tier: "under-45",
    price: 38000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lead-Acid",
    batteryPack: "60V 25Ah",
    batteryKwh: null,
    rangeKm: 65,
    rangeLabel: "60–70 km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "Budget battery pack · Everyday short-distance rides",
    petrolBenchmarkPrice: 85000,
    image: makeScooterPlaceholder("Assembled 60V 25Ah", "Lead-Acid · Claimed 60–70 km", "#ecf5f2", "#d2e5df", "#0f766e")
  },
  {
    id: "budget-60v-28ah",
    name: "Assembled 60V 28Ah",
    type: "scooter",
    tier: "under-45",
    price: 39000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lead-Acid",
    batteryPack: "60V 28Ah",
    batteryKwh: null,
    rangeKm: 75,
    rangeLabel: "70–80 km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "Extra capacity 60V pack for daily Kolkata commutes",
    petrolBenchmarkPrice: 85000,
    image: makeScooterPlaceholder("Assembled 60V 28Ah", "Lead-Acid · Claimed 70–80 km", "#eaf5ec", "#cee6d3", "#15803d")
  },
  {
    id: "budget-60v-32ah-lithium",
    name: "60V 32Ah Lithium",
    type: "scooter",
    tier: "under-45",
    price: 40000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lithium",
    batteryPack: "60V 32Ah Li-ion",
    batteryKwh: null,
    rangeKm: 90,
    rangeLabel: "80–100 km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "Lightweight lithium pack · Confirm specs at showroom",
    petrolBenchmarkPrice: 88000,
    image: makeScooterPlaceholder("60V 32Ah Lithium", "Lithium · Claimed 80–100 km", "#e2f5ee", "#c2e7d9", "#0b6e41")
  },
  {
    id: "yakuza-rubie",
    name: "Yakuza Rubie",
    type: "scooter",
    tier: "under-45",
    price: 41320,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lead-Acid",
    batteryPack: "60V Pack",
    batteryKwh: null,
    rangeKm: 65,
    rangeLabel: "60–70 km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "Popular multi-brand city commuter at Future Green",
    petrolBenchmarkPrice: 88000,
    image: makeScooterPlaceholder("Yakuza Rubie", "Lead-Acid · Claimed 60–70 km", "#eef6ea", "#d5e8cd", "#15803d")
  },
  {
    id: "komaki-x-one",
    name: "Komaki X-One / X1",
    type: "scooter",
    tier: "under-45",
    price: 42000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lead-Acid",
    batteryPack: "48V / 60V",
    batteryKwh: null,
    rangeKm: 60,
    rangeLabel: "60+ km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "Low-speed 25 km/h commuter · Easy city handling",
    petrolBenchmarkPrice: 88000,
    image: makeScooterPlaceholder("Komaki X-One / X1", "Low-speed · Claimed 60+ km", "#e6f5f0", "#cbe6dc", "#0d7a47")
  },
  {
    id: "yakuza-neu-48v",
    name: "Yakuza Neu (48V)",
    type: "scooter",
    tier: "45-to-65",
    price: 45900,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lead-Acid",
    batteryPack: "48V Base",
    batteryKwh: null,
    rangeKm: 60,
    rangeLabel: "55–65 km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: 25,
    highlights: "48V base variant · Daily city commuter",
    petrolBenchmarkPrice: 90000,
    image: makeScooterPlaceholder("Yakuza Neu (48V)", "Lead-Acid · Claimed 55–65 km", "#edf5f3", "#d2e5e0", "#0f766e")
  },
  {
    id: "jaguar-pro-plus",
    name: "Jaguar / Pro Plus Series",
    type: "scooter",
    tier: "over-65",
    price: 68000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lithium",
    batteryPack: "Long-Range Li-ion",
    batteryKwh: null,
    rangeKm: 85,
    rangeLabel: "80–90+ km",
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: null,
    highlights: "Dual disc brakes, Bluetooth · Confirm lithium warranty at showroom",
    petrolBenchmarkPrice: 95000,
    image: makeScooterPlaceholder("Jaguar / Pro Plus", "Lithium · Claimed 80–90+ km", "#e1f4ec", "#c0e4d6", "#0b5d36")
  },
  {
    id: "long-range-dual-battery",
    name: "Long-Range Dual-Battery",
    type: "scooter",
    tier: "over-65",
    price: 95000,
    priceNote: "Price may vary, confirm at showroom",
    batteryType: "Lithium",
    batteryPack: "Dual / Multi-Battery",
    batteryKwh: null,
    rangeKm: null,
    rangeLabel: null,
    typicalRange: null,
    chargeHours: null,
    warrantyYears: null,
    rtoStatus: "Confirm RTO at showroom",
    noRto: false,
    topSpeedKmh: null,
    highlights: "Multi-battery setup, dual disc brakes · Confirm specs at showroom",
    petrolBenchmarkPrice: 105000,
    image: makeScooterPlaceholder("Long-Range Dual-Battery", "Lithium · Dual Battery Setup", "#dff2ea", "#b9dfcf", "#095c35")
  }
];

// Expose cleanly on window for direct access across classic scripts and checks.
if (typeof window !== "undefined") {
  window.MODELS = MODELS;
}
