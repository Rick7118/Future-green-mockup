// Future Green — Interactive site logic (vanilla JS, works directly via file://)
/*
 * DEV-ONLY TODO CHECKLIST — Remaining placeholders to confirm/replace before launch:
 * - Opening hours (Dhakuria & Ruby in CONFIG.OUTLETS)
 * - Confirm with owner whether second outlet is named Ruby or Anandapur/Nazirabad
 * - WhatsApp number (CONFIG.WHATSAPP_NUMBER — verify before launch)
 * - Official logo file (header, footer, favicon in index.html)
 * - Product photos (replace inline SVG placeholders in models.js)
 * - chargeHours (in models.js — currently null, displays "Confirm at showroom")
 * - batteryKwh (in models.js — currently null, displays "Confirm at showroom")
 * - warrantyYears (in models.js — currently null, displays "Confirm at showroom")
 * - typicalRange (in models.js — optional, for confirmed real-world range values)
 * - RTO/license status per model (in models.js — confirm at showroom)
 */

const CONFIG = {
  // Primary WhatsApp & showroom contact number (international format, digits only)
  WHATSAPP_NUMBER: "917980758113",
  DEFAULT_WA_MESSAGE: "Hi, I want to book a test ride with Future Green in Kolkata.",

  SOCIAL: {
    instagram: "https://www.instagram.com/futuregreenkolkata/",
    facebook: "https://www.facebook.com/futuregreen24/"
  },

  // TODO: confirm with owner whether second outlet is named Ruby or Anandapur/Nazirabad
  // TODO: Replace "Confirm at showroom" opening hours once confirmed
  OUTLETS: [
    {
      id: "dhakuria",
      name: "Dhakuria Outlet",
      area: "South Kolkata",
      address: "8, Maharaja Tagore Rd, Dhakuria, Kolkata, West Bengal 700031",
      landmark: "Near Dhakuria Kalibari",
      hours: "Confirm at showroom",
      phoneDisplay: "+91 79807 58113",
      phoneHref: "tel:+917980758113",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=8+Maharaja+Tagore+Rd+Dhakuria+Kolkata+700031"
    },
    {
      id: "ruby",
      name: "Anandapur / Nazirabad Outlet",
      area: "Near Ruby · EM Bypass",
      address: "Anandapur Rd, Nazirabad, Kolkata, West Bengal 700150",
      landmark: "Off EM Bypass, Ruby–Anandapur stretch",
      hours: "Confirm at showroom",
      phoneDisplay: "+91 79807 58113",
      phoneHref: "tel:+917980758113",
      altPhoneDisplay: "+91 86177 14791",
      altPhoneHref: "tel:+918617714791",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Future+Green+Anandapur+Rd+Nazirabad+Kolkata+700150"
    }
  ],

  CALC_DEFAULTS: {
    downPayment: 10000,
    tenureMonths: 24,
    interestRate: 9.5,
    dailyKm: 30,
    petrolPrice: 105,
    petrolMileage: 45,
    evCostPerKm: 0.25
  }
};

// State
const MAX_COMPARE = 2;
const selectedCompareIds = new Set();
let activeFilter = "all";
let petrolPriceEditedByUser = false;

// Formatters (Indian grouping)
const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 1
});

function formatINR(value) {
  return inrFormatter.format(Math.round(value));
}

function formatModelWaUrl(modelName) {
  const message = `Hi, I want to book a test ride for ${modelName}`;
  return buildWhatsAppUrl(message);
}

function buildWhatsAppUrl(message) {
  const number = String(CONFIG.WHATSAPP_NUMBER).trim();
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof text === "string") el.textContent = text;
  return el;
}

function getModelsList() {
  return Array.isArray(window.MODELS) ? window.MODELS : [];
}

function getModelById(id) {
  return getModelsList().find((m) => m.id === id) || null;
}

