import { daylight, night } from "./src/theme";
import Overview from "./src/screens/Overview";
import Wallets from "./src/screens/Wallets";
import Entry from "./src/screens/Entry";
import History from "./src/screens/History";
import Plans from "./src/screens/Plans";
import Account from "./src/screens/Account";
import React, { useEffect, useState } from "react";
import {
  Text,
  View,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  AppState,
  StatusBar,
  Image,
} from "react-native";
import { SQLiteProvider, useSQLiteContext } from "expo-sqlite";
import { randomUUID } from "expo-crypto";
import Store from "@react-native-async-storage/async-storage";
import schema from "./src/schema";
import { api } from "./src/cloud";
import { read, save } from "./src/repo";
import { cents, day, tl, report } from "./src/model";
import { unlock } from "./src/device";

export default function App() {
  const [user, setUser] = useState(undefined);
  useEffect(() => {
    if (!api) {
      setUser(null);
      return;
    }
    const { data } = api.auth.onAuthStateChange((_, s) =>
      setUser(s?.user ?? null),
    );
    const sub = AppState.addEventListener("change", (s) =>
      s === "active" ? api.auth.startAutoRefresh() : api.auth.stopAutoRefresh(),
    );
    api.auth.startAutoRefresh();
    return () => {
      data.subscription.unsubscribe();
      sub.remove();
      api.auth.stopAutoRefresh();
    };
  }, []);
  if (user === undefined)
    return <Text style={{ margin: 60 }}>Finora açılıyor…</Text>;
  const owner = user?.id ?? "guest";
  return (
    <SQLiteProvider
      key={owner}
      databaseName={"finora-" + owner + ".db"}
      onInit={(db) => db.execAsync(schema)}
    >
      <Book owner={owner} user={user} />
    </SQLiteProvider>
  );
}

