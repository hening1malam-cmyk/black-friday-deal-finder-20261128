// Friday Verdict — the wiring: hash routing, the board's search, filters
// and sorting, and the deal pages. The data lives in data.js; the HTML
// lives in views.js; this file only connects the two to the page.

import { deals, verdicts } from "./data.js";
import { boardView, detailView, notFoundView, discountPct } from "./views.js";

const app = document.getElementById("app");

// The board's controls, kept in one place so a fresh render can restore them.
const state = { q: "", category: "", store: "", minoff: "0", sort: "verdict" };

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let visible = deals.filter((deal) => {
    if (q && !(deal.title + " " + deal.store + " " + deal.category).toLowerCase().includes(q)) return false;
    if (state.category && deal.category !== state.category) return false;
    if (state.store && deal.store !== state.store) return false;
    if (discountPct(deal) < Number(state.minoff)) return false;
    return true;
  });
  const by = {
    verdict: (a, b) => verdicts[a.verdict].rank - verdicts[b.verdict].rank || discountPct(b) - discountPct(a),
    discount: (a, b) => discountPct(b) - discountPct(a) || a.price - b.price,
    price: (a, b) => a.price - b.price || discountPct(b) - discountPct(a),
  };
  return visible.sort(by[state.sort] || by.verdict);
}

function renderBoard() {
  const scrollY = window.scrollY;
  app.innerHTML = boardView(state, applyFilters());
  window.scrollTo(0, scrollY);
  const form = document.getElementById("filters");
  form.addEventListener("submit", (event) => event.preventDefault());
  form.addEventListener("input", (event) => {
    const field = event.target;
    if (field.id in state) state[field.id] = field.value;
    // Re-render, then put the cursor back where it was.
    const id = field.id;
    const cursor = field.selectionStart;
    renderBoard();
    const again = document.getElementById(id);
    if (again) {
      again.focus();
      if (again.type === "search" && cursor !== null) {
        try { again.setSelectionRange(cursor, cursor); } catch { /* older browsers */ }
      }
    }
  });
  form.addEventListener("change", (event) => {
    const field = event.target;
    if (field.id in state) state[field.id] = field.value;
    renderBoard();
  });
}

function render() {
  const hash = window.location.hash || "#/";
  const match = hash.match(/^#\/deal\/([a-z0-9-]+)$/);
  if (hash === "#/" || hash === "" || hash === "#") {
    renderBoard();
    return;
  }
  if (match) {
    const deal = deals.find((d) => d.id === match[1]);
    app.innerHTML = deal ? detailView(deal) : notFoundView(match[1]);
    window.scrollTo(0, 0);
    return;
  }
  renderBoard();
}

window.addEventListener("hashchange", render);
render();
