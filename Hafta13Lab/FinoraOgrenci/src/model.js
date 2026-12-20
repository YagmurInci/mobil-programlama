const groups = ["Maaş", "Burs", "Yemek", "Ulaşım", "Kira", "Eğitim", "Diğer"];
function cents(s) {
  s = s.trim();
  if (!/^\d{1,8}([.,]\d{1,2})?$/.test(s))
    throw Error("Örnek tutar 125,50. Binlik ayırıcı kullanmayın.");
  const [a, b = ""] = s.split(/[.,]/);
  const x = Number(a) * 100 + Number(b.padEnd(2, "0"));
  if (!x) throw Error("Tutar pozitif olmalı.");
  return x;
}
const tl = (x) =>
  (x / 100).toLocaleString("tr-TR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " ₺";
const day = () => {
  const d = new Date();
  return new Date(d.getTime() - 60000 * d.getTimezoneOffset())
    .toISOString()
    .slice(0, 10);
};
function dateOK(s) {
  return (
    /^\d{4}-\d\d-\d\d$/.test(s) &&
    Number.isFinite(Date.parse(s)) &&
    new Date(s).toISOString().slice(0, 10) === s
  );
}
function report(rows, month) {
  let income = 0,
    expense = 0,
    by = {};
  for (const r of rows) {
    if (!r.date.startsWith(month)) continue;
    if (r.kind === "in") income += r.amount;
    if (r.kind === "out") {
      expense += r.amount;
      by[r.category] = (by[r.category] || 0) + r.amount;
    }
  }
  return { income, expense, by };
}
function validate(d) {
  if (
    d?.v !== 1 ||
    !Array.isArray(d.wallets) ||
    !d.wallets.length ||
    !Array.isArray(d.rows) ||
    !Array.isArray(d.plans)
  )
    throw Error("Veri biçimi geçersiz.");
  const ids = new Set(d.wallets.map((w) => w.id));
  const valid = (x) => Number.isSafeInteger(x) && x > 0 && x < 1e10;
  for (const w of d.wallets)
    if (!w.name?.trim() || !w.id) throw Error("Cüzdan adı gerekli.");
  for (const r of d.rows) {
    if (
      !valid(r.amount) ||
      !ids.has(r.wallet) ||
      !dateOK(r.date) ||
      !groups.includes(r.category) ||
      !["in", "out", "move"].includes(r.kind)
    )
      throw Error("İşlem veya tarih geçersiz.");
    if (
      r.kind === "move"
        ? !ids.has(r.dest) || r.dest === r.wallet
        : r.dest !== null
    )
      throw Error("Farklı bir hedef cüzdan seçin.");
  }
  for (const p of d.plans)
    if (
      !["limit", "goal", "bill"].includes(p.kind) ||
      !valid(p.amount) ||
      !p.name?.trim() ||
      !dateOK(p.date) ||
      !Number.isSafeInteger(p.saved) ||
      p.saved < 0 ||
      p.saved > p.amount
    )
      throw Error("Plan bilgilerini kontrol edin.");
}
module.exports = { groups, cents, tl, day, dateOK, report, validate };
