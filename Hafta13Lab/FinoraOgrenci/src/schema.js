module.exports = `
PRAGMA foreign_keys=ON;
PRAGMA journal_mode=WAL;
CREATE TABLE IF NOT EXISTS wallets(
 id TEXT PRIMARY KEY NOT NULL, name TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS entries(
 id TEXT PRIMARY KEY NOT NULL,
 wallet TEXT NOT NULL REFERENCES wallets(id),
 dest TEXT REFERENCES wallets(id),
 kind TEXT NOT NULL CHECK(kind IN ('in','out','move')),
 category TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount>0),
 date TEXT NOT NULL, note TEXT NOT NULL,
 CHECK((kind='move' AND dest IS NOT NULL AND dest<>wallet)
 OR (kind<>'move' AND dest IS NULL)));
CREATE TABLE IF NOT EXISTS plans(
 id TEXT PRIMARY KEY NOT NULL, kind TEXT NOT NULL,
 name TEXT NOT NULL, amount INTEGER NOT NULL CHECK(amount>0),
 saved INTEGER NOT NULL CHECK(saved BETWEEN 0 AND amount), date TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS state(
 id INTEGER PRIMARY KEY CHECK(id=1), rev INTEGER NOT NULL, dirty INTEGER NOT NULL);
INSERT OR IGNORE INTO state VALUES(1,0,0);
INSERT OR IGNORE INTO wallets VALUES ('cash','Nakit');
CREATE VIEW IF NOT EXISTS balances AS
 SELECT w.id,w.name,COALESCE(SUM(CASE
 WHEN e.dest=w.id OR e.kind='in' THEN e.amount ELSE -e.amount END),0) AS total
 FROM wallets w LEFT JOIN entries e ON w.id=e.wallet OR w.id=e.dest GROUP BY w.id,w.name;
PRAGMA user_version=1;`;
