// HearthLedger shell: hash routing, nav highlight, and every button and form
// on the site, wired by delegation so re-renders never lose their handlers.

import {
  addTransaction, removeTransaction, setBudget, toggleBill,
  contributeToGoal, resetMonth, transactionsCsv, getState,
} from "./store.js";
import {
  viewDashboard, viewTransactions, viewBudgets, viewBills, viewGoals, viewReports,
} from "./views.js";

const view = document.getElementById("view");
const ROUTES = {
  dashboard: viewDashboard,
  transactions: viewTransactions,
  budgets: viewBudgets,
  bills: viewBills,
  goals: viewGoals,
  reports: viewReports,
};

// The transactions page keeps its own filter while you type.
let txFilter = { q: "", category: "All" };

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, "");
  const name = hash.split("/")[0];
  return ROUTES[name] ? name : "dashboard";
}

function render() {
  const route = currentRoute();
  view.innerHTML = route === "transactions" ? ROUTES[route](txFilter) : ROUTES[route]();
  for (const link of document.querySelectorAll(".mainnav a")) {
    link.classList.toggle("active", link.dataset.route === route);
  }
  const chip = document.getElementById("today-chip");
  if (chip) chip.textContent = "today is Saturday, November 28, 2026";
  // Keep the search box focused after a filter re-render.
  if (route === "transactions" && txFilter.q) {
    const box = document.getElementById("tx-search");
    if (box) {
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    }
  }
  window.scrollTo(0, 0);
}

function rerenderKeepingFocus() {
  const active = document.activeElement;
  const id = active && active.id;
  render();
  if (id) {
    const again = document.getElementById(id);
    if (again) again.focus();
  }
}

// ---- forms and buttons, handled in one place ----

document.addEventListener("submit", (event) => {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === "add-tx") {
    const data = new FormData(form);
    const amount = Number(data.get("amount"));
    if (!amount || amount <= 0) return;
    addTransaction({
      date: String(data.get("date") || "2026-11-29"),
      category: String(data.get("category")),
      payee: String(data.get("payee")).trim() || "Unnamed",
      note: String(data.get("note") || "").trim(),
      amount: Math.round(amount * 100) / 100,
    });
    txFilter = { q: "", category: "All" };
    render();
    flash("Transaction added — the dashboard and reports already include it.");
  }

  if (form.id === "edit-budget") {
    const data = new FormData(form);
    const amount = Number(data.get("amount"));
    if (Number.isFinite(amount) && amount >= 0 && setBudget(String(data.get("category")), amount)) {
      render();
      flash("Budget saved.");
    }
  }
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) return;

  const deleteBtn = target.closest("[data-delete-tx]");
  if (deleteBtn) {
    removeTransaction(deleteBtn.dataset.deleteTx);
    render();
    flash("Transaction deleted.");
    return;
  }

  const billBtn = target.closest("[data-toggle-bill]");
  if (billBtn) {
    toggleBill(billBtn.dataset.toggleBill);
    render();
    return;
  }

  const goalBtn = target.closest("[data-add-goal]");
  if (goalBtn) {
    contributeToGoal(goalBtn.dataset.addGoal, Number(goalBtn.dataset.amount));
    render();
    flash("Added " + Number(goalBtn.dataset.amount).toLocaleString("en-US", { style: "currency", currency: "USD" }) + " to the goal.");
    return;
  }

  if (target.id === "export-csv") {
    const blob = new Blob([transactionsCsv()], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "hearthledger-november-2026.csv";
    link.click();
    URL.revokeObjectURL(url);
    return;
  }

  if (target.id === "reset-data") {
    resetMonth();
    txFilter = { q: "", category: "All" };
    render();
    flash("Back to the sample month — every edit is undone.");
  }
});

document.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement || target instanceof HTMLSelectElement)) return;
  if (target.id === "tx-search") {
    txFilter = { ...txFilter, q: target.value };
    rerenderKeepingFocus();
  }
  if (target.id === "tx-filter-cat") {
    txFilter = { ...txFilter, category: target.value };
    render();
  }
  if (target.id === "budget-cat") {
    // Show the chosen category's current budget in the amount box.
    const cat = getState().categories.find((c) => c.name === target.value);
    const amount = document.getElementById("budget-amount");
    if (cat && amount) amount.value = String(cat.budget);
  }
});

/** A short note at the top of the page after an action. */
function flash(message) {
  const old = document.querySelector(".flash-note");
  if (old) old.remove();
  const note = document.createElement("p");
  note.className = "notice flash-note";
  note.textContent = message;
  view.prepend(note);
}

window.addEventListener("hashchange", render);
render();