// Hydrate links & hero summary from CONFIG / MODELS
function initStaticLinks() {
  const defaultWa = buildWhatsAppUrl(CONFIG.DEFAULT_WA_MESSAGE);
  const heroWa = document.getElementById("hero-whatsapp-btn");
  const footerWa = document.getElementById("footer-whatsapp");
  const fabWa = document.getElementById("fab-whatsapp");
  const footerIg = document.getElementById("footer-instagram");
  const footerFb = document.getElementById("footer-facebook");
  const footerYear = document.getElementById("footer-year");

  if (heroWa) heroWa.href = defaultWa;
  if (footerWa) footerWa.href = defaultWa;
  if (fabWa) fabWa.href = defaultWa;
  if (footerIg) footerIg.href = CONFIG.SOCIAL.instagram;
  if (footerFb) footerFb.href = CONFIG.SOCIAL.facebook;
  if (footerYear) footerYear.textContent = String(new Date().getFullYear());

  const models = getModelsList();
  if (models.length > 0) {
    const minPrice = Math.min(...models.map((m) => m.price));
    const minPriceEl = document.getElementById("hero-min-price");
    if (minPriceEl) minPriceEl.textContent = formatINR(minPrice);
  }
}

// Filter tabs setup
function initFilterTabs() {
  const models = getModelsList();
  const countAllEl = document.getElementById("count-all");
  if (countAllEl) {
    countAllEl.textContent = `${models.length} scooters`;
  }

  document.querySelectorAll(".filter-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeFilter = btn.dataset.filter || "all";
      document.querySelectorAll(".filter-tab").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      renderModels();
      syncCompareUI();
    });
  });
}

// Render models grid from MODELS (filtered by active budget tier)
function renderModels() {
  const grid = document.getElementById("models-grid");
  if (!grid) return;

  const allModels = getModelsList();
  const models = activeFilter === "all"
    ? allModels
    : allModels.filter((m) => m.tier === activeFilter);

  const filterStatus = document.getElementById("filter-status");
  if (filterStatus) {
    filterStatus.textContent = `Showing ${models.length} ${models.length === 1 ? "scooter" : "scooters"}`;
  }

  grid.innerHTML = "";

  if (models.length === 0) {
    const empty = createEl("p", "empty-state", "No scooters listed in this budget range yet. Message us on WhatsApp for latest showroom stock.");
    grid.appendChild(empty);
    return;
  }

  models.forEach((model) => {
    const card = createEl("article", "model-card");

    const img = document.createElement("img");
    img.src = model.image;
    img.alt = `${model.name} electric ${model.type}`;
    img.width = 400;
    img.height = 250;
    img.loading = "lazy";
    card.appendChild(img);

    const header = document.createElement("header");
    const badgeRow = createEl("div", "badge-row");
    const isLithium = String(model.batteryType).toLowerCase().includes("lithium");
    badgeRow.appendChild(
      createEl("span", `spec-badge ${isLithium ? "badge-lithium" : "badge-lead-acid"}`, model.batteryType)
    );
    badgeRow.appendChild(
      createEl("span", "spec-badge badge-rto-check", model.rtoStatus || "Confirm RTO at showroom")
    );
    header.appendChild(badgeRow);
    header.appendChild(createEl("h3", "", model.name));
    if (model.highlights) {
      header.appendChild(createEl("p", "model-highlight", model.highlights));
    }
    card.appendChild(header);

    const specsWrap = document.createElement("div");
    const specs = createEl("dl", "model-specs");
    const claimedRange = model.rangeLabel || (model.rangeKm != null ? `${model.rangeKm} km` : "Confirm at showroom");
    const chargeText = model.chargeHours != null ? `${model.chargeHours} hrs` : "Confirm at showroom";
    const specItems = [
      ["Price", `Starting from ${formatINR(model.price)}`, true],
      ["Claimed range", claimedRange, false],
      ["Charge time", chargeText, false]
    ];
    if (model.typicalRange) {
      specItems.push(["Typical range", model.typicalRange, true]);
    }
    specItems.forEach(([label, val, full]) => {
      const group = createEl("div", full ? "spec-full" : "");
      group.appendChild(createEl("dt", "", label));
      group.appendChild(createEl("dd", "", val));
      specs.appendChild(group);
    });
    specsWrap.appendChild(specs);
    if (model.priceNote) {
      specsWrap.appendChild(createEl("p", "model-price-note", model.priceNote));
    }
    card.appendChild(specsWrap);

    const footer = document.createElement("footer");

    const checkboxId = `compare-${model.id}`;
    const compareLabel = createEl("label", "compare-toggle");
    compareLabel.htmlFor = checkboxId;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = checkboxId;
    checkbox.name = "compareModel";
    checkbox.value = model.id;
    checkbox.checked = selectedCompareIds.has(model.id);
    checkbox.addEventListener("change", () => handleCompareToggle(model.id, checkbox.checked));

    compareLabel.appendChild(checkbox);
    compareLabel.appendChild(createEl("span", "", "Compare"));
    footer.appendChild(compareLabel);

    const waBtn = createEl("a", "btn btn-primary btn-block", "Enquire on WhatsApp");
    waBtn.href = formatModelWaUrl(model.name);
    waBtn.target = "_blank";
    waBtn.rel = "noopener noreferrer";
    waBtn.setAttribute("aria-label", `Enquire on WhatsApp for ${model.name}`);
    footer.appendChild(waBtn);

    card.appendChild(footer);
    grid.appendChild(card);
  });
}

