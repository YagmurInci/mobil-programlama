const test = require("node:test"),
  assert = require("node:assert/strict");
const { DatabaseSync } = require("node:sqlite");
const { cents, report, dateOK } = require("./src/model");
const { save, read } = require("./src/repo");
const sql = require("./src/schema");
function memory() {
  const conn = new DatabaseSync(":memory:");
  conn.exec(sql);
  const db = {
    getAllAsync: (s) => conn.prepare(s).all(),
    getFirstAsync: (s) => conn.prepare(s).get(),
    runAsync: (s, ...p) => conn.prepare(s).run(...p),
    execAsync: (s) => conn.exec(s),
    async withExclusiveTransactionAsync(fn) {
      conn.exec("BEGIN");
      try {
        await fn(db);
        conn.exec("COMMIT");
      } catch (e) {
        conn.exec("ROLLBACK");
        throw e;
      }
    },
  };
  return db;
}
const row = {
  id: "a",
  wallet: "cash",
  dest: null,
  kind: "in",
  amount: 300000,
  category: "Burs",
  date: "2026-12-01",
  note: "Deneme",
};
const cost = { ...row, id: "b", amount: 12550, kind: "out", category: "Yemek" };
const move = {
  ...row,
  id: "c",
  kind: "move",
  amount: 50000,
  dest: "bank",
  category: "Diğer",
};
test("Kuruş dönüşümü", () => {
  assert.equal(cents("125,50"), 12550);
  assert.equal(cents("0.1"), 10);
});
test("Geçersiz tutar", () => {
  for (const s of ["0", "-1", "", "1.234", "2e3"])
    assert.throws(() => cents(s));
});
test("Artık yıl", () => {
  assert.ok(dateOK("2024-02-29"));
  assert.ok(!dateOK("2026-02-29"));
});
test("Transfer ve başka ay rapora girmez", () =>
  assert.deepEqual(
    report([row, cost, move, { ...cost, date: "2026-11-30" }], "2026-12"),
    { income: 300000, expense: 12550, by: { Yemek: 12550 } },
  ));
test("Şema iki kez kurulabilir", async () => {
  const db = memory();
  db.execAsync(sql);
  assert.equal((await read(db)).wallets.length, 1);
});
test("Transfer toplamı korur", async () => {
  const db = memory(),
    d = await read(db);
  d.wallets.push({ id: "bank", name: "Banka" });
  d.rows = [row, cost, move];
  await save(db, d);
  const result = await read(db);
  assert.equal(result.balances.find((w) => w.id === "cash").total, 237450);
  assert.equal(
    result.balances.reduce((s, w) => s + w.total, 0),
    287450,
  );
  assert.equal(result.dirty, 1);
});
test("Yinelenen kayıt geri alınır", async () => {
  const db = memory(),
    d = await read(db);
  await save(db, { ...d, rows: [cost] });
  await assert.rejects(save(db, { ...d, rows: [row, row] }));
  assert.equal((await read(db)).rows[0].id, "b");
});
test("Aynı cüzdana transfer engellenir", async () => {
  const db = memory();
  await assert.rejects(
    save(db, { ...(await read(db)), rows: [{ ...move, dest: "cash" }] }),
  );
});
test("Temiz kopya ve sürüm", async () => {
  const db = memory();
  await save(db, await read(db), 3, 0);
  const d = await read(db);
  assert.equal(d.rev, 3);
  assert.equal(d.dirty, 0);
});
