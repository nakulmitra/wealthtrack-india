/* WealthTrack India calculation engine.
 * Monthly simulation; contributions are assumed at month-end.
 * Effective annual return is converted to an effective monthly rate.
 * This is a simplified projection model, not a statement of product rules.
 */
(function (global) {
  "use strict";

  const clampRate = (value) => Math.max(-0.999, Number(value || 0) / 100);
  const monthlyRate = (annualPercent) => Math.pow(1 + clampRate(annualPercent), 1 / 12) - 1;
  const money = (value) => Math.max(0, Number(value) || 0);

  function readInputs() {
    const get = (id) => Number(document.getElementById(id)?.value || 0);
    const loans = [...document.querySelectorAll(".loan-card")].map(card => ({
      type: card.querySelector(".loan-type").value,
      balance: money(card.querySelector(".loan-balance").value),
      annualRate: money(card.querySelector(".loan-rate").value),
      emi: money(card.querySelector(".loan-emi").value),
      tenure: Math.max(1, Math.floor(money(card.querySelector(".loan-tenure").value) || 1))
    }));
    return {
      salary: money(get("salary")), salaryGrowth: get("salaryGrowth"),
      expenses: money(get("expenses")), inflation: get("inflation"),
      cashMonthly: money(get("cashMonthly")), cashExisting: money(get("cashExisting")), cashRate: get("cashRate"),
      sipMonthly: money(get("sipMonthly")), sipRate: get("sipRate"), sipExisting: money(get("sipExisting")), sipStep: get("sipStep"),
      stockMonthly: money(get("stockMonthly")), stockRate: get("stockRate"), stockExisting: money(get("stockExisting")), stockStep: get("stockStep"),
      ppfAnnual: Math.min(150000, money(get("ppfAnnual"))), ppfRate: get("ppfRate"), ppfExisting: money(get("ppfExisting")),
      npsMonthly: money(get("npsMonthly")), npsRate: get("npsRate"), npsExisting: money(get("npsExisting")), npsStep: get("npsStep"),
      epfMonthly: money(get("epfMonthly")), epfRate: get("epfRate"), epfExisting: money(get("epfExisting")),
      propertyValue: money(get("propertyValue")), propertyRate: get("propertyRate"),
      otherAssets: money(get("otherAssets")), otherAssetsRate: get("otherAssetsRate"),
      years: Math.max(1, Math.min(30, Math.floor(get("years") || 10))), loans
    };
  }

  function grow(value, rate) { return value * (1 + rate); }

  function simulate(input) {
    const months = input.years * 12;
    let cash = input.cashExisting, sip = input.sipExisting, stocks = input.stockExisting;
    let ppf = input.ppfExisting, nps = input.npsExisting, epf = input.epfExisting;
    let property = input.propertyValue, other = input.otherAssets;
    const loans = input.loans.map(l => ({ ...l, balance: l.balance, paidMonths: 0 }));
    const rows = [];
    let totalContributed = 0;

    const rates = {
      cash: monthlyRate(input.cashRate), sip: monthlyRate(input.sipRate),
      stock: monthlyRate(input.stockRate), nps: monthlyRate(input.npsRate),
      epf: monthlyRate(input.epfRate)
    };

    for (let month = 1; month <= months; month++) {
      const yearIndex = Math.floor((month - 1) / 12);
      const salaryFactor = Math.pow(1 + clampRate(input.salaryGrowth), yearIndex);
      const expenseFactor = Math.pow(1 + clampRate(input.inflation), yearIndex);
      const stepSip = Math.pow(1 + clampRate(input.sipStep), yearIndex);
      const stepStock = Math.pow(1 + clampRate(input.stockStep), yearIndex);
      const stepNps = Math.pow(1 + clampRate(input.npsStep), yearIndex);

      // Grow existing balances monthly, then add month-end contributions.
      cash = grow(cash, rates.cash) + input.cashMonthly;
      sip = grow(sip, rates.sip) + input.sipMonthly * stepSip;
      stocks = grow(stocks, rates.stock) + input.stockMonthly * stepStock;
      nps = grow(nps, rates.nps) + input.npsMonthly * stepNps;
      epf = grow(epf, rates.epf) + input.epfMonthly;

      // Simplified PPF: annual contribution at the beginning of each financial-year
      // proxy (month 1, 13, 25...). Interest compounds monthly for projection purposes.
      ppf = grow(ppf, monthlyRate(input.ppfRate));
      if ((month - 1) % 12 === 0) ppf += input.ppfAnnual;

      property = grow(property, monthlyRate(input.propertyRate));
      other = grow(other, monthlyRate(input.otherAssetsRate));

      loans.forEach(loan => {
        if (loan.balance <= 0 || loan.paidMonths >= loan.tenure) return;
        const interest = loan.balance * (clampRate(loan.annualRate) / 12);
        const scheduledPayment = loan.emi > 0 ? loan.emi : 0;
        if (scheduledPayment <= interest && scheduledPayment > 0) {
          // Avoid silently increasing the principal when EMI cannot cover interest.
          loan.balance += interest - scheduledPayment;
        } else {
          const principal = Math.min(loan.balance, Math.max(0, scheduledPayment - interest));
          loan.balance = Math.max(0, loan.balance + interest - scheduledPayment);
          if (loan.balance < 0.01) loan.balance = 0;
        }
        loan.paidMonths++;
      });

      totalContributed += input.cashMonthly + input.sipMonthly * stepSip +
        input.stockMonthly * stepStock + input.npsMonthly * stepNps +
        input.epfMonthly + ((month - 1) % 12 === 0 ? input.ppfAnnual : 0);

      if (month % 12 === 0 || month === months) {
        const investments = sip + stocks + ppf + nps + epf;
        const debt = loans.reduce((sum, l) => sum + l.balance, 0);
        const assets = cash + investments + property + other;
        const netWorth = assets - debt;
        rows.push({
          year: Math.ceil(month / 12), cash, sip, stocks, ppf, nps, epf,
          investments, property, other, debt, assets, netWorth,
          realNetWorth: netWorth / Math.pow(1 + clampRate(input.inflation), month / 12)
        });
      }
    }

    const last = rows[rows.length - 1];
    return { rows, last, totalContributed, loans };
  }

  global.WealthCalculations = { readInputs, simulate, monthlyRate };
})(window);