function handleCompareToggle(modelId, isChecked) {
  if (isChecked) {
    if (selectedCompareIds.size >= MAX_COMPARE) return;
    selectedCompareIds.add(modelId);
  } else {
    selectedCompareIds.delete(modelId);
  }
  syncCompareUI();
}

function syncCompareUI() {
  const count = selectedCompareIds.size;
  const limitReached = count >= MAX_COMPARE;

  // Disable unchecked boxes once 2 are selected
  document.querySelectorAll('input[name="compareModel"]').forEach((cb) => {
    const isSelected = selectedCompareIds.has(cb.value);
    cb.checked = isSelected;
    cb.disabled = limitReached && !isSelected;
  });

  const statusEl = document.getElementById("compare-status");
  const jumpLink = document.getElementById("jump-to-compare");
  const clearBtn = document.getElementById("clear-compare-btn");
  const emptyEl = document.getElementById("compare-empty");
  const wrapperEl = document.getElementById("compare-table-wrapper");

  if (statusEl) {
    if (count === 0) {
      statusEl.textContent = "0 of 2 selected to compare";
    } else if (count === 1) {
      statusEl.textContent = "1 of 2 selected — pick 1 more";
    } else {
      statusEl.textContent = "2 of 2 selected — comparison ready";
    }
  }

  if (jumpLink) jumpLink.hidden = !limitReached;
  if (clearBtn) clearBtn.hidden = count === 0;

  if (!limitReached) {
    if (emptyEl) emptyEl.hidden = false;
    if (wrapperEl) wrapperEl.hidden = true;
    return;
  }

  const chosen = Array.from(selectedCompareIds).map(getModelById).filter(Boolean);
  if (chosen.length !== 2) return;

  renderCompareTable(chosen[0], chosen[1]);
  if (emptyEl) emptyEl.hidden = true;
  if (wrapperEl) wrapperEl.hidden = false;
}

