import React from "react";
import { View, Text } from "react-native";
import { tl } from "../model";
export default function Overview({
  dataSet,
  setPage,
  month,
  fg,
  card,
  muted,
  text,
  btn,
  bar,
  income,
  expense,
  by,
  limit,
  monthBox,
}) {
  return (
    <>
      <View
        style={{
          backgroundColor: "#10543B",
          padding: 21,
          borderRadius: 24,
          overflow: "hidden",
          gap: 8,
        }}
      >
        <View
          style={{
            position: "absolute",
            width: 215,
            height: 215,
            borderWidth: 32,
            borderRadius: 110,
            borderColor: "#196A4A",
            right: -92,
            top: -92,
          }}
        />
        <Text
          style={{
            color: "#C4F4D5",
            fontWeight: "700",
            letterSpacing: 1.4,
            fontSize: 12,
          }}
        >
          TÜM CÜZDANLAR
        </Text>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontSize: 35, color: "white", fontWeight: "800" }}
        >
          {tl(dataSet.balances.reduce((sum, w) => sum + w.total, 0))}
        </Text>
        <View
          style={{ borderTopWidth: 1, borderColor: "#529774", paddingTop: 12 }}
        >
          <Text style={{ color: "#D2F9DB" }}>
            {month} · Ayın farkı {tl(income - expense)}
          </Text>
        </View>
      </View>
      {monthBox}
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[
          ["Gelir", income],
          ["Gider", expense],
        ].map(([label, value]) => (
          <View
            key={label}
            style={{
              backgroundColor: card,
              borderRadius: 18,
              padding: 14,
              flex: 1,
            }}
          >
            <Text style={{ color: muted, fontWeight: "600" }}>
              {label === "Gelir" ? "↗  " : "↘  "}
              {label}
            </Text>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              style={{
                color: fg,
                fontSize: 19,
                fontWeight: "700",
                marginTop: 7,
              }}
            >
              {tl(value)}
            </Text>
          </View>
        ))}
      </View>
      {btn("+  İşlem ekle", () => setPage("İşlem"), true)}
      <View
        style={{ backgroundColor: card, padding: 17, borderRadius: 20, gap: 8 }}
      >
        {limit && bar("Bütçe " + tl(limit.amount), expense, limit.amount)}
        {text("Harcama dağılımı", 20)}
        {Object.entries(by)
          .sort((a, b) => b[1] - a[1])
          .map(([k, v]) => bar(k, v, expense))}
        {!expense &&
          text(
            "Henüz gider yok. İlk harcamanı eklediğinde dağılımı burada göreceksin.",
          )}
      </View>
    </>
  );
}
