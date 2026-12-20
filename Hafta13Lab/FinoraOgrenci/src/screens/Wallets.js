import React from "react";
import { View } from "react-native";
import { tl } from "../model";
import { randomUUID } from "expo-crypto";
export default function Wallets({
  dataSet,
  name,
  setWalletName,
  write,
  card,
  text,
  btn,
  field,
}) {
  return (
    <>
      {dataSet.balances.map((w) => (
        <View
          key={w.id}
          style={{ backgroundColor: card, padding: 18, borderRadius: 18 }}
        >
          {text(w.name + "    " + tl(w.total), 21)}
        </View>
      ))}
      {field("Yeni cüzdan", name, setWalletName)}
      {btn(
        "Cüzdan oluştur",
        async () => {
          if (dataSet.wallets.some((w) => w.name === name.trim()))
            throw Error("Bu cüzdan zaten var.");
          await write({
            ...dataSet,
            wallets: [
              ...dataSet.wallets,
              { id: randomUUID(), name: name.trim() },
            ],
          });
          setWalletName("");
        },
        true,
      )}
    </>
  );
}
