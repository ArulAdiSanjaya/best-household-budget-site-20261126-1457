// The household ledger: loads the seed month, keeps edits in localStorage, and
// answers every "how much?" question the pages ask. No network, no cookies.

import { SEED } from "./data.js";

const KEY = "hearthledger-v1";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return clone(SEED);
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !Array.isArray(parsed.categories)) {
      return clone(SEED);
    }
    return parsed;
  } catch {
    return clone(SEED);
  }
}

let state = load();

export function getState() {
  return state;
}

export function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode or a full store: the month still works in memory.
  }
}

export function resetMonth() {
  state = clone(SEED);
  save();
  return state;
}

export function totalIncome() {
  return state.income.reduce((sum, row) => sum + row.amount, 0);
}

export function totalSpent() {
  return state.transactions.reduce((sum, row) => sum + row.amount, 0);
}

export function savedThisMonth() {
  return state.savingsTransfer.amount;
}

export function remaining() {
  return totalIncome() - totalSpent() - savedThisMonth();
}

export function plannedTotal() {
  return state.categories.reduce((sum, cat) => sum + cat.budget, 0);
}

/** Spending per category, in the categories' own order. */
export function categorySpend() {
  const spent = new Map(state.categories.map((cat) => [cat.name, 0]));
  for (const tx of state.transactions) {
    if (spent.has(tx.category)) spent.set(tx.category, spent.get(tx.category) + tx.amount);
  }
  return state.categories.map((cat) => ({
    name: cat.name,
    budget: cat.budget,
    spent: spent.get(cat.name) || 0,
    color: cat.color,
  }));
}

export function categoryByName(name) {
  return state.categories.find((cat) => cat.name === name);
}

export function addTransaction(tx) {
  const id = "t" + Date.now().toString(36);
  state.transactions.push({ id, ...tx });
  state.transactions.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  save();
  return id;
}

export function removeTransaction(id) {
  state.transactions = state.transactions.filter((tx) => tx.id !== id);
  save();
}

export function setBudget(categoryName, amount) {
  const cat = categoryByName(categoryName);
  if (!cat) return false;
  cat.budget = Math.max(0, Math.round(amount));
  save();
  return true;
}

export function toggleBill(id) {
  const bill = state.bills.find((b) => b.id === id);
  if (!bill) return false;
  bill.paid = !bill.paid;
  save();
  return true;
}

export function upcomingBills() {
  return state.bills.filter((b) => !b.paid);
}

export function paidBillsTotal() {
  return state.bills.filter((b) => b.paid).reduce((sum, b) => sum + b.amount, 0);
}

export function contributeToGoal(id, amount) {
  const goal = state.goals.find((g) => g.id === id);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, amount));
  save();
  return true;
}

/** Six-month trend: the five past months plus this month, computed live. */
export function monthTrend() {
  const rows = state.pastMonths.map((m) => ({ ...m }));
  rows.push({ month: "Nov 2026", income: totalIncome(), spent: Math.round(totalSpent()) });
  return rows;
}

export function averageSpend() {
  const rows = monthTrend();
  return rows.reduce((sum, m) => sum + m.spent, 0) / rows.length;
}

/** Plain-text insights for the Reports page, computed from the live figures. */
export function insights() {
  const rows = categorySpend();
  const over = rows.filter((r) => r.spent > r.budget);
  const top = [...rows].sort((a, b) => b.spent - a.spent)[0];
  const cheapest = [...rows].filter((r) => r.spent > 0).sort((a, b) => a.spent - b.spent)[0];
  const avg = averageSpend();
  const out = [];
  if (over.length === 0) {
    out.push("Every category is inside its budget with two days of November left — the plan is holding.");
  } else {
    out.push(
      over.map((r) => r.name).join(" and ") +
        (over.length === 1 ? " is" : " are") +
        " over budget. Small trims there cover the gap without touching anything else.",
    );
  }
  out.push(
    top.name + " is the biggest slice at " + Math.round((top.spent / totalSpent()) * 100) +
      "% of November spending — mostly the fixed rent, which never moves.",
  );
  out.push(
    "Six-month average spending is " + Math.round(avg).toLocaleString("en-US", { style: "currency", currency: "USD" }) +
      " a month; November is running " +
      (totalSpent() < avg ? "below" : "above") +
      " that average.",
  );
  if (cheapest) {
    out.push(cheapest.name + " is the smallest spend this month at " + cheapest.spent.toLocaleString("en-US", { style: "currency", currency: "USD" }) + ".");
  }
  return out;
}

/** CSV of every transaction, for the Reports download. */
export function transactionsCsv() {
  const lines = ["Date,Category,Payee,Note,Amount"];
  const rows = [...state.transactions].sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const tx of rows) {
    const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
    lines.push([tx.date, q(tx.category), q(tx.payee), q(tx.note), tx.amount.toFixed(2)].join(","));
  }
  return lines.join("\n");
}
