import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useSessionStore } from '@/features/auth';
import { BalanceCard, useBalance } from '@/features/balance';
import { useTransfers } from '@/features/movements';
import { useColor } from '@/shared/theme';

import { CardActions } from './CardActions';
import { HomeHeader } from './HomeHeader';
import { HomeTransfers } from './HomeTransfers';
import { TransferFab } from './TransferFab';

const openTransfer = () => router.navigate('/transfer');

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const accent = useColor('accent');
  const user = useSessionStore((state) => state.user);
  const { isRefreshing, refresh } = useRefresh();
  const { t } = useTranslation('home');
  const isIos = Platform.OS === 'ios';

  // Signing out empties the store a moment before this screen leaves.
  if (!user) return null;

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: isIos ? 0 : insets.top }}>
      <ScrollView
        testID="home"
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={accent} />
        }
        contentContainerStyle={{
          paddingTop: isIos ? 8 : 0,
          // Room for the button that floats over the list on Android.
          paddingBottom: isIos ? 24 : 96,
        }}
        contentContainerClassName="ios:gap-[22px] ios:px-5 android:gap-5 android:px-4"
      >
        <HomeHeader user={user} />
        <BalanceCard>{isIos ? <CardActions onTransfer={openTransfer} /> : null}</BalanceCard>
        <HomeTransfers />
      </ScrollView>
      {isIos ? null : <TransferFab label={t('transfer')} onPress={openTransfer} />}
    </View>
  );
}

/** Only the gesture shows the indicator: refreshes in the background stay quiet. */
function useRefresh() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const balance = useBalance();
  const transfers = useTransfers();

  async function refresh() {
    setIsRefreshing(true);
    await Promise.all([balance.refetch(), transfers.refetch()]);
    setIsRefreshing(false);
  }

  return { isRefreshing, refresh: () => void refresh() };
}