function renderCompareTable(m1, m2) {
  const col0 = document.getElementById("compare-col-0");
  const col1 = document.getElementById("compare-col-1");
  const tbody = document.getElementById("compare-tbody");
  if (!col0 || !col1 || !tbody) return;

  col0.textContent = m1.name;
  col1.textContent = m2.name;
  tbody.innerHTML = "";

  const hasBothRange = m1.rangeKm != null && m2.rangeKm != null;
  const hasBothCharge = m1.chargeHours != null && m2.chargeHours != null;
  const hasBothBattery = m1.batteryKwh != null && m2.batteryKwh != null;
  const hasBothWarranty = m1.warrantyYears != null && m2.warrantyYears != null;

  const rows = [
    {
      label: "Price",
      v1: `Starting from ${formatINR(m1.price)}`,
      v2: `Starting from ${formatINR(m2.price)}`,
      better: m1.price === m2.price ? 0 : m1.price < m2.price ? 1 : 2,
      tag: "Lower"
    },
    {
      label: "Claimed range",
      v1: m1.rangeLabel || (m1.rangeKm != null ? `${m1.rangeKm} km` : "Confirm at showroom"),
      v2: m2.rangeLabel || (m2.rangeKm != null ? `${m2.rangeKm} km` : "Confirm at showroom"),
      better: !hasBothRange || m1.rangeKm === m2.rangeKm ? 0 : m1.rangeKm > m2.rangeKm ? 1 : 2,
      tag: "Higher"
    },
    ...(m1.typicalRange || m2.typicalRange
      ? [
          {
            label: "Typical range",
            v1: m1.typicalRange || "Confirm at showroom",
            v2: m2.typicalRange || "Confirm at showroom",
            better: 0,
            tag: ""
          }
        ]
      : []),
    {
      label: "Charge time",
      v1: m1.chargeHours != null ? `${m1.chargeHours} hrs` : "Confirm at showroom",
      v2: m2.chargeHours != null ? `${m2.chargeHours} hrs` : "Confirm at showroom",
      better: !hasBothCharge || m1.chargeHours === m2.chargeHours ? 0 : m1.chargeHours < m2.chargeHours ? 1 : 2,
      tag: "Faster"
    },
    {
      label: "Battery",
      v1: m1.batteryKwh != null ? `${m1.batteryType} · ${m1.batteryKwh} kWh` : `${m1.batteryType} · Confirm kWh at showroom`,
      v2: m2.batteryKwh != null ? `${m2.batteryType} · ${m2.batteryKwh} kWh` : `${m2.batteryType} · Confirm kWh at showroom`,
      better: !hasBothBattery || m1.batteryKwh === m2.batteryKwh ? 0 : m1.batteryKwh > m2.batteryKwh ? 1 : 2,
      tag: "Larger"
    },
    {
      label: "RTO status",
      v1: m1.rtoStatus || "Confirm RTO at showroom",
      v2: m2.rtoStatus || "Confirm RTO at showroom",
      better: 0,
      tag: ""
    },
    {
      label: "Warranty",
      v1: m1.warrantyYears != null ? `${m1.warrantyYears} ${m1.warrantyYears === 1 ? "year" : "years"}` : "Confirm at showroom",
      v2: m2.warrantyYears != null ? `${m2.warrantyYears} ${m2.warrantyYears === 1 ? "year" : "years"}` : "Confirm at showroom",
      better: !hasBothWarranty || m1.warrantyYears === m2.warrantyYears ? 0 : m1.warrantyYears > m2.warrantyYears ? 1 : 2,
      tag: "Longer"
    }
  ];

  rows.forEach((row) => {
    const tr = document.createElement("tr");
    const th = createEl("th", "", row.label);
    th.scope = "row";
    tr.appendChild(th);

    [
      [row.v1, row.better === 1],
      [row.v2, row.better === 2]
    ].forEach(([val, isBest]) => {
      const td = createEl("td", isBest ? "is-best" : "");
      td.appendChild(createEl("div", "", val));
      if (isBest) {
        td.appendChild(createEl("span", "best-tag", row.tag));
      }
      tr.appendChild(td);
    });

    tbody.appendChild(tr);
  });

  // Action row for direct WhatsApp enquiry from the table
  const actionTr = document.createElement("tr");
  const actionTh = createEl("th", "", "Test ride");
  actionTh.scope = "row";
  actionTr.appendChild(actionTh);

  [m1, m2].forEach((model) => {
    const td = document.createElement("td");
    const link = createEl("a", "btn btn-primary btn-sm", "Book on WhatsApp");
    link.href = formatModelWaUrl(model.name);
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `Book test ride on WhatsApp for ${model.name}`);
    td.appendChild(link);
    actionTr.appendChild(td);
  });

  tbody.appendChild(actionTr);
}

// Calculator setup & live updates
function initCalculator() {
  const form = document.getElementById("calc-form");
  const modelSelect = document.getElementById("calc-model");
  const petrolVehicleInput = document.getElementById("calc-petrol-vehicle-price");
  if (!form || !modelSelect) return;

  const models = getModelsList();
  modelSelect.innerHTML = "";
  models.forEach((model) => {
    const opt = document.createElement("option");
    opt.value = model.id;
    opt.textContent = `${model.name} — ${formatINR(model.price)}`;
    modelSelect.appendChild(opt);
  });

  // Apply defaults from CONFIG
  document.getElementById("calc-down-payment").value = CONFIG.CALC_DEFAULTS.downPayment;
  document.getElementById("calc-tenure").value = CONFIG.CALC_DEFAULTS.tenureMonths;
  document.getElementById("calc-interest").value = CONFIG.CALC_DEFAULTS.interestRate;
  document.getElementById("calc-daily-km").value = CONFIG.CALC_DEFAULTS.dailyKm;
  document.getElementById("calc-petrol-price").value = CONFIG.CALC_DEFAULTS.petrolPrice;
  document.getElementById("calc-petrol-mileage").value = CONFIG.CALC_DEFAULTS.petrolMileage;
  document.getElementById("calc-ev-cost").value = CONFIG.CALC_DEFAULTS.evCostPerKm;

  if (models[0] && petrolVehicleInput) {
    petrolVehicleInput.value = models[0].petrolBenchmarkPrice || Math.round(models[0].price * 0.85);
  }

  modelSelect.addEventListener("change", () => {
    const selected = getModelById(modelSelect.value);
    if (selected && !petrolPriceEditedByUser && petrolVehicleInput) {
      petrolVehicleInput.value = selected.petrolBenchmarkPrice || Math.round(selected.price * 0.85);
    }
    updateCalculator();
  });

  if (petrolVehicleInput) {
    petrolVehicleInput.addEventListener("input", () => {
      petrolPriceEditedByUser = true;
    });
  }

  form.addEventListener("input", updateCalculator);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    updateCalculator();
  });

  updateCalculator();
}

