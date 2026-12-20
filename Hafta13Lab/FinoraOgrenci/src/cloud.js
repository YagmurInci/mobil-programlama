import "react-native-url-polyfill/auto";
import { createClient, processLock } from "@supabase/supabase-js";
import * as Secure from "expo-secure-store";
import NetInfo from "@react-native-community/netinfo";
import { save } from "./repo";
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;
const storage = {
  getItem: (k) => Secure.getItemAsync(k),
  setItem: (k, v) => Secure.setItemAsync(k, v),
  removeItem: (k) => Secure.deleteItemAsync(k),
};
export const api =
  url && key
    ? createClient(url, key, {
        auth: {
          storage,
          lock: processLock,
          detectSessionInUrl: false,
          persistSession: true,
          autoRefreshToken: true,
        },
      })
    : null;
export async function sync(db, owner, d) {
  if (!api || owner === "guest") throw Error("Önce oturum açın.");
  if (!(await NetInfo.fetch()).isConnected)
    throw Error("Çevrimdışı. Kayıtlar cihazda duruyor.");
  const table = () => api.from("finora_books");
  const { data: remote, error } = await table()
    .select("rev,body")
    .eq("owner", owner)
    .maybeSingle();
  if (error) throw error;
  if (!d.dirty) {
    if (remote && remote.rev > d.rev) {
      await save(db, remote.body, remote.rev, 0);
      return "Buluttan alındı.";
    }
    return "Yeni değişiklik yok.";
  }
  if ((remote?.rev ?? 0) !== d.rev)
    throw Error(
      "Sürüm çakışması. İki kopya da korundu. CSV alın ve farklılıkları inceleyin.",
    );
  const { v, wallets, rows, plans } = d;
  const next = { rev: d.rev + 1, body: { v, wallets, rows, plans } };
  const q = remote
    ? table().update(next).eq("owner", owner).eq("rev", d.rev)
    : table().insert({ ...next, owner });
  const result = await q.select("rev").single();
  if (result.error) throw result.error;
  await db.runAsync("UPDATE state SET rev=?,dirty=0", result.data.rev);
  return "Buluta yazıldı.";
}