const types = { in: "Gelir", out: "Gider", move: "Transfer" };
const planTypes = { limit: "Aylık bütçe", goal: "Hedef", bill: "Abonelik" };
const pages = ["Özet", "İşlem", "Geçmiş", "Cüzdan", "Plan", "Hesap"];
function Book({ owner, user }) {
  const db = useSQLiteContext();
  const [dataSet, setData] = useState(null),
    [page, setPage] = useState("Özet"),
    [busy, setBusy] = useState(false);
  const [dark, setDark] = useState(false),
    [locked, setLocked] = useState(false),
    [intro, setIntro] = useState(false);
  const [form, setForm] = useState({
    kind: "out",
    wallet: "cash",
    dest: "",
    category: "Yemek",
    date: day(),
    amount: "",
    note: "",
  });
  const [month, setMonth] = useState(day().slice(0, 7)),
    [filter, setFilter] = useState("Tümü");
  const [name, setWalletName] = useState(""),
    [plan, setPlan] = useState({
      kind: "limit",
      name: "",
      amount: "",
      date: day(),
      saved: "",
    });
  const [email, setEmail] = useState(""),
    [pw, setPassword] = useState("");
  const [nick, setNick] = useState("");
  const profileKey = "profile-" + owner;
  useEffect(() => {
    run(async () => {
      setDark((await Store.getItem("dark")) === "1");
      setIntro(!(await Store.getItem("intro")));
      setNick((await Store.getItem(profileKey)) || "");
      setData(await read(db));
    });
  }, []);
  async function run(job) {
    if (busy) return;
    setBusy(true);
    try {
      await job();
    } catch (e) {
      Alert.alert("Finora", e.message);
    } finally {
      setBusy(false);
    }
  }
  async function write(data) {
    await save(db, data);
    setData(await read(db));
  }
  const { fg, bg, card, accent, stroke, muted, track } = dark
    ? night
    : daylight;
  const text = (s, size = 16) => (
    <Text
      style={{
        color: fg,
        fontSize: size,
        fontWeight: size > 17 ? "700" : "400",
        marginVertical: 5,
      }}
    >
      {s}
    </Text>
  );
  const btn = (s, fn, on = false) => (
    <Pressable
      key={s}
      accessibilityRole="button"
      disabled={busy}
      style={{
        paddingHorizontal: 13,
        minHeight: 46,
        justifyContent: "center",
        alignItems: "center",
        borderRadius: 14,
        backgroundColor: on ? accent : card,
        borderWidth: 1,
        borderColor: on ? accent : stroke,
      }}
      onPress={() => run(fn)}
    >
      <Text style={{ fontWeight: "600", color: on ? "white" : fg }}>{s}</Text>
    </Pressable>
  );
  const field = (label, value, fn, mode = "default") => (
    <View>
      {text(label, 14)}
      <TextInput
        accessibilityLabel={label}
        autoCapitalize="none"
        secureTextEntry={mode === "password"}
        keyboardType={mode === "money" ? "decimal-pad" : "default"}
        value={value}
        onChangeText={fn}
        style={{
          padding: 12,
          color: fg,
          fontSize: 16,
          borderWidth: 1,
          borderColor: stroke,
          backgroundColor: card,
          borderRadius: 12,
        }}
      />
    </View>
  );
  const line = (items) => (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 7 }}>
      {items}
    </View>
  );
  const pick = (opts, val, set) =>
    line(Object.entries(opts).map(([k, s]) => btn(s, () => set(k), k === val)));
  const list = (a) => Object.fromEntries(a.map((x) => [x, x]));
  const bar = (label, val, max) => (
    <View key={label}>
      {text(label + "  ·  " + tl(val))}
      <View style={{ height: 10, borderRadius: 6, backgroundColor: track }}>
        <View
          style={{
            height: 10,
            borderRadius: 6,
            backgroundColor: val > max ? "#CA3655" : dark ? "#80EDAC" : accent,
            width: Math.min(100, (100 * val) / Math.max(1, max)) + "%",
          }}
        />
      </View>
    </View>
  );
  const shell = (children) => (
    <ScrollView
      key={page + String(locked) + String(intro)}
      keyboardShouldPersistTaps="handled"
      style={{ backgroundColor: bg }}
      contentContainerStyle={{
        padding: 20,
        paddingTop: (StatusBar.currentHeight || 28) + 16,
        paddingBottom: 90,
        gap: 12,
      }}
    >
      <StatusBar barStyle={dark ? "light-content" : "dark-content"} />
      {children}
    </ScrollView>
  );
  if (!dataSet) return shell(text("Veriler açılıyor…"));
  if (locked)
    return shell(
      btn(
        "Kilidi aç",
        async () => {
          await unlock();
          setLocked(false);
        },
        true,
      ),
    );
  if (intro)
    return shell(
      <>
        <Image
          source={require("./assets/icon.png")}
          style={{ width: 88, height: 88, borderRadius: 24, marginTop: 44 }}
        />
        {text("Finora", 34)}
        {text("Bugün ne kadar harcadın?", 23)}
        {text(
          "İlk gelirini ekle, harcamalarını takip et. Misafir olarak girdiğin kayıtlar bu cihazda kalır. Eşitlemek için önce Hesap bölümünden giriş yap.",
        )}
        {btn(
          "Başla",
          async () => {
            await Store.setItem("intro", "1");
            setIntro(false);
          },
          true,
        )}
      </>,
    );
  const options = Object.fromEntries(
    dataSet.wallets.map((w) => [w.id, w.name]),
  );
  const { income, expense, by } = report(dataSet.rows, month);
  const limit = dataSet.plans.find(
    (p) => p.kind === "limit" && p.date.startsWith(month),
  );
  function changeMonth(offset) {
    const [y, m] = month.split("-").map(Number);
    const date = new Date(y, m - 1 + offset, 1);
    setMonth(
      String(date.getFullYear()) +
        "-" +
        String(date.getMonth() + 1).padStart(2, "0"),
    );
  }
  const monthBox = (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      {btn("‹ Önceki", () => changeMonth(-1))}
      {text(month, 18)}
      {btn("Sonraki ›", () => changeMonth(1))}
    </View>
  );
  async function record() {
    const row = {
      ...form,
      id: form.id || randomUUID(),
      amount: cents(form.amount),
      dest: form.kind === "move" ? form.dest : null,
    };
    const rows = [row, ...dataSet.rows.filter((r) => r.id !== row.id)];
    const m = row.date.slice(0, 7),
      cap = dataSet.plans.find(
        (p) => p.kind === "limit" && p.date.startsWith(m),
      );
    await write({ ...dataSet, rows });
    if (cap && report(rows, m).expense > cap.amount)
      Alert.alert("Bütçe aşıldı", m);
    setForm({ ...form, id: null, amount: "", note: "" });
    setMonth(m);
    setFilter("Tümü");
    setPage("Geçmiş");
  }
  async function auth(signup) {
    const info = { email: email.trim(), password: pw };
    const res = signup
      ? await api.auth.signUp(info)
      : await api.auth.signInWithPassword(info);
    if (res.error) throw res.error;
    setPassword("");
    if (!res.data.session)
      Alert.alert("E-postanızı doğrulayın ve giriş yapın.");
  }
  return shell(
    <>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Image
          source={require("./assets/icon.png")}
          style={{ width: 48, height: 48, borderRadius: 15 }}
        />
        <View style={{ flex: 1 }}>
          <Text style={{ color: fg, fontSize: 26, fontWeight: "800" }}>
            Finora
          </Text>
          <Text numberOfLines={1} style={{ color: muted, fontSize: 13 }}>
            {nick || user?.email || "Misafir"} ·{" "}
            {owner === "guest"
              ? "Bu cihazda"
              : dataSet.dirty
                ? "Eşitleme bekliyor"
                : "Sürüm " + dataSet.rev}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 6 }}>
        {pages.map((label) => (
          <Pressable
            key={label}
            accessibilityRole="tab"
            accessibilityState={{ selected: page === label }}
            disabled={busy}
            onPress={() => setPage(label)}
            style={{
              flexBasis: "31%",
              flexGrow: 1,
              backgroundColor: page === label ? accent : card,
              paddingVertical: 13,
              borderRadius: 14,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                fontWeight: "700",
                color: page === label ? "white" : fg,
              }}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </View>
      {page === "Özet" && (
        <Overview
          dataSet={dataSet}
          setPage={setPage}
          month={month}
          fg={fg}
          card={card}
          muted={muted}
          text={text}
          btn={btn}
          bar={bar}
          income={income}
          expense={expense}
          by={by}
          limit={limit}
          monthBox={monthBox}
        />
      )}
      {page === "Cüzdan" && (
        <Wallets
          dataSet={dataSet}
          name={name}
          setWalletName={setWalletName}
          write={write}
          card={card}
          text={text}
          btn={btn}
          field={field}
        />
      )}
      {page === "İşlem" && (
        <Entry
          form={form}
          setForm={setForm}
          text={text}
          btn={btn}
          field={field}
          pick={pick}
          list={list}
          options={options}
          record={record}
          types={types}
        />
      )}
      {page === "Geçmiş" && (
        <History
          dataSet={dataSet}
          setPage={setPage}
          form={form}
          setForm={setForm}
          month={month}
          filter={filter}
          setFilter={setFilter}
          run={run}
          write={write}
          card={card}
          text={text}
          btn={btn}
          line={line}
          pick={pick}
          list={list}
          options={options}
          monthBox={monthBox}
          types={types}
        />
      )}
      {page === "Plan" && (
        <Plans
          dataSet={dataSet}
          plan={plan}
          setPlan={setPlan}
          write={write}
          card={card}
          text={text}
          btn={btn}
          field={field}
          line={line}
          pick={pick}
          bar={bar}
          planTypes={planTypes}
        />
      )}
      {page === "Hesap" && (
        <Account
          dataSet={dataSet}
          setData={setData}
          dark={dark}
          setDark={setDark}
          setLocked={setLocked}
          email={email}
          setEmail={setEmail}
          pw={pw}
          setPassword={setPassword}
          nick={nick}
          setNick={setNick}
          profileKey={profileKey}
          text={text}
          btn={btn}
          field={field}
          line={line}
          auth={auth}
          db={db}
          user={user}
          owner={owner}
        />
      )}
    </>,
  );
}
