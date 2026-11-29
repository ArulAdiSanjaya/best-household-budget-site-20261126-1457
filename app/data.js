// HearthLedger seed data: the Rivera household's November 2026 month.
// Every figure is the household's own sample month. The store keeps a copy in
// localStorage, so edits in the browser survive a reload; "Reset to the sample
// month" restores exactly this data.

export const SEED = {
  household: "The Rivera household",
  month: "2026-11",
  monthLabel: "November 2026",
  members: ["Maya", "Daniel", "Sofia (9)", "Leo (6)"],

  income: [
    { id: "inc-1", date: "2026-11-01", source: "Maya — salary, Northside Clinic", amount: 4200 },
    { id: "inc-2", date: "2026-11-15", source: "Daniel — salary, Harbor Freight Co.", amount: 3200 },
  ],

  // Money moved to savings on purpose, not spending.
  savingsTransfer: { date: "2026-11-02", amount: 1200, note: "Automatic transfer to the emergency fund" },

  categories: [
    { name: "Housing", budget: 1850, color: "#1e5c40" },
    { name: "Groceries", budget: 720, color: "#d9a441" },
    { name: "Utilities", budget: 310, color: "#3d6b8e" },
    { name: "Transport", budget: 380, color: "#7a6a9b" },
    { name: "Dining out", budget: 240, color: "#c65d3b" },
    { name: "Entertainment", budget: 160, color: "#e07856" },
    { name: "Kids", budget: 300, color: "#5b8c5a" },
    { name: "Health", budget: 220, color: "#b3382e" },
    { name: "Clothing", budget: 120, color: "#8a7d5c" },
    { name: "Household", budget: 150, color: "#6b7f7a" },
    { name: "Misc", budget: 150, color: "#a89f8d" },
  ],

  transactions: [
    { id: "t01", date: "2026-11-01", category: "Housing", payee: "Maple Court Apartments", note: "November rent", amount: 1850 },
    { id: "t02", date: "2026-11-02", category: "Groceries", payee: "GreenMart", note: "Weekly shop — produce, dairy, bread", amount: 96.40 },
    { id: "t03", date: "2026-11-03", category: "Transport", payee: "Sunoco on 5th", note: "Fuel — Daniel's car", amount: 45.00 },
    { id: "t04", date: "2026-11-04", category: "Dining out", payee: "Luigi's Trattoria", note: "Family dinner out", amount: 38.50 },
    { id: "t05", date: "2026-11-05", category: "Entertainment", payee: "StreamFlix", note: "Monthly streaming", amount: 15.99 },
    { id: "t06", date: "2026-11-06", category: "Groceries", payee: "GreenMart", note: "Weekly shop — pantry restock", amount: 128.75 },
    { id: "t07", date: "2026-11-07", category: "Kids", payee: "Riverside Elementary", note: "School lunches — Sofia & Leo", amount: 45.00 },
    { id: "t08", date: "2026-11-08", category: "Health", payee: "Corner Pharmacy", note: "Leo's allergy medicine", amount: 36.20 },
    { id: "t09", date: "2026-11-09", category: "Transport", payee: "Sunoco on 5th", note: "Fuel — Maya's car", amount: 52.00 },
    { id: "t10", date: "2026-11-09", category: "Household", payee: "HomeBase", note: "Cleaning supplies", amount: 42.30 },
    { id: "t11", date: "2026-11-10", category: "Dining out", payee: "The Burger Joint", note: "Saturday lunch with the kids", amount: 62.00 },
    { id: "t12", date: "2026-11-11", category: "Groceries", payee: "GreenMart", note: "Weekly shop", amount: 84.20 },
    { id: "t13", date: "2026-11-12", category: "Utilities", payee: "City Power & Light", note: "October electricity", amount: 142.80 },
    { id: "t14", date: "2026-11-13", category: "Entertainment", payee: "Cineplex", note: "Movie night — two adults, two kids", amount: 32.00 },
    { id: "t15", date: "2026-11-14", category: "Transport", payee: "Metro Transit", note: "Monthly bus pass — Daniel", amount: 68.00 },
    { id: "t16", date: "2026-11-14", category: "Kids", payee: "Book Nook", note: "Reading books for Sofia", amount: 78.50 },
    { id: "t17", date: "2026-11-15", category: "Utilities", payee: "FastNet Internet", note: "Home internet", amount: 79.00 },
    { id: "t18", date: "2026-11-16", category: "Groceries", payee: "GreenMart", note: "Weekly shop — Thanksgiving prep", amount: 143.60 },
    { id: "t19", date: "2026-11-17", category: "Dining out", payee: "Noodle House", note: "Takeout on a busy Tuesday", amount: 24.75 },
    { id: "t20", date: "2026-11-18", category: "Utilities", payee: "City Water Works", note: "Water bill", amount: 58.40 },
    { id: "t21", date: "2026-11-18", category: "Clothing", payee: "Outfitters", note: "Winter jacket — Sofia", amount: 89.99 },
    { id: "t22", date: "2026-11-19", category: "Kids", payee: "Stride Shoes", note: "School shoes — Leo", amount: 64.99 },
    { id: "t23", date: "2026-11-20", category: "Transport", payee: "SafeDrive Insurance", note: "Car insurance — November", amount: 120.00 },
    { id: "t24", date: "2026-11-21", category: "Groceries", payee: "GreenMart", note: "Weekly shop", amount: 67.30 },
    { id: "t25", date: "2026-11-22", category: "Entertainment", payee: "Riverside Theatre", note: "Concert tickets — Maya & Daniel", amount: 85.00 },
    { id: "t26", date: "2026-11-23", category: "Dining out", payee: "Taco Barn", note: "Dinner after Leo's game", amount: 45.90 },
    { id: "t27", date: "2026-11-24", category: "Transport", payee: "Sunoco on 5th", note: "Fuel — Maya's car", amount: 48.00 },
    { id: "t28", date: "2026-11-25", category: "Health", payee: "BrightSmile Dental", note: "Sofia's check-up", amount: 120.00 },
    { id: "t29", date: "2026-11-26", category: "Groceries", payee: "GreenMart", note: "Weekly shop — holiday weekend", amount: 112.45 },
    { id: "t30", date: "2026-11-26", category: "Misc", payee: "Paper & Pine", note: "Gift wrap and cards", amount: 35.00 },
    { id: "t31", date: "2026-11-27", category: "Household", payee: "HomeBase", note: "Light bulbs and batteries", amount: 28.75 },
  ],

  bills: [
    { id: "b01", name: "Rent — Maple Court Apartments", amount: 1850, due: "2026-11-01", paid: true },
    { id: "b02", name: "Electricity — City Power & Light", amount: 142.80, due: "2026-11-12", paid: true },
    { id: "b03", name: "Internet — FastNet", amount: 79.00, due: "2026-11-15", paid: true },
    { id: "b04", name: "Water — City Water Works", amount: 58.40, due: "2026-11-18", paid: true },
    { id: "b05", name: "Car insurance — SafeDrive", amount: 120.00, due: "2026-11-20", paid: true },
    { id: "b06", name: "Phone plan — MobilePlus", amount: 95.00, due: "2026-11-25", paid: true },
    { id: "b07", name: "Streaming — StreamFlix", amount: 15.99, due: "2026-11-28", paid: true },
    { id: "b08", name: "Gym — Riverside Fitness", amount: 45.00, due: "2026-11-30", paid: false },
    { id: "b09", name: "Credit card — Harbor Bank", amount: 312.40, due: "2026-12-03", paid: false },
    { id: "b10", name: "Home insurance — SafeDrive", amount: 86.00, due: "2026-12-10", paid: false },
  ],

  goals: [
    { id: "g01", name: "Emergency fund", target: 6000, saved: 4350, note: "Three months of essentials, for peace of mind." },
    { id: "g02", name: "Family holiday — the coast", target: 2400, saved: 980, note: "A week by the sea next summer, train tickets included." },
    { id: "g03", name: "New fridge", target: 900, saved: 620, note: "The old one hums louder every winter." },
    { id: "g04", name: "College fund — Sofia & Leo", target: 10000, saved: 2150, note: "A little every month, starting early." },
  ],

  // Past months, for the Reports trend. November is computed live from transactions.
  pastMonths: [
    { month: "Jun 2026", income: 7400, spent: 4120 },
    { month: "Jul 2026", income: 7400, spent: 3980 },
    { month: "Aug 2026", income: 7550, spent: 4310 },
    { month: "Sep 2026", income: 7400, spent: 3890 },
    { month: "Oct 2026", income: 7400, spent: 4215 },
  ],
};
