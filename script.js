const revenueInput = document.querySelector("#revenue");
const orderValueInput = document.querySelector("#order-value");
const leadRateInput = document.querySelector("#lead-rate");
const prospectRateInput = document.querySelector("#prospect-rate");
const currencyInput = document.querySelector("#currency");
const durationInput = document.querySelector("#duration");
const campaignStartInput = document.querySelector("#campaign-start");

const outputs = {
  prospects: document.querySelector("#prospects-value"),
  leads: document.querySelector("#leads-value"),
  customers: document.querySelector("#customers-value"),
  prospectsChart: document.querySelector("#prospects-chart-value"),
  leadsChart: document.querySelector("#leads-chart-value"),
  customersChart: document.querySelector("#customers-chart-value"),
  leadRate: document.querySelector("#lead-rate-value"),
  prospectRate: document.querySelector("#prospect-rate-value"),
  leadsPercent: document.querySelector("#leads-percent"),
  customersPercent: document.querySelector("#customers-percent"),
  period: document.querySelector("#period-label")
};

const bars = {
  prospects: document.querySelector("#prospects-bar"),
  leads: document.querySelector("#leads-bar"),
  customers: document.querySelector("#customers-bar")
};

const progresses = {
  prospects: document.querySelector("#prospects-progress"),
  leads: document.querySelector("#leads-progress"),
  customers: document.querySelector("#customers-progress")
};

const numberFormat = new Intl.NumberFormat("en-US", {
  maximumFractionDigits: 0
});

function readPositiveNumber(input, fallback = 0) {
  const value = Number(input.value);
  return Number.isFinite(value) && value > 0 ? value : fallback;
}

function niceMaximum(value) {
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(value, 1)));
  return Math.ceil(value / magnitude) * magnitude;
}

function updateAxis(maximum) {
  const axis = document.querySelector("#chart-axis");
  const increment = maximum / 5;
  axis.replaceChildren(
    ...Array.from({ length: 6 }, (_, index) => {
      const label = document.createElement("span");
      label.textContent = numberFormat.format(index * increment);
      return label;
    })
  );
}

function setBarWidth(element, value, maximum) {
  element.style.width = `${Math.max(2, (value / maximum) * 100)}%`;
}

function updateCurrency() {
  const symbols = {
    USD: "$",
    EUR: "€",
    GBP: "£",
    BGN: "лв"
  };
  document.querySelectorAll(".currency-symbol").forEach((element) => {
    element.textContent = symbols[currencyInput.value];
  });
}

function updateForecast() {
  const revenue = Math.max(0, Number(revenueInput.value) || 0);
  const orderValue = readPositiveNumber(orderValueInput, 1);
  const leadRate = readPositiveNumber(leadRateInput, 1);
  const prospectRate = readPositiveNumber(prospectRateInput, 1);

  // Every required customer needs an average order. Rates then work backwards
  // through the funnel so the revenue target remains the starting point.
  const customers = Math.ceil(revenue / orderValue);
  const leads = Math.ceil(customers * 100 / leadRate);
  const prospects = Math.ceil(leads * 100 / prospectRate);
  const maximum = niceMaximum(prospects);

  outputs.customers.textContent = numberFormat.format(customers);
  outputs.leads.textContent = numberFormat.format(leads);
  outputs.prospects.textContent = numberFormat.format(prospects);
  outputs.customersChart.textContent = numberFormat.format(customers);
  outputs.leadsChart.textContent = numberFormat.format(leads);
  outputs.prospectsChart.textContent = numberFormat.format(prospects);

  outputs.leadRate.textContent = `${leadRate.toFixed(2)}%`;
  outputs.prospectRate.textContent = `${prospectRate.toFixed(2)}%`;
  outputs.leadsPercent.textContent = `${prospectRate.toFixed(0)}%`;
  outputs.customersPercent.textContent = `${leadRate.toFixed(0)}%`;
  outputs.period.textContent = `${durationInput.value} month forecast`;

  setBarWidth(bars.prospects, prospects, maximum);
  setBarWidth(bars.leads, leads, maximum);
  setBarWidth(bars.customers, customers, maximum);
  progresses.prospects.style.width = "100%";
  progresses.leads.style.width = `${Math.min(100, (leads / prospects) * 100)}%`;
  progresses.customers.style.width = `${Math.min(100, (customers / prospects) * 100)}%`;
  updateAxis(maximum);
  updateCurrency();

  document.title = `LeadPredictor — ${numberFormat.format(prospects)} prospects needed`;
}

document.querySelector("#calculator-form").addEventListener("submit", (event) => {
  event.preventDefault();
});

[
  revenueInput,
  orderValueInput,
  leadRateInput,
  prospectRateInput,
  currencyInput,
  durationInput,
  campaignStartInput
].forEach((element) => {
  element.addEventListener("input", updateForecast);
  element.addEventListener("change", updateForecast);
});

updateForecast();
