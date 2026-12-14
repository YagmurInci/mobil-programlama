import { Platform } from 'react-native';
import { Tabs, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import { Yukleniyor } from '../../components/UI';
import { COLORS, FONTS } from '../../constants/theme';

const icons = {
  dashboard: 'home-outline',
  aktivite: 'walk-outline',
  gecmis: 'time-outline',
  rozetler: 'trophy-outline',
  profil: 'person-outline',
};

export default function MainLayout() {
  const { user, loading, registering } = useAuth();

  if (loading || registering) {
    return <Yukleniyor />;
  }

  if (!user) {
    return <Redirect href="/giris" />;
  }

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.white,
        headerTitleStyle: {
          fontFamily: FONTS.title,
          fontSize: 28,
        },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          // Web'de Andika yazı tipi etiketlerin altını kestiği için
          // alt menü biraz yükseltilir.
          ...(Platform.OS === 'web' && {
            height: 60,
            paddingBottom: 6,
          }),
        },
        tabBarActiveTintColor: COLORS.secondary,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: {
          fontFamily: FONTS.regular,
          fontSize: 10,
        },
        tabBarIcon: ({ color, size }) => (
          <Ionicons
            name={icons[route.name] || 'pulse-outline'}
            size={size}
            color={color}
          />
        ),
      })}
    >
      <Tabs.Screen
        name="dashboard"
        options={{ title: 'Ana Sayfa' }}
      />

      <Tabs.Screen
        name="aktivite"
        options={{ title: 'Aktivite' }}
      />

      <Tabs.Screen
        name="gecmis"
        options={{ title: 'Geçmiş' }}
      />

      <Tabs.Screen
        name="rozetler"
        options={{ title: 'Rozetler' }}
      />

      <Tabs.Screen
        name="profil"
        options={{ title: 'Profil' }}
      />

      <Tabs.Screen
        name="sensorler"
        options={{
          title: 'Sensörler',
          // Sekme düğmesi gizlenir ama ekran açılabilir kalır.
          // (SDK 58'de href: null ekranı tamamen kapatıp ana
          // sekmeye yönlendiriyor.)
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />

      <Tabs.Screen
        name="istatistik"
        options={{
          title: 'İstatistikler',
          // Sekme düğmesi gizlenir ama ekran açılabilir kalır.
          // (SDK 58'de href: null ekranı tamamen kapatıp ana
          // sekmeye yönlendiriyor.)
          tabBarButton: () => null,
          tabBarItemStyle: { display: 'none' },
        }}
      />
    </Tabs>
  );
}
