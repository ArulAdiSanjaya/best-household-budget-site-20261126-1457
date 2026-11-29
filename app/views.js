// One renderer per page. Each returns the page's HTML; main.js swaps it into
// #view and wires the buttons. All figures come from the store, so an edit on
// any page shows up everywhere at once.

import {
  getState, totalIncome, totalSpent, savedThisMonth, remaining, plannedTotal,
  categorySpend, upcomingBills, paidBillsTotal, monthTrend, insights,
} from "./store.js";
import { money, shortDate, longDate, pct, escapeHtml } from "./format.js";
import { donutChart, trendChart } from "./charts.js";

function statCard(label, value, sub, tone) {
  return `<section class="card stat${tone ? " " + tone : ""}">
    <p class="label">${label}</p>
    <p class="value">${value}</p>
    <p class="sub">${sub}</p>
  </section>`;
}

function budgetMeter(row) {
  const used = pct(row.spent, row.budget);
  const tone = used > 100 ? "over" : used >= 85 ? "near" : "";
  const note =
    used > 100
      ? `${money(row.spent - row.budget)} over budget — trim the last days of the month.`
      : used >= 85
        ? `${money(row.budget - row.spent)} left, watch it to the 30th.`
        : `${money(row.budget - row.spent)} left of ${money(row.budget)}.`;
  return `<div class="budget-row">
    <div class="budget-top">
      <span class="name">${escapeHtml(row.name)}</span>
      <span class="figs"><b>${money(row.spent)}</b> of ${money(row.budget)} &middot; ${used}%</span>
    </div>
    <div class="meter" role="img" aria-label="${escapeHtml(row.name)} ${used}% of budget used">
      <span class="${tone}" style="width:${Math.min(100, used)}%"></span>
    </div>
    <p class="budget-note">${note}</p>
  </div>`;
}

export function viewDashboard() {
  const state = getState();
  const spent = totalSpent();
  const income = totalIncome();
  const left = remaining();
  const rows = categorySpend();
  const top = [...rows].sort((a, b) => b.spent - a.spent).slice(0, 5);
  const upcoming = upcomingBills();
  const recent = [...state.transactions].slice(0, 5);
  const legend = rows
    .filter((r) => r.spent > 0)
    .sort((a, b) => b.spent - a.spent)
    .map((r) => `<li><span class="swatch" style="background:${r.color}"></span>${escapeHtml(r.name)}<span class="amt">${money(r.spent)}</span></li>`)
    .join("");

  return `
  <div class="page-head">
    <h1>November at a glance</h1>
    <p class="lede">Maya, Daniel, Sofia and Leo — one household, one ledger. Income is in, the rent is paid,
    and ${money(left)} is still unspent with two days left in the month.</p>
  </div>

  <div class="grid cols-4">
    ${statCard("Income — November", money(income), "Two salaries, Nov 1 &amp; 15", "good")}
    ${statCard("Spent so far", money(spent), pct(spent, income) + "% of income", "")}
    ${statCard("Moved to savings", money(savedThisMonth()), "Emergency fund, Nov 2", "good")}
    ${statCard("Still unspent", money(left), "Of " + money(income) + " earned", left < 0 ? "warn" : "good")}
  </div>

  <div class="grid cols-2w" style="margin-top:16px">
    <section class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">
        ${donutChart(rows, spent)}
        <ul class="donut-legend">${legend}</ul>
      </div>
    </section>
    <section class="card">
      <h2>Biggest budgets</h2>
      ${top.map(budgetMeter).join("")}
      <p style="margin-top:12px"><a href="#/budgets">See all ${rows.length} budgets &rarr;</a></p>
    </section>
  </div>

  <div class="grid cols-2" style="margin-top:16px">
    <section class="card">
      <h2>Bills still to pay <span class="count">${upcoming.length} open</span></h2>
      ${upcoming.length === 0
        ? "<p>Nothing outstanding — every bill is paid.</p>"
        : `<ul style="list-style:none;margin:0;padding:0">${upcoming.map((b) =>
            `<li style="display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:1px solid var(--line)">
              <span>${escapeHtml(b.name)} <span class="hint">due ${shortDate(b.due)}</span></span>
              <b>${money(b.amount)}</b></li>`).join("")}</ul>
        <p style="margin-top:12px"><a href="#/bills">All bills &rarr;</a></p>`}
    </section>
    <section class="card">
      <h2>Latest spending</h2>
      <table>
        <tbody>
          ${recent.map((tx) => `<tr>
            <td>${shortDate(tx.date)}</td>
            <td><span class="cat">${escapeHtml(tx.payee)}</span><br><span class="note">${escapeHtml(tx.category)} — ${escapeHtml(tx.note)}</span></td>
            <td class="num neg">${money(tx.amount)}</td>
          </tr>`).join("")}
        </tbody>
      </table>
      <p style="margin-top:12px"><a href="#/transactions">All ${state.transactions.length} transactions &rarr;</a></p>
    </section>
  </div>`;
}