function readNumberField(inputId, errorId, options) {
  const input = document.getElementById(inputId);
  const errorEl = document.getElementById(errorId);
  if (!input) return { valid: false, value: NaN };

  const raw = input.value.trim();
  if (raw === "") {
    if (options.optional) {
      setFieldError(input, errorEl, "");
      return { valid: true, value: null };
    }
    setFieldError(input, errorEl, `Enter ${options.label.toLowerCase()}.`);
    return { valid: false, value: NaN };
  }

  const num = Number(raw);
  if (!Number.isFinite(num)) {
    setFieldError(input, errorEl, `Enter a valid number.`);
    return { valid: false, value: NaN };
  }

  if (options.requirePositive && num <= 0) {
    setFieldError(input, errorEl, `${options.label} must be greater than 0.`);
    return { valid: false, value: num };
  }

  if (!options.requirePositive && num < 0) {
    setFieldError(input, errorEl, `${options.label} cannot be negative.`);
    return { valid: false, value: num };
  }

  if (typeof options.max === "number" && num > options.max) {
    setFieldError(input, errorEl, options.maxMessage || `${options.label} must be ${options.max} or less.`);
    return { valid: false, value: num };
  }

  setFieldError(input, errorEl, "");
  return { valid: true, value: num };
}

function setFieldError(input, errorEl, message) {
  if (message) {
    input.setAttribute("aria-invalid", "true");
    if (errorEl) errorEl.textContent = message;
  } else {
    input.removeAttribute("aria-invalid");
    if (errorEl) errorEl.textContent = "";
  }
}

