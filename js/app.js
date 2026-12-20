(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  const fmt = value => "₹" + Math.round(value || 0).toLocaleString("en-IN");
  const compact = value => {
    const n = Math.round(value || 0);
    if (Math.abs(n) >= 10000000) return "₹" + (n / 10000000).toFixed(2) + " Cr";
    if (Math.abs(n) >= 100000) return "₹" + (n / 100000).toFixed(2) + " L";
    return fmt(n);
  };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));

  function addLoan(data = {}) {
    const template = $("loanTemplate");
    const node = template.content.firstElementChild.cloneNode(true);
    node.querySelector(".loan-type").value = data.type || "Home loan";
    node.querySelector(".loan-balance").value = data.balance ?? 0;
    node.querySelector(".loan-rate").value = data.rate ?? 8.5;
    node.querySelector(".loan-emi").value = data.emi ?? 0;
    node.querySelector(".loan-tenure").value = data.tenure ?? 120;
    node.querySelector(".remove-loan").addEventListener("click", () => node.remove());
    $("loansList").appendChild(node);
  }

  function render(result, years, input) {
    const r = result.last;
    $("emptyState").hidden = true;
    $("resultsContent").hidden = false;
    $("projectionLabel").textContent = years + " YEAR OUTLOOK";
    $("netWorth").textContent = compact(r.netWorth);
    $("realNetWorth").textContent = "In today's money: " + compact(r.realNetWorth);
    $("totalAssets").textContent = compact(r.assets);
    $("totalDebt").textContent = compact(r.debt);
    $("investmentTotal").textContent = compact(r.investments);
    const homeLoanDebt = result.loans.filter(l => l.type.toLowerCase().includes("home")).reduce((s,l)=>s+l.balance,0);
    $("propertyEquity").textContent = compact(r.property - homeLoanDebt);
    const monthlyEmis = result.loans.reduce((sum, loan) => sum + loan.emi, 0);
    const monthlyCommitments = input.expenses + input.cashMonthly + input.sipMonthly +
      input.stockMonthly + input.npsMonthly + input.epfMonthly + input.ppfAnnual / 12 + monthlyEmis;
    const monthlySurplus = input.salary - monthlyCommitments;
    $("monthlySurplus").textContent = (monthlySurplus < 0 ? "−" : "") + compact(Math.abs(monthlySurplus));
    $("monthlySurplus").style.color = monthlySurplus < 0 ? "#b24b45" : "#16734a";
    $("cashFlowNote").textContent = monthlySurplus < 0 ? "Your listed monthly commitments exceed salary" : "Unallocated after listed commitments";
    $("netWorthChange").textContent = "After " + years + " years";
    $("projectionRows").innerHTML = result.rows.map(row => `
      <tr><td>Year ${row.year}</td><td>${compact(row.investments)}</td><td>${compact(row.cash)}</td>
      <td>${compact(row.property)}</td><td>${compact(row.debt)}</td><td>${compact(row.netWorth)}</td><td>${compact(row.realNetWorth)}</td></tr>
    `).join("");
    window.WealthCharts.renderCharts(result);
    window.lastProjection = result;
  }

  $("addLoanBtn").addEventListener("click", () => addLoan());
  const ppfAnnualInput = $("ppfAnnual");
  ppfAnnualInput.addEventListener("input", () => {
    ppfAnnualInput.setCustomValidity(
      Number(ppfAnnualInput.value) > 150000
        ? "PPF annual contribution cannot exceed ₹1,50,000."
        : ""
    );
  });

  $("financeForm").addEventListener("submit", event => {
    event.preventDefault();
    ppfAnnualInput.setCustomValidity(
      Number(ppfAnnualInput.value) > 150000
        ? "PPF annual contribution cannot exceed ₹1,50,000."
        : ""
    );
    if (!ppfAnnualInput.reportValidity()) return;
    const input = window.WealthCalculations.readInputs();
    const result = window.WealthCalculations.simulate(input);
    render(result, input.years, input);
    if (result.loans.some(l => l.emi > 0 && l.emi <= l.balance * l.annualRate / 1200)) {
      alert("At least one loan EMI does not cover the estimated monthly interest. Its balance may increase. Please review the EMI and interest rate.");
    }
    $("resultsPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("resetBtn").addEventListener("click", () => {
    if (!confirm("Reset all inputs to the example values?")) return;
    $("financeForm").reset();
    $("loansList").innerHTML = "";
    $("emptyState").hidden = false;
    $("resultsContent").hidden = true;
    window.lastProjection = null;
    addLoan();
  });

  $("downloadCsv").addEventListener("click", () => {
    const result = window.lastProjection;
    if (!result) return;
    const headers = ["Year","Mutual funds","Stocks","PPF","NPS","EPF","Cash","Property","Other assets","Total assets","Outstanding loans","Net worth","Net worth in today's money"];
    const rows = result.rows.map(r => [r.year,r.sip,r.stocks,r.ppf,r.nps,r.epf,r.cash,r.property,r.other,r.assets,r.debt,r.netWorth,r.realNetWorth]);
    const csv = [headers, ...rows].map((row, index) => row.map(v => {
      const value = index === 0 ? String(v) : String(Math.round(Number(v) * 100) / 100);
      return `"${value.replace(/"/g,'""')}"`;
    }).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "wealthtrack-india-projection.csv"; a.click();
    URL.revokeObjectURL(url);
  });

  addLoan({ type: "Home loan", balance: 0, rate: 8.5, emi: 0, tenure: 120 });
})();