export function viewTransactions(filter) {
  const state = getState();
  const q = (filter.q || "").toLowerCase();
  const cat = filter.category || "All";
  const rows = state.transactions.filter((tx) => {
    if (cat !== "All" && tx.category !== cat) return false;
    if (!q) return true;
    return (tx.payee + " " + tx.note + " " + tx.category).toLowerCase().includes(q);
  });
  const shown = rows.reduce((sum, tx) => sum + tx.amount, 0);

  return `
  <div class="page-head">
    <h1>Transactions</h1>
    <p class="lede">Every dollar the household spent in November 2026 — ${state.transactions.length} entries,
    ${money(totalSpent())} in all. Add one below and every page updates.</p>
  </div>

  <section class="card" style="margin-bottom:16px">
    <h2>Add a transaction</h2>
    <form id="add-tx" class="form-grid">
      <div class="field"><label for="tx-date">Date</label><input id="tx-date" name="date" type="date" value="2026-11-29" required></div>
      <div class="field"><label for="tx-category">Category</label>
        <select id="tx-category" name="category">${state.categories.map((c) => `<option>${escapeHtml(c.name)}</option>`).join("")}</select></div>
      <div class="field"><label for="tx-payee">Paid to</label><input id="tx-payee" name="payee" type="text" placeholder="e.g. GreenMart" required></div>
      <div class="field"><label for="tx-amount">Amount ($)</label><input id="tx-amount" name="amount" type="number" min="0.01" step="0.01" placeholder="0.00" required></div>
      <div class="field" style="grid-column:1 / -1"><label for="tx-note">Note</label><input id="tx-note" name="note" type="text" placeholder="What was it for?"></div>
      <div><button class="btn" type="submit">Add transaction</button></div>
    </form>
  </section>

  <section class="card">
    <h2>November spending <span class="count">${rows.length} shown &middot; ${money(shown)}</span></h2>
    <div class="toolbar">
      <input type="search" id="tx-search" placeholder="Search payee or note" value="${escapeHtml(filter.q || "")}" aria-label="Search transactions">
      <select id="tx-filter-cat" aria-label="Filter by category">
        <option${cat === "All" ? " selected" : ""}>All</option>
        ${state.categories.map((c) => `<option${cat === c.name ? " selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
      </select>
    </div>
    ${rows.length === 0
      ? `<p class="hint">No transactions match that filter. Clear the search to see the whole month.</p>`
      : `<table class="responsive"><thead><tr>
          <th>Date</th><th>Paid to</th><th>Category</th><th class="num">Amount</th><th></th>
        </tr></thead><tbody>
        ${rows.map((tx) => `<tr>
          <td data-label="Date">${shortDate(tx.date)}</td>
          <td data-label="Paid to"><span class="cat">${escapeHtml(tx.payee)}</span><br><span class="note">${escapeHtml(tx.note)}</span></td>
          <td data-label="Category">${escapeHtml(tx.category)}</td>
          <td data-label="Amount" class="num neg">${money(tx.amount)}</td>
          <td><button type="button" class="btn ghost small" data-delete-tx="${tx.id}">Delete</button></td>
        </tr>`).join("")}
      </tbody></table>`}
  </section>`;
}

export function viewBudgets() {
  const rows = categorySpend();
  const planned = plannedTotal();
  const spent = totalSpent();
  const over = rows.filter((r) => r.spent > r.budget);

  return `
  <div class="page-head">
    <h1>Budgets</h1>
    <p class="lede">The plan for November: ${money(planned)} set aside across ${rows.length} categories, plus
    ${money(savedThisMonth())} straight to savings. ${over.length === 0
      ? "Every category is inside its budget."
      : over.map((r) => r.name).join(" and ") + (over.length === 1 ? " is" : " are") + " over — see the notes below."}</p>
  </div>

  ${over.length > 0 ? `<div class="notice warn"><b>Over budget:</b> ${over.map((r) =>
    `${r.name} is ${money(r.spent - r.budget)} over its ${money(r.budget)} budget`).join("; ")}.</div>` : ""}

  <div class="grid cols-2">
    <section class="card">
      <h2>November plan <span class="count">${money(spent)} spent of ${money(planned)} planned</span></h2>
      ${rows.map(budgetMeter).join("")}
    </section>
    <section class="card">
      <h2>Change a budget</h2>
      <p class="hint">Budgets are monthly caps. Raise one and the plan total moves with it — the dashboard
      and reports always use the number you set here.</p>
      <form id="edit-budget" class="form-grid" style="grid-template-columns:1fr">
        <div class="field"><label for="budget-cat">Category</label>
          <select id="budget-cat" name="category">${rows.map((r) => `<option>${escapeHtml(r.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="budget-amount">New monthly budget ($)</label>
          <input id="budget-amount" name="amount" type="number" min="0" step="1" value="${rows[0].budget}" required></div>
        <div><button class="btn" type="submit">Save budget</button></div>
      </form>
      <h2 style="margin-top:22px">The 50 / 30 / 20 check</h2>
      <p>Needs (housing, groceries, utilities, transport, health): <b>${money(
        rows.filter((r) => ["Housing", "Groceries", "Utilities", "Transport", "Health"].includes(r.name))
          .reduce((s, r) => s + r.spent, 0))}</b> — ${pct(rows.filter((r) => ["Housing", "Groceries", "Utilities", "Transport", "Health"].includes(r.name)).reduce((s, r) => s + r.spent, 0), totalIncome())}% of income.</p>
      <p>Wants (dining, entertainment, clothing, misc): <b>${money(
        rows.filter((r) => ["Dining out", "Entertainment", "Clothing", "Misc"].includes(r.name))
          .reduce((s, r) => s + r.spent, 0))}</b> — ${pct(rows.filter((r) => ["Dining out", "Entertainment", "Clothing", "Misc"].includes(r.name)).reduce((s, r) => s + r.spent, 0), totalIncome())}% of income.</p>
      <p>Savings: <b>${money(savedThisMonth())}</b> — ${pct(savedThisMonth(), totalIncome())}% of income. The old rule of thumb
      says 50 / 30 / 20; this household runs closer to 48 / 10 / 16, and the extra goes to the goals on the next page.</p>
    </section>
  </div>`;
}

export function viewBills() {
  const state = getState();
  const upcoming = upcomingBills();
  const upcomingTotal = upcoming.reduce((s, b) => s + b.amount, 0);

  return `
  <div class="page-head">
    <h1>Bills</h1>
    <p class="lede">Every recurring bill, its due date and whether it is paid. ${upcoming.length} still open,
    ${money(upcomingTotal)} to go; ${money(paidBillsTotal())} already paid this month.</p>
  </div>

  ${upcoming.length > 0 ? `<div class="notice"><b>Next up:</b> ${escapeHtml(upcoming[0].name)} — ${money(upcoming[0].amount)} due ${longDate(upcoming[0].due)}.</div>` : ""}

  <section class="card">
    <h2>All bills <span class="count">${state.bills.length} recurring</span></h2>
    <table class="responsive"><thead><tr>
      <th>Bill</th><th class="num">Amount</th><th>Due</th><th>Status</th><th></th>
    </tr></thead><tbody>
    ${[...state.bills].sort((a, b) => (a.due < b.due ? -1 : 1)).map((b) => `<tr>
      <td data-label="Bill"><span class="cat">${escapeHtml(b.name)}</span></td>
      <td data-label="Amount" class="num">${money(b.amount)}</td>
      <td data-label="Due">${shortDate(b.due)}</td>
      <td data-label="Status"><span class="pill ${b.paid ? "paid" : "due"}">${b.paid ? "Paid" : "Due"}</span></td>
      <td><button type="button" class="btn ghost small" data-toggle-bill="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button></td>
    </tr>`).join("")}
    </tbody></table>
    <p class="hint" style="margin-top:12px">Marking a bill paid updates the dashboard's "still to pay" list right away.</p>
  </section>`;
}

export function viewGoals() {
  const state = getState();
  return `
  <div class="page-head">
    <h1>Savings goals</h1>
    <p class="lede">Four things the household is saving for. Every dollar moved here is a dollar that is not
    spent — the emergency fund alone is ${pct(state.goals[0].saved, state.goals[0].target)}% full.</p>
  </div>

  <div class="grid cols-2">
    ${state.goals.map((g) => {
      const used = pct(g.saved, g.target);
      return `<section class="card">
        <div class="goal-head"><h2>${escapeHtml(g.name)}</h2><span class="target">target ${money(g.target)}</span></div>
        <p class="goal-amount">${money(g.saved)} <small>of ${money(g.target)} &middot; ${used}%</small></p>
        <div class="meter" role="img" aria-label="${escapeHtml(g.name)} ${used}% funded">
          <span style="width:${used}%"></span>
        </div>
        <p class="budget-note">${escapeHtml(g.note)} ${money(g.target - g.saved)} to go.</p>
        <form class="goal-actions" data-goal-form="${g.id}">
          <button type="button" class="btn ghost small" data-add-goal="${g.id}" data-amount="25">+ $25</button>
          <button type="button" class="btn ghost small" data-add-goal="${g.id}" data-amount="50">+ $50</button>
          <button type="button" class="btn ghost small" data-add-goal="${g.id}" data-amount="100">+ $100</button>
        </form>
      </section>`;
    }).join("")}
  </div>

  <section class="card" style="margin-top:16px">
    <h2>How the goals are funded</h2>
    <p>The ${money(savedThisMonth())} automatic transfer on November 2 went to the emergency fund. Anything left
    unspent at the end of the month — currently ${money(remaining())} — is split between the holiday and the new
    fridge at the family meeting on the last Sunday of the month.</p>
  </section>`;
}

export function viewReports() {
  const rows = categorySpend();
  const months = monthTrend();
  const avg = months.reduce((s, m) => s + m.spent, 0) / months.length;
  const sorted = [...rows].sort((a, b) => b.spent - a.spent);

  return `
  <div class="page-head">
    <h1>Reports — June to November 2026</h1>
    <p class="lede">Six months of the household's money. Income holds steady near ${money(7400)} a month;
    spending averages ${money(Math.round(avg))}. November is the month in progress.</p>
  </div>

  <section class="card" style="margin-bottom:16px">
    <h2>Income vs spending</h2>
    ${trendChart(months)}
  </section>

  <div class="grid cols-2">
    <section class="card">
      <h2>November by category</h2>
      <table><thead><tr><th>Category</th><th class="num">Budget</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>
      <tbody>
        ${sorted.map((r) => `<tr>
          <td><span class="swatch" style="background:${r.color}"></span> ${escapeHtml(r.name)}</td>
          <td class="num">${money(r.budget)}</td>
          <td class="num">${money(r.spent)}</td>
          <td class="num">${pct(r.spent, totalSpent())}%</td>
        </tr>`).join("")}
        <tr><td><b>Total</b></td><td class="num"><b>${money(plannedTotal())}</b></td>
        <td class="num"><b>${money(totalSpent())}</b></td><td class="num"><b>100%</b></td></tr>
      </tbody></table>
    </section>
    <section class="card">
      <h2>What the numbers say</h2>
      <ul style="margin:0;padding-left:20px">
        ${insights().map((line) => `<li style="margin-bottom:8px">${escapeHtml(line)}</li>`).join("")}
      </ul>
      <h2 style="margin-top:20px">Take the month with you</h2>
      <p>Download every November transaction as a CSV — dates, categories, payees and amounts — to open in a
      spreadsheet or keep for tax time.</p>
      <button type="button" class="btn" id="export-csv">Download November CSV</button>
    </section>
  </div>`;
}
