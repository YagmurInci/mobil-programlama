import React from "react";
import { groups } from "../model";
export default function Entry({
  form,
  setForm,
  text,
  btn,
  field,
  pick,
  list,
  options,
  record,
  types,
}) {
  return (
    <>
      {text(form.id ? "İşlemi düzenle" : "Yeni işlem", 22)}
      {pick(types, form.kind, (kind) => setForm({ ...form, kind }))}
      {text("Kaynak cüzdan")}
      {pick(options, form.wallet, (wallet) => setForm({ ...form, wallet }))}
      {form.kind === "move" ? (
        <>
          {text("Hedef cüzdan")}
          {pick(
            Object.fromEntries(
              Object.entries(options).map(([id, label]) => [id, "→ " + label]),
            ),
            form.dest,
            (dest) => setForm({ ...form, dest }),
          )}
        </>
      ) : (
        pick(list(groups), form.category, (category) =>
          setForm({ ...form, category }),
        )
      )}
      {field(
        "Tutar (TL)",
        form.amount,
        (amount) => setForm({ ...form, amount }),
        "money",
      )}
      {field("Tarih (ör. 2026-12-03)", form.date, (date) =>
        setForm({ ...form, date }),
      )}
      {field("Açıklama", form.note, (note) => setForm({ ...form, note }))}
      {btn("Kaydet", record, true)}
      {form.id &&
        btn("Düzenlemeyi bırak", () =>
          setForm({ ...form, id: null, amount: "", note: "" }),
        )}
    </>
  );
}
