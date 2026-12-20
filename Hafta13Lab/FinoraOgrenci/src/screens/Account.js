import React from "react";
import { Alert } from "react-native";
import { unlock } from "../device";
import { api, sync } from "../cloud";
import { read } from "../repo";
import Store from "@react-native-async-storage/async-storage";
import Ad from "../Ad";
export default function Account({
  dataSet,
  setData,
  dark,
  setDark,
  setLocked,
  email,
  setEmail,
  pw,
  setPassword,
  nick,
  setNick,
  profileKey,
  text,
  btn,
  field,
  line,
  auth,
  db,
  user,
  owner,
}) {
  return (
    <>
      {field("Cihazdaki profil adı", nick, setNick)}
      {btn("Adı kaydet", () => Store.setItem(profileKey, nick))}
      {btn("Temayı değiştir", async () => {
        await Store.setItem("dark", dark ? "0" : "1");
        setDark(!dark);
      })}
      {btn("Ekranı kilitle", async () => {
        await unlock();
        setLocked(true);
      })}
      {!api ? (
        text("Yerel mod. Bulut için .env ayarlarını tamamlayın.")
      ) : user ? (
        <>
          {text(user.email)}
          {btn(
            "Şimdi eşitle",
            async () => {
              const message = await sync(db, owner, dataSet);
              setData(await read(db));
              Alert.alert(message);
            },
            true,
          )}
          {btn("Çıkış", async () => {
            const { error } = await api.auth.signOut({ scope: "local" });
            if (error) throw error;
          })}
        </>
      ) : (
        <>
          {text(
            "Misafir verileri hesaba aktarılmaz. Yeni cihazda önce eşitleyin.",
          )}
          {field("E-posta", email, setEmail)}
          {field("Parola", pw, setPassword, "password")}
          {line([
            btn("Kayıt ol", () => auth(true)),
            btn("Giriş yap", () => auth(false), true),
          ])}
        </>
      )}
      <Ad />
    </>
  );
}