function updateCalculator() {
  const modelSelect = document.getElementById("calc-model");
  const model = getModelById(modelSelect ? modelSelect.value : "");
  if (!model) return;

  const priceHint = document.getElementById("calc-model-price-hint");
  if (priceHint) {
    priceHint.textContent = `Starting from ${formatINR(model.price)} — confirm at showroom`;
  }

  const calcWaBtn = document.getElementById("calc-whatsapp-btn");
  if (calcWaBtn) {
    calcWaBtn.href = formatModelWaUrl(model.name);
    calcWaBtn.textContent = `Book test ride for ${model.name}`;
  }

  // Validate inputs
  const downPayment = readNumberField("calc-down-payment", "err-down-payment", {
    label: "Down payment",
    requirePositive: false,
    max: model.price,
    maxMessage: `Down payment cannot exceed ${formatINR(model.price)}.`
  });
  const tenure = readNumberField("calc-tenure", "err-tenure", {
    label: "Tenure",
    requirePositive: true,
    max: 120,
    maxMessage: "Tenure must be 120 months or less."
  });
  const interest = readNumberField("calc-interest", "err-interest", {
    label: "Interest rate",
    requirePositive: false,
    max: 40
  });
  const dailyKm = readNumberField("calc-daily-km", "err-daily-km", {
    label: "Daily km",
    requirePositive: true,
    max: 1000
  });
  const petrolPrice = readNumberField("calc-petrol-price", "err-petrol-price", {
    label: "Petrol price",
    requirePositive: true,
    max: 500
  });
  const petrolMileage = readNumberField("calc-petrol-mileage", "err-petrol-mileage", {
    label: "Petrol mileage",
    requirePositive: true,
    max: 200
  });
  const evCost = readNumberField("calc-ev-cost", "err-ev-cost", {
    label: "EV cost per km",
    requirePositive: false,
    max: 50
  });
  const petrolVehiclePrice = readNumberField("calc-petrol-vehicle-price", "err-petrol-vehicle-price", {
    label: "Comparable petrol price",
    requirePositive: false,
    optional: true
  });

  const emiValid = downPayment.valid && tenure.valid && interest.valid;
  const fuelValid = dailyKm.valid && petrolPrice.valid && petrolMileage.valid && evCost.valid;

  const warningEl = document.getElementById("calc-validation-summary");
  if (warningEl) {
    const anyInvalid = !emiValid || !fuelValid || !petrolVehiclePrice.valid;
    warningEl.hidden = !anyInvalid;
    warningEl.textContent = anyInvalid
      ? "Fix the highlighted fields to see updated calculations."
      : "";
  }

  // Output DOM nodes
  const outEmi = document.getElementById("out-emi");
  const outEmiMeta = document.getElementById("out-emi-meta");
  const outPetrolCost = document.getElementById("out-petrol-cost");
  const outEvCost = document.getElementById("out-ev-cost");
  const outMonthlyKm = document.getElementById("out-monthly-km");
  const barPetrol = document.getElementById("bar-petrol");
  const barEv = document.getElementById("bar-ev");
  const outSaving = document.getElementById("out-saving");
  const outSavingYear = document.getElementById("out-saving-year");
  const outBreakeven = document.getElementById("out-breakeven");
  const outBreakevenMeta = document.getElementById("out-breakeven-meta");

  // 1. Reducing-balance EMI
  if (emiValid) {
    const principal = Math.max(0, model.price - downPayment.value);
    const n = tenure.value;
    const r = interest.value / 12 / 100;

    let emi = 0;
    if (principal === 0) {
      emi = 0;
    } else if (r === 0) {
      emi = principal / n;
    } else {
      const factor = Math.pow(1 + r, n);
      emi = (principal * r * factor) / (factor - 1);
    }

    const totalPayable = emi * n;
    const totalInterest = Math.max(0, totalPayable - principal);

    outEmi.textContent = `${formatINR(emi)}/mo`;
    outEmiMeta.textContent =
      principal === 0
        ? "No loan required (full down payment)"
        : `Loan ${formatINR(principal)} · Total interest ${formatINR(totalInterest)}`;
  } else {
    outEmi.textContent = "—";
    outEmiMeta.textContent = "Enter valid loan details to calculate EMI";
  }

  // 2. Fuel cost & savings
  let monthlySaving = null;
  if (fuelValid) {
    const monthlyKm = dailyKm.value * 30;
    const monthlyPetrolCost = (monthlyKm / petrolMileage.value) * petrolPrice.value;
    const monthlyEvCost = monthlyKm * evCost.value;
    monthlySaving = monthlyPetrolCost - monthlyEvCost;

    outPetrolCost.textContent = formatINR(monthlyPetrolCost);
    outEvCost.textContent = formatINR(monthlyEvCost);
    outMonthlyKm.textContent = `Based on ${numberFormatter.format(monthlyKm)} km/month (${numberFormatter.format(dailyKm.value)} km/day × 30 days)`;

    const maxCost = Math.max(monthlyPetrolCost, monthlyEvCost, 1);
    barPetrol.style.inlineSize = `${Math.min(100, (monthlyPetrolCost / maxCost) * 100)}%`;
    barEv.style.inlineSize = `${Math.min(100, (monthlyEvCost / maxCost) * 100)}%`;

    if (monthlySaving >= 0) {
      outSaving.textContent = formatINR(monthlySaving);
      outSavingYear.textContent = `${formatINR(monthlySaving * 12)} saved per year`;
    } else {
      outSaving.textContent = `-${formatINR(Math.abs(monthlySaving))}`;
      outSavingYear.textContent = "EV costs more at these inputs";
    }
  } else {
    outPetrolCost.textContent = "—";
    outEvCost.textContent = "—";
    outMonthlyKm.textContent = "Enter valid usage details to compare costs";
    barPetrol.style.inlineSize = "0%";
    barEv.style.inlineSize = "0%";
    outSaving.textContent = "—";
    outSavingYear.textContent = "—";
  }

  // 3. Break-even period on upfront price difference vs comparable petrol vehicle
  if (!petrolVehiclePrice.valid) {
    outBreakeven.textContent = "—";
    outBreakevenMeta.textContent = "Enter a valid petrol vehicle price";
    return;
  }
  if (petrolVehiclePrice.value === null || petrolVehiclePrice.value === 0) {
    outBreakeven.textContent = "—";
    outBreakevenMeta.textContent = "Enter a petrol vehicle price above";
    return;
  }
  if (!fuelValid) {
    outBreakeven.textContent = "—";
    outBreakevenMeta.textContent = "Requires valid fuel inputs";
    return;
  }

  const priceDiff = model.price - petrolVehiclePrice.value;
  if (priceDiff <= 0) {
    outBreakeven.textContent = "Immediate";
    outBreakevenMeta.textContent =
      priceDiff === 0
        ? "Same upfront price as petrol"
        : `EV is ${formatINR(Math.abs(priceDiff))} cheaper upfront`;
  } else if (monthlySaving === null || monthlySaving <= 0) {
    outBreakeven.textContent = "N/A";
    outBreakevenMeta.textContent = "No monthly fuel saving to offset price gap";
  } else {
    const months = Math.ceil(priceDiff / monthlySaving);
    const years = (months / 12).toFixed(1);
    outBreakeven.textContent = `${numberFormatter.format(months)} months`;
    outBreakevenMeta.textContent = `~${years} yrs to recover ${formatINR(priceDiff)} price gap`;
  }
}

