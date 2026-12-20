import React from "react";
import { View, Alert } from "react-native";
import { tl, groups } from "../model";
import { share } from "../device";
export default function History({
  dataSet,
  setPage,
  form,
  setForm,
  month,
  filter,
  setFilter,
  run,
  write,
  card,
  text,
  btn,
  line,
  pick,
  list,
  options,
  monthBox,
  types,
}) {
  return (
    <>
      {monthBox}
      {pick(list(["Tümü", ...groups, "Transfer"]), filter, setFilter)}
      {dataSet.rows
        .filter(
          (r) =>
            r.date.startsWith(month) &&
            (filter === "Tümü" ||
              filter === (r.dest ? "Transfer" : r.category)),
        )
        .map((r) => (
          <View
            key={r.id}
            style={{
              backgroundColor: card,
              borderRadius: 16,
              padding: 14,
              gap: 7,
            }}
          >
            {text(types[r.kind] + "   " + tl(r.amount), 20)}
            {text(
              r.date +
                " · " +
                options[r.wallet] +
                (r.dest ? " → " + options[r.dest] : " · " + r.category) +
                " " +
                r.note,
            )}
            {line([
              btn("Düzenle", () => {
                setForm({ ...r, amount: String(r.amount / 100) });
                setPage("İşlem");
              }),
              btn("Sil", () =>
                Alert.alert("Kayıt silinsin mi?", r.note, [
                  { text: "Vazgeç" },
                  {
                    text: "Sil",
                    onPress: () =>
                      run(async () => {
                        await write({
                          ...dataSet,
                          rows: dataSet.rows.filter((x) => x.id !== r.id),
                        });
                        if (form.id === r.id)
                          setForm({
                            ...form,
                            id: null,
                            amount: "",
                            note: "",
                          });
                      }),
                  },
                ]),
              ),
            ])}
          </View>
        ))}
      {btn("Tüm işlemleri CSV olarak paylaş", () => share(dataSet))}
    </>
  );
}
