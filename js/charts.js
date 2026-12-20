(function (global) {
  "use strict";
  let wealthChart, allocationChart, balanceChart;
  const palette = ["#16734a", "#3b82a0", "#8c72b5", "#d79a45", "#6a9b75", "#b86e79", "#9aa69e", "#d0b77a"];
  const compact = n => new Intl.NumberFormat("en-IN", { notation: "compact", maximumFractionDigits: 1 }).format(n);

  function destroy(chart) { if (chart) chart.destroy(); }
  function baseOptions() {
    return {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => " " + ctx.dataset.label + ": " + formatINR(ctx.raw) } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: "#87948b", font: { size: 10 } }, border: { display: false } },
        y: { grid: { color: "#edf1ee" }, ticks: { color: "#87948b", font: { size: 10 }, callback: compact }, border: { display: false } }
      }
    };
  }
  function formatINR(n) { return "₹" + Math.round(n || 0).toLocaleString("en-IN"); }

  function renderCharts(result) {
    if (!global.Chart) return;
    const rows = result.rows;
    const labels = rows.map(r => "Year " + r.year);
    destroy(wealthChart); destroy(allocationChart); destroy(balanceChart);

    const lineCtx = document.getElementById("wealthChart");
    wealthChart = new Chart(lineCtx, {
      type: "line",
      data: { labels, datasets: [
        { label: "Net worth", data: rows.map(r => r.netWorth), borderColor: "#16734a", backgroundColor: "rgba(22,115,74,.10)", fill: true, tension: .35, pointRadius: 2, borderWidth: 2.5 },
        { label: "Assets", data: rows.map(r => r.assets), borderColor: "#77a98a", borderDash: [5,4], tension: .3, pointRadius: 0, borderWidth: 1.5 }
      ]},
      options: { ...baseOptions(), plugins: { legend: { display: true, position: "bottom", labels: { boxWidth: 8, usePointStyle: true, color: "#66746b", font: { size: 10 } } }, tooltip: baseOptions().plugins.tooltip } }
    });

    const last = result.last;
    const allocation = [
      ["Mutual funds", last.sip], ["Stocks", last.stocks], ["PPF", last.ppf],
      ["NPS", last.nps], ["EPF", last.epf], ["Cash", last.cash],
      ["Property", last.property], ["Other assets", last.other]
    ].filter(x => x[1] > 0);
    allocationChart = new Chart(document.getElementById("allocationChart"), {
      type: "doughnut",
      data: { labels: allocation.map(x => x[0]), datasets: [{ data: allocation.map(x => x[1]), backgroundColor: palette, borderWidth: 2, borderColor: "#fff" }] },
      options: { responsive: true, maintainAspectRatio: false, cutout: "68%", plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => " " + ctx.label + ": " + formatINR(ctx.raw) } } } }
    });
    document.getElementById("allocationLegend").innerHTML = allocation.map((x,i) =>
      `<div class="legend-item"><span class="legend-dot" style="background:${palette[i]}"></span>${x[0]}<b>${compact(x[1])}</b></div>`
    ).join("") || "<small>No assets entered.</small>";

    balanceChart = new Chart(document.getElementById("balanceChart"), {
      type: "bar",
      data: { labels, datasets: [
        { label: "Assets", data: rows.map(r => r.assets), backgroundColor: "#78ad8b", borderRadius: 4 },
        { label: "Liabilities", data: rows.map(r => r.debt), backgroundColor: "#d99a76", borderRadius: 4 }
      ]},
      options: { ...baseOptions(), plugins: { legend: { display: true, position: "bottom", labels: { boxWidth: 8, usePointStyle: true, color: "#66746b", font: { size: 10 } } }, tooltip: baseOptions().plugins.tooltip } }
    });
  }

  global.WealthCharts = { renderCharts };
})(window);
