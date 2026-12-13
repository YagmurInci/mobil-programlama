import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

const CHANNEL = 'fittrack';

// Yerel (planlanmış) bildirimler tarayıcıda desteklenmez.
// Web sürümünde bildirim fonksiyonları sessizce false döner.
const WEB = Platform.OS === 'web';

if (!WEB) Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function bildirimIzniAl() {
  if (WEB) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(
      CHANNEL,
      {
        name: 'FitTrack Bildirimleri',
        importance: Notifications.AndroidImportance.HIGH,
      }
    );
  }

  let permission =
    await Notifications.getPermissionsAsync();

  if (!permission.granted) {
    permission =
      await Notifications.requestPermissionsAsync();
  }

  return permission.granted;
}

// Sadece belirli türde ve kullanıcıya ait planlanmış hatırlatmaları sil.
async function cancelByKind(uid, kind) {
  const scheduled =
    await Notifications.getAllScheduledNotificationsAsync();

  const matches = scheduled.filter(item =>
    item.content.data?.kind === kind &&
    item.content.data?.uid === uid
  );

  await Promise.all(
    matches.map(item =>
      Notifications.cancelScheduledNotificationAsync(
        item.identifier
      )
    )
  );
}

// Sadece bu uygulamanın planlanmış aktivite hatırlatmalarını sil.
export async function hatirlaticiIptal(uid) {
  if (WEB) return;
  await cancelByKind(uid, 'fittrack-reminder');
}

export async function suHatirlaticiIptal(uid) {
  if (WEB) return;
  await cancelByKind(uid, 'fittrack-water');
}

export async function suHatirlaticiAyarla(uid, intervalHours = 2) {
  if (WEB) return false;
  const granted = await bildirimIzniAl();

  if (!granted) return false;

  await suHatirlaticiIptal(uid);

  const seconds = Math.max(60, Math.round(Number(intervalHours || 2) * 3600));

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Su içme zamanı!',
      body: 'Günlük hidrasyon hedefin için bir bardak su içmeyi unutma.',
      data: {
        kind: 'fittrack-water',
        uid,
      },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      repeats: true,
      channelId: CHANNEL,
    },
  });

  return true;
}

export async function suTestBildirimi() {
  if (WEB) return false;
  const granted = await bildirimIzniAl();

  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Su içme zamanı!',
      body: 'Hidrasyon hatırlatıcısı başarıyla çalışıyor. Bir bardak su içebilirsin.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      repeats: false,
      channelId: CHANNEL,
    },
  });

  return true;
}

export async function hatirlaticiAyarla(uid, hour, minute) {
  if (WEB) return false;
  const granted = await bildirimIzniAl();

  if (!granted) return false;

  await hatirlaticiIptal(uid);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Hareket zamanı!',
      body: 'Bugünkü aktiviteni kaydetmeyi unutma.',
      data: {
        kind: 'fittrack-reminder',
        uid,
      },
    },

    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL,
    },
  });

  return true;
}

// Hedef ve rozet bildirimleri
export async function anlikBildirim(title, body) {
  if (WEB) return false;
  const permission =
    await Notifications.getPermissionsAsync();

  if (!permission.granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: Platform.OS === 'android'
      ? { channelId: CHANNEL }
      : null,
  });

  return true;
}

// Test amacıyla 5 saniye sonra bildirim
export async function testBildirimi() {
  if (WEB) return false;
  const granted = await bildirimIzniAl();

  if (!granted) return false;

  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'FitTrack',
      body: 'Bildirim sistemi başarıyla çalışıyor.',
    },
    trigger: {
      type:
        Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      repeats: false,
      channelId: CHANNEL,
    },
  });

  return true;
}