// Render Kolkata outlets from CONFIG.OUTLETS
function renderOutlets() {
  const grid = document.getElementById("outlets-grid");
  if (!grid) return;
  grid.innerHTML = "";

  CONFIG.OUTLETS.forEach((outlet) => {
    const card = createEl("article", "outlet-card card");

    const header = createEl("div", "outlet-header");
    header.appendChild(createEl("h3", "", outlet.name));
    header.appendChild(createEl("span", "outlet-badge", outlet.area));
    card.appendChild(header);

    const details = createEl("div", "outlet-details");
    const addrP = createEl("p", "");
    addrP.appendChild(createEl("strong", "", "Address: "));
    addrP.appendChild(document.createTextNode(outlet.address));
    details.appendChild(addrP);

    if (outlet.landmark) {
      const landmarkP = createEl("p", "");
      landmarkP.appendChild(createEl("strong", "", "Landmark: "));
      landmarkP.appendChild(document.createTextNode(outlet.landmark));
      details.appendChild(landmarkP);
    }

    const hoursP = createEl("p", "");
    hoursP.appendChild(createEl("strong", "", "Hours: "));
    hoursP.appendChild(document.createTextNode(outlet.hours));
    details.appendChild(hoursP);

    const phoneP = createEl("p", "");
    phoneP.appendChild(createEl("strong", "", "Phone: "));
    const primaryPhoneLink = createEl("a", "", outlet.phoneDisplay);
    primaryPhoneLink.href = outlet.phoneHref;
    phoneP.appendChild(primaryPhoneLink);
    if (outlet.altPhoneDisplay && outlet.altPhoneHref) {
      phoneP.appendChild(document.createTextNode(" / "));
      const altPhoneLink = createEl("a", "", outlet.altPhoneDisplay);
      altPhoneLink.href = outlet.altPhoneHref;
      phoneP.appendChild(altPhoneLink);
    }
    details.appendChild(phoneP);

    card.appendChild(details);

    const actions = createEl("div", "outlet-actions");
    const mapsBtn = createEl("a", "btn btn-primary", "Open in Maps");
    mapsBtn.href = outlet.mapsUrl;
    mapsBtn.target = "_blank";
    mapsBtn.rel = "noopener noreferrer";
    mapsBtn.setAttribute("aria-label", `Open in Maps for ${outlet.name}`);
    actions.appendChild(mapsBtn);

    const callBtn = createEl("a", "btn btn-secondary", "Call outlet");
    callBtn.href = outlet.phoneHref;
    callBtn.setAttribute("aria-label", `Call ${outlet.name}`);
    actions.appendChild(callBtn);

    card.appendChild(actions);
    grid.appendChild(card);
  });
}

// Boot
document.addEventListener("DOMContentLoaded", () => {
  initStaticLinks();
  initFilterTabs();
  renderModels();
  renderOutlets();
  initCalculator();
  syncCompareUI();

  const clearBtn = document.getElementById("clear-compare-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      selectedCompareIds.clear();
      syncCompareUI();
    });
  }
});
