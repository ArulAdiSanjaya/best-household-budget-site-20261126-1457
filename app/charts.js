// Small SVG charts, drawn by hand — no library. A donut for spending by
// category and grouped bars for the six-month income-vs-spending trend.

/** Donut of category spending. `rows` are {name, spent, color}; the centre reads the total. */
export function donutChart(rows, total) {
  const shown = rows.filter((r) => r.spent > 0);
  const size = 190;
  const radius = 78;
  const cx = size / 2;
  const cy = size / 2;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const slices = shown.map((row) => {
    const frac = row.spent / total;
    const dash = frac * circumference;
    const gap = circumference - dash;
    const piece =
      `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="${row.color}" ` +
      `stroke-width="30" stroke-dasharray="${dash.toFixed(2)} ${gap.toFixed(2)}" ` +
      `stroke-dashoffset="${(-offset).toFixed(2)}" />`;
    offset += dash;
    return piece;
  }).join("\n      ");
  return (
    `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" ` +
    `aria-label="Donut chart of November spending by category">\n      ${slices}\n` +
    `      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="15" fill="#5c6b62">Spent in Nov</text>\n` +
    `      <text x="${cx}" y="${cy + 20}" text-anchor="middle" font-size="21" font-weight="700" fill="#22302a">` +
    `$${Math.round(total).toLocaleString("en-US")}</text>\n    </svg>`
  );
}

/** Grouped bars: income (green) beside spending (terracotta) for each month. */
export function trendChart(months) {
  const width = 640;
  const height = 260;
  const padLeft = 58;
  const padBottom = 30;
  const padTop = 14;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spent))) * 1.08;
  const plotW = width - padLeft - 16;
  const plotH = height - padTop - padBottom;
  const slot = plotW / months.length;
  const barW = Math.min(26, slot / 3.4);
  const y = (v) => padTop + plotH - (v / max) * plotH;

  const grid = [0.25, 0.5, 0.75, 1].map((f) => {
    const value = Math.round(max * f);
    return (
      `<line x1="${padLeft}" y1="${y(value)}" x2="${width - 16}" y2="${y(value)}" stroke="#e4dccb" />` +
      `<text x="${padLeft - 8}" y="${y(value) + 4}" text-anchor="end" font-size="11" fill="#5c6b62">` +
      `$${(value / 1000).toFixed(1)}k</text>`
    );
  }).join("\n      ");

  const bars = months.map((m, i) => {
    const x0 = padLeft + i * slot + (slot - barW * 2 - 6) / 2;
    return (
      `<rect x="${x0.toFixed(1)}" y="${y(m.income).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(m.income)).toFixed(1)}" rx="3" fill="#1e5c40">` +
      `<title>${m.month} income $${m.income.toLocaleString("en-US")}</title></rect>\n` +
      `      <rect x="${(x0 + barW + 6).toFixed(1)}" y="${y(m.spent).toFixed(1)}" width="${barW}" height="${(padTop + plotH - y(m.spent)).toFixed(1)}" rx="3" fill="#c65d3b">` +
      `<title>${m.month} spending $${m.spent.toLocaleString("en-US")}</title></rect>\n` +
      `      <text x="${(padLeft + i * slot + slot / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="12" fill="#22302a">${m.month}</text>`
    );
  }).join("\n      ");

  return (
    `<svg width="100%" viewBox="0 0 ${width} ${height}" role="img" ` +
    `aria-label="Bar chart of income and spending, June to November 2026">\n      ${grid}\n      ${bars}\n    </svg>` +
    `<p class="hint"><span class="swatch" style="background:#1e5c40"></span> Income &nbsp; ` +
    `<span class="swatch" style="background:#c65d3b"></span> Spending</p>`
  );
}
