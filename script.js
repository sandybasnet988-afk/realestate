/* Homes Real Estate - vanilla JS */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const yearEl = $("#year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Mobile nav toggle
const navToggle = $(".nav-toggle");
const navEl = $(".nav");
if (navToggle && navEl) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    navEl.setAttribute("aria-expanded", String(!expanded));
  });
}

// Data (placeholder listings)
const properties = [
  {
    id: 1,
    type: "house",
    title: "Willow Creek Family Home",
    location: "Austin, TX",
    price: 645000,
    beds: 4,
    baths: 3,
    tag: "Move-in ready",
  },
  {
    id: 2,
    type: "apartment",
    title: "Cedar Loft with City Views",
    location: "Denver, CO",
    price: 395000,
    beds: 2,
    baths: 2,
    tag: "Top location",
  },
  {
    id: 3,
    type: "villa",
    title: "Olive Ridge Luxury Villa",
    location: "Phoenix, AZ",
    price: 990000,
    beds: 5,
    baths: 4,
    tag: "Luxury",
  },
  {
    id: 4,
    type: "house",
    title: "Maple Grove Modern Farmhouse",
    location: "Raleigh, NC",
    price: 725000,
    beds: 4,
    baths: 2,
    tag: "Popular",
  },
  {
    id: 5,
    type: "apartment",
    title: "Briar Street Designer Apartment",
    location: "Chicago, IL",
    price: 410000,
    beds: 2,
    baths: 1,
    tag: "Great value",
  },
  {
    id: 6,
    type: "villa",
    title: "Saffron Bay Poolside Retreat",
    location: "San Diego, CA",
    price: 1210000,
    beds: 4,
    baths: 3,
    tag: "Private pool",
  },
  {
    id: 7,
    type: "house",
    title: "Heritage Hill Spacious Home",
    location: "Columbus, OH",
    price: 560000,
    beds: 3,
    baths: 2,
    tag: "Family-friendly",
  },
  {
    id: 8,
    type: "apartment",
    title: "Lakeside Corner Unit",
    location: "Minneapolis, MN",
    price: 350000,
    beds: 1,
    baths: 1,
    tag: "Water view",
  },
  {
    id: 9,
    type: "villa",
    title: "Rosewood Golf Estate",
    location: "Las Vegas, NV",
    price: 860000,
    beds: 4,
    baths: 3,
    tag: "Golf nearby",
  },
];

const money = (n) =>
  new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);

const typeLabel = (t) => {
  if (t === "house") return "House";
  if (t === "apartment") return "Apartment";
  if (t === "villa") return "Villa";
  return "Property";
};

function propCard(p) {
  return `
    <article class="prop-card" data-id="${p.id}" data-type="${p.type}">
      <div class="thumb" aria-hidden="true"></div>
      <div class="body">
        <div class="row">
          <h3>${p.title}</h3>
          <span class="tag">${p.tag}</span>
        </div>
        <div class="sub">${p.location}</div>
        <div class="row" style="gap:12px; align-items:flex-end;">
          <div class="sub">${p.beds} Beds • ${p.baths} Baths</div>
          <div class="price" style="font-weight:1000; color: var(--brown);">${money(p.price)}</div>
        </div>
      </div>
    </article>
  `;
}

// Featured
const featuredGrid = $("#featuredGrid");
if (featuredGrid) {
  const featured = [...properties].sort((a, b) => b.price - a.price).slice(0, 3);
  featuredGrid.innerHTML = featured.map(propCard).join("");
}

// Properties section filters + sort
const propertyGrid = $("#propertyGrid");
const segButtons = $$(".seg-btn");
const sortBtn = $("#sortBtn");
const sortLabel = $("#sortLabel");

let activeType = "all";
let sortMode = "asc"; // price low->high

function renderProperties() {
  if (!propertyGrid) return;

  let list = [...properties];
  if (activeType !== "all") list = list.filter((p) => p.type === activeType);
  list.sort((a, b) => (sortMode === "asc" ? a.price - b.price : b.price - a.price));

  propertyGrid.innerHTML = list.map(propCard).join("");
}

segButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    segButtons.forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    activeType = btn.dataset.filter || "all";
    renderProperties();
  });
});

if (sortBtn) {
  sortBtn.addEventListener("click", () => {
    sortMode = sortMode === "asc" ? "desc" : "asc";
    sortLabel.textContent = sortMode === "asc" ? "Price (Low → High)" : "Price (High → Low)";
    renderProperties();
  });
}

renderProperties();

// Hero quick search
const searchForm = $("#searchForm");
const resultsEl = $("#results");
const emptyState = $("#emptyState");
const clearBtn = $("#clearBtn");
const locationInput = $("#location");
const typeSelect = $("#type");
const budgetRange = $("#budget");
const budgetVal = $("#budgetVal");

if (budgetRange && budgetVal) {
  const updateBudgetText = () => (budgetVal.textContent = money(Number(budgetRange.value)).replace('.00', ''));
  updateBudgetText();
  budgetRange.addEventListener("input", updateBudgetText);
}

function heroSearch() {
  if (!searchForm) return;

  const location = (locationInput?.value || "").trim().toLowerCase();
  const type = typeSelect?.value || "any";
  const budget = budgetRange ? Number(budgetRange.value) : Infinity;

  let list = [...properties];

  if (type !== "any") list = list.filter((p) => p.type === type);
  if (Number.isFinite(budget)) list = list.filter((p) => p.price <= budget);
  if (location) list = list.filter((p) => p.location.toLowerCase().includes(location));

  if (list.length === 0) {
    resultsEl && (resultsEl.innerHTML = "");
    emptyState && emptyState.removeAttribute("hidden");
    return;
  }

  emptyState && emptyState.setAttribute("hidden", "");

  // show top 4 matches (closest to budget)
  list.sort((a, b) => Math.abs(budget - b.price) - Math.abs(budget - a.price));
  const top = list.slice(0, 4);
  resultsEl.innerHTML = top.map(propCard).join("");
}

if (searchForm) {
  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    heroSearch();
  });
}

if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (locationInput) locationInput.value = "";
    if (typeSelect) typeSelect.value = "any";
    if (budgetRange) budgetRange.value = budgetRange.min ? budgetRange.value : 600000;
    if (budgetRange && budgetVal) budgetVal.textContent = money(Number(budgetRange.value)).replace('.00', '');

    if (resultsEl) resultsEl.innerHTML = "";
    if (emptyState) emptyState.setAttribute("hidden", "");
  });
}

// Close nav when clicking a link (mobile)
$$('.nav-list a').forEach((a) => {
  a.addEventListener('click', () => {
    if (navToggle && navEl) {
      navToggle.setAttribute('aria-expanded', 'false');
      navEl.setAttribute('aria-expanded', 'false');
    }
  });
});

// Contact form: fake submit
const contactForm = $("#contactForm");
const formNote = $("#formNote");
if (contactForm) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (formNote) {
      formNote.textContent = "Message sent! We’ll contact you soon.";
      formNote.style.marginTop = "10px";
    }
    contactForm.reset();
    setTimeout(() => {
      if (formNote) formNote.textContent = "";
    }, 4000);
  });
}

