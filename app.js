function calcMortgage(loanWan, annualRatePct, years = 30, graceYears = 0) {
  const principal = Math.max(0, Number(loanWan) || 0) * 10000;
  const r = Math.max(0.0001, (Number(annualRatePct) || 2.2) / 100 / 12);
  const totalMonths = Math.max(12, (Number(years) || 30) * 12);
  const gMonths = Math.min(totalMonths - 12, Math.max(0, (Number(graceYears) || 0) * 12));

  const graceMonthly = gMonths > 0 ? Math.round(principal * r) : 0;
  const repayMonths = totalMonths - gMonths;
  const factor = Math.pow(1 + r, repayMonths);
  const repayMonthly = Math.round((principal * r * factor) / (factor - 1));
  const totalPaid = graceMonthly * gMonths + repayMonthly * repayMonths;
  const totalInterest = Math.max(0, totalPaid - principal);
  return { graceMonthly, repayMonthly, totalInterest };
}
if (typeof document !== "undefined") {
  const ids = ["loanWan", "ratePct", "yearsInput", "graceYears"];
  const baseUrl = "https://jimmycmhsieh0801-cloud.github.io/tw-mortgage-calc/";
  const params = new URLSearchParams(window.location.search);
  ids.forEach(id => {
    const val = params.get(id);
    const el = document.getElementById(id);
    if (val !== null && el) el.value = val;
  });
  function buildShareUrl() {
    const q = new URLSearchParams();
    ids.forEach(id => q.set(id, document.getElementById(id).value));
    return `${baseUrl}?${q.toString()}`;
  }
  function render() {
    const [lw, rp, y, g] = ids.map(id => document.getElementById(id).value);
    const res = calcMortgage(lw, rp, y, g);
    document.getElementById("gracePayEl").textContent = res.graceMonthly > 0 ? `NT$ ${res.graceMonthly.toLocaleString()}` : "無寬限期";
    document.getElementById("afterPayEl").textContent = `NT$ ${res.repayMonthly.toLocaleString()}`;
    document.getElementById("totalIntEl").textContent = `約 ${(res.totalInterest / 10000).toFixed(1)} 萬元`;
    try {
      const q = new URLSearchParams();
      ids.forEach(id => q.set(id, document.getElementById(id).value));
      window.history.replaceState(null, "", `?${q.toString()}`);
    } catch (_) {}
  }
  ids.forEach(id => document.getElementById(id).addEventListener("input", render));
  const copyBtn = document.getElementById("copyResultBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const [lw, rp, y, g] = ids.map(id => document.getElementById(id).value);
      const res = calcMortgage(lw, rp, y, g);
      const graceLine = res.graceMonthly > 0 ? `寬限期 ${g} 年每月繳息：NT$${res.graceMonthly.toLocaleString()}｜` : "無寬限期｜";
      const summary = `【2026 台灣房貸月付金試算】\n貸款 ${lw} 萬元｜利率 ${rp}%｜${y} 年期\n${graceLine}本息攤還月付：NT$${res.repayMonthly.toLocaleString()}\n預估總利息：約 ${(res.totalInterest / 10000).toFixed(1)} 萬元\n👉 開啟同參數試算結果：${buildShareUrl()}`;
      const done = () => {
        copyBtn.textContent = "✓ 已複製試算摘要與專屬連結！";
        setTimeout(() => { copyBtn.textContent = "📋 一鍵複製試算結果與專屬連結（貼到 Line 群 / Threads 討論）"; }, 2200);
        if (typeof gtag === "function") gtag("event", "share_result_copy", { tool: "tw-mortgage-calc" });
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(done).catch(() => {});
      }
    });
  }
  render();
}
if (typeof module !== "undefined" && module.exports) module.exports = { calcMortgage };