export function yerelTarih(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');

  return `${y}-${m}-${d}`;
}

export function sureFormatla(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);

  return [h, m, s]
    .map(n => String(n).padStart(2, '0'))
    .join(':');
}

export function sayiFormatla(number) {
  return Number(number).toLocaleString('tr-TR');
}

// Adım sayısından yaklaşık mesafe
export function adimMesafesi(steps) {
  return steps * 0.70 / 1000;
}

// Ortalama hız: kilometre / saat
export function hizHesapla(km, seconds) {
  if (seconds <= 0) return 0;

  return km / (seconds / 3600);
}

// Eğitim amaçlı kalori hesabı (kilo girilmişse MET tabanlı, yoksa varsayılan katsayı)
export function kaloriHesapla(type, seconds, weightKg = null) {
  if (weightKg && Number(weightKg) > 0) {
    const met = {
      'Yürüyüş': 3.5,
      'Koşu': 8.0,
      'Bisiklet': 6.0,
    };
    const hours = seconds / 3600;
    return Math.round((met[type] || 3.5) * Number(weightKg) * hours);
  }

  const katsayilar = {
    'Yürüyüş': 4,
    'Koşu': 9,
    'Bisiklet': 6,
  };

  return Math.round(
    seconds / 60 * (katsayilar[type] || 4)
  );
}

// Vücut Kitle İndeksi (VKİ / BMI) hesabı ve sınıfı
export function vkiHesapla(weightKg, heightCm) {
  const w = Number(weightKg);
  const h = Number(heightCm) / 100;
  if (!w || !h || w <= 0 || h <= 0) return null;

  const bmi = w / (h * h);
  let category = 'Normal';
  if (bmi < 18.5) category = 'Zayıf';
  else if (bmi < 25) category = 'Normal';
  else if (bmi < 30) category = 'Fazla Kilolu';
  else category = 'Obez';

  return {
    value: Number(bmi.toFixed(1)),
    category,
  };
}

// Haversine: iki koordinat arasındaki mesafe (metre)
export function haversine(a, b) {
  const R = 6371000;

  const rad = degree => degree * Math.PI / 180;

  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);

  const lat1 = rad(a.latitude);
  const lat2 = rad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) *
    Math.cos(lat2) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(
    Math.sqrt(Math.min(1, Math.max(0, h)))
  );
}

export function toplamHesapla(activities) {
  return activities.reduce(
    (total, item) => ({
      steps: total.steps + (item.steps || 0),
      duration: total.duration + (item.duration || 0),
      distance: total.distance + (item.distance || 0),
      calories: total.calories + (item.calories || 0),
    }),
    {
      steps: 0,
      duration: 0,
      distance: 0,
      calories: 0,
    }
  );
}
