const { validate } = require("./model");
async function read(db) {
  const wallets = await db.getAllAsync("SELECT * FROM wallets ORDER BY rowid");
  const rows = await db.getAllAsync(
    "SELECT * FROM entries ORDER BY date DESC,rowid DESC",
  );
  const plans = await db.getAllAsync("SELECT * FROM plans");
  const balances = await db.getAllAsync("SELECT * FROM balances");
  const { rev, dirty } = await db.getFirstAsync("SELECT * FROM state");
  return { v: 1, wallets, rows, plans, balances, rev, dirty };
}
// Küçük sınıf verisi için tek işlemde tutarlı bir kopya yaz.
async function save(db, d, rev = d.rev, dirty = 1) {
  validate(d);
  await db.withExclusiveTransactionAsync(async (t) => {
    await t.execAsync(
      "DELETE FROM entries; DELETE FROM wallets; DELETE FROM plans;",
    );
    for (const w of d.wallets)
      await t.runAsync("INSERT INTO wallets VALUES(?,?)", w.id, w.name);
    for (const r of [...d.rows].reverse())
      await t.runAsync(
        "INSERT INTO entries VALUES(?,?,?,?,?,?,?,?)",
        r.id,
        r.wallet,
        r.dest,
        r.kind,
        r.category,
        r.amount,
        r.date,
        r.note,
      );
    for (const p of d.plans)
      await t.runAsync(
        "INSERT INTO plans VALUES(?,?,?,?,?,?)",
        p.id,
        p.kind,
        p.name,
        p.amount,
        p.saved,
        p.date,
      );
    await t.runAsync("UPDATE state SET rev=?,dirty=?", rev, dirty);
  });
}
module.exports = { read, save };
