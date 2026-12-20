import React from "react";
import { View, Alert } from "react-native";
import { cents, tl } from "../model";
import { randomUUID } from "expo-crypto";
import { remind } from "../device";
export default function Plans({
  dataSet,
  plan,
  setPlan,
  write,
  card,
  text,
  btn,
  field,
  line,
  pick,
  bar,
  planTypes,
}) {
  return (
    <>
      {pick(planTypes, plan.kind, (kind) => setPlan({ ...plan, kind }))}
      {field("Plan adı", plan.name, (name) => setPlan({ ...plan, name }))}
      {field(
        "Tutar (TL)",
        plan.amount,
        (amount) => setPlan({ ...plan, amount }),
        "money",
      )}
      {field("Tarih (ör. 2026-12-03)", plan.date, (date) =>
        setPlan({ ...plan, date }),
      )}
      {plan.kind === "goal" &&
        field(
          "Biriken TL (boş ise sıfır)",
          plan.saved,
          (saved) => setPlan({ ...plan, saved }),
          "money",
        )}
      {btn(
        "Planı kaydet",
        async () => {
          const p = {
            ...plan,
            id: plan.id || randomUUID(),
            amount: cents(plan.amount),
            saved: plan.kind === "goal" && plan.saved ? cents(plan.saved) : 0,
          };
          const plans = dataSet.plans.filter((x) => x.id !== p.id);
          if (
            p.kind === "limit" &&
            plans.some(
              (x) =>
                x.kind === "limit" && x.date.slice(0, 7) === p.date.slice(0, 7),
            )
          )
            throw Error("Bu ayın bütçesini düzenleyin.");
          await write({ ...dataSet, plans: [p, ...plans] });
          setPlan({ ...plan, id: null, name: "", amount: "", saved: "" });
        },
        true,
      )}
      {dataSet.plans.map((p) => (
        <View
          key={p.id}
          style={{
            gap: 8,
            backgroundColor: card,
            padding: 16,
            borderRadius: 18,
          }}
        >
          {text(planTypes[p.kind] + " · " + p.name + " · " + tl(p.amount), 19)}
          {text(p.date)}
          {p.kind === "goal" && bar("Biriken", p.saved, p.amount)}
          {p.kind === "bill" &&
            btn("09.00 için hatırlat", async () => {
              await remind(p);
              Alert.alert("Hatırlatma kuruldu.");
            })}
          {line([
            btn("Planı düzenle", () =>
              setPlan({
                ...p,
                amount: String(p.amount / 100),
                saved: p.saved ? String(p.saved / 100) : "",
              }),
            ),
            btn("Planı kaldır", async () => {
              await write({
                ...dataSet,
                plans: dataSet.plans.filter((x) => x.id !== p.id),
              });
              setPlan({
                ...plan,
                id: null,
                name: "",
                amount: "",
                saved: "",
              });
            }),
          ])}
        </View>
      ))}
    </>
  );
}
