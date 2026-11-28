// Friday Verdict — the views: how a deal card, the board and a deal page
// are turned into HTML. All money is formatted here, and every discount is
// worked out from the two prices in data.js, so the numbers on screen can
// never drift from the data.

import { deals, verdicts, checks } from "./data.js";

export function discountPct(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function money(amount) {
  const text = amount % 1 === 0 ? amount.toFixed(0) : amount.toFixed(2);
  return "$" + Number(text).toLocaleString("en-US", { minimumFractionDigits: amount % 1 === 0 ? 0 : 2 });
}

export function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// "2026-11-28T10:22:00Z" -> "Nov 28, 2026, 10:22 UTC (17:22 WIB)"
export function checkedLabel(iso) {
  const date = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  const utc = `${months[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
  const wib = new Date(date.getTime() + 7 * 3600 * 1000);
  const wibText = `${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())} WIB`;
  return `${utc} (${wibText})`;
}

function verdictBadge(deal) {
  const v = verdicts[deal.verdict];
  return `<span class="badge badge-${deal.verdict}">${esc(v.label)}</span>`;
}

function priceBlock(deal) {
  const pct = discountPct(deal);
  const wasWord = deal.wasKind === "msrp" ? "MSRP" : "Usual price";
  const per = deal.per ? ` <span class="per">/ ${esc(deal.per)}</span>` : "";
  const saved = deal.was - deal.price;
  const savedText = deal.per
    ? `Save ${money(saved)} a month`
    : `Save ${money(saved)}`;
  return `<p class="prices">
    <span class="price-now">${money(deal.price)}${per}</span>
    <span class="price-was"><s>${money(deal.was)}</s> ${wasWord}</span>
    <span class="off">${pct}% off</span>
    <span class="save">${savedText}</span>
  </p>`;
}

export function dealCard(deal) {
  return `<li class="card">
    <div class="meta">
      <span class="chip chip-store">${esc(deal.store)}</span>
      <span class="chip">${esc(deal.category)}</span>
      ${verdictBadge(deal)}
    </div>
    <h2><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h2>
    ${priceBlock(deal)}
    <p class="evidence">${esc(deal.evidence)}</p>
    <p class="checked-line">Checked ${esc(checkedLabel(deal.checked))} · ${esc(deal.source)}</p>
    <p class="checked-line">Stock: ${esc(deal.stock)}</p>
    <div class="card-actions">
      <a class="btn btn-store" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a>
      <a class="btn btn-detail" href="#/deal/${esc(deal.id)}">Details</a>
    </div>
  </li>`;
}

function howWeCheck() {
  const items = checks
    .map((c) => `<li><strong>${esc(c.title)}</strong> ${esc(c.text)}</li>`)
    .join("\n");
  return `<section class="how" aria-label="How we check">
    <h2>How we check a deal</h2>
    <p>Five traps show up every Black Friday. A deal only gets a verdict after we have looked for each of them.</p>
    <ol>${items}</ol>
  </section>`;
}

export function boardView(state, visible) {
  const categories = [...new Set(deals.map((d) => d.category))].sort();
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  const option = (value, current, label) =>
    `<option value="${esc(value)}"${value === current ? " selected" : ""}>${esc(label)}</option>`;
  const cards = visible.map(dealCard).join("\n") || "";
  const list = visible.length
    ? `<ul class="grid">${cards}</ul>`
    : `<p class="empty">No deals match those filters. Try widening the search or lowering the minimum discount.</p>`;
  return `<h1>Black Friday deals, checked by hand</h1>
  <p class="lede"><strong>${deals.length} deals</strong> for Black Friday and Cyber Monday 2026. Each one was read at its store on 28 November 2026 — sale price, usual price, discount, stock and the evidence behind the verdict, all on the card.</p>
  <form class="toolbar" id="filters">
    <div class="field field-grow">
      <label for="q">Search</label>
      <input id="q" name="q" type="search" placeholder="Try “AirPods”, “TV” or “Dyson”…" value="${esc(state.q)}" autocomplete="off">
    </div>
    <div class="field">
      <label for="category">Category</label>
      <select id="category" name="category">
        ${option("", state.category, "All categories")}
        ${categories.map((c) => option(c, state.category, c)).join("")}
      </select>
    </div>
    <div class="field">
      <label for="store">Store</label>
      <select id="store" name="store">
        ${option("", state.store, "All stores")}
        ${stores.map((s) => option(s, state.store, s)).join("")}
      </select>
    </div>
    <div class="field">
      <label for="minoff">Minimum discount</label>
      <select id="minoff" name="minoff">
        ${option("0", state.minoff, "Any discount")}
        ${option("20", state.minoff, "20% off or more")}
        ${option("40", state.minoff, "40% off or more")}
        ${option("50", state.minoff, "50% off or more")}
      </select>
    </div>
    <div class="field">
      <label for="sort">Sort by</label>
      <select id="sort" name="sort">
        ${option("verdict", state.sort, "Best verdict first")}
        ${option("discount", state.sort, "Biggest discount")}
        ${option("price", state.sort, "Lowest price")}
      </select>
    </div>
  </form>
  <p class="count-line" id="count-line" aria-live="polite">Showing <strong>${visible.length}</strong> of ${deals.length} deals.</p>
  ${list}
  ${howWeCheck()}`;
}

export function detailView(deal) {
  const pct = discountPct(deal);
  const wasWord = deal.wasKind === "msrp" ? "MSRP (manufacturer's suggested price)" : "Usual price";
  const lastRow = deal.lastPrice
    ? `<dt>Last selling price</dt><dd>${money(deal.lastPrice)} — the last price this product actually sold at before this sale.</dd>`
    : "";
  const noteClass = deal.verdict === "doubtful" ? "verdict-note" : "verdict-note good";
  const note = deal.verdict === "doubtful"
    ? "Read the evidence before you buy: the headline discount does not hold up as printed, even though the price itself may still be worth it."
    : "This one passed our price checks: the sale price and the reference price both held up when we looked. Availability is in the stock row below — a good price still needs stock behind it.";
  return `<article class="detail">
    <a class="back-link" href="#/">← All deals</a>
    <div class="meta">
      <span class="chip chip-store">${esc(deal.store)}</span>
      <span class="chip">${esc(deal.category)}</span>
      ${verdictBadge(deal)}
    </div>
    <h1>${esc(deal.title)}</h1>
    ${priceBlock(deal)}
    <p class="${noteClass}"><strong>Verdict: ${esc(verdicts[deal.verdict].label)}.</strong> ${esc(note)}</p>
    <p class="evidence">${esc(deal.evidence)}</p>
    <dl>
      <dt>Store</dt><dd>${esc(deal.store)}</dd>
      <dt>Sale price</dt><dd>${money(deal.price)}${deal.per ? ` per ${esc(deal.per)}` : ""}</dd>
      <dt>${esc(wasWord)}</dt><dd>${money(deal.was)} — the discount of ${pct}% is worked out from these two prices.</dd>
      ${lastRow}
      <dt>Checked</dt><dd>${esc(checkedLabel(deal.checked))}</dd>
      <dt>Source</dt><dd>${esc(deal.source)}</dd>
      <dt>Stock</dt><dd>${esc(deal.stock)}</dd>
      <dt>Terms</dt><dd>${esc(deal.terms)}</dd>
    </dl>
    <div class="card-actions">
      <a class="btn btn-store" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a>
      <a class="btn btn-detail" href="#/">Back to all deals</a>
    </div>
  </article>
  ${howWeCheck()}`;
}

export function notFoundView(id) {
  return `<article class="detail">
    <a class="back-link" href="#/">← All deals</a>
    <h1>No deal by that name</h1>
    <p>There is no deal with the address “${esc(id)}” on this board. It may have been removed, or the link may be mistyped.</p>
    <a class="btn btn-store" href="#/">See all deals</a>
  </article>`;
}
