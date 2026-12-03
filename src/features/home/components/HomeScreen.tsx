import { router } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, RefreshControl } from 'react-native';

import { useSessionStore } from '@/features/auth';
import { BalanceCard, useBalance } from '@/features/balance';
import { useTransfers } from '@/features/movements';
import { useColor } from '@/shared/theme';
import { TabScreen } from '@/shared/ui';

import { CardActions } from './CardActions';
import { HomeHeader } from './HomeHeader';
import { HomeTransfers } from './HomeTransfers';
import { TransferFab } from './TransferFab';

const openTransfer = () => router.navigate('/transfer');

export function HomeScreen() {
  const { t } = useTranslation('home');
  const accent = useColor('accent');
  const user = useSessionStore((state) => state.user);
  const { isRefreshing, refresh } = useRefresh();
  const isIos = Platform.OS === 'ios';

  // Signing out empties the store a moment before this screen leaves.
  if (!user) return null;

  return (
    <TabScreen
      testID="home"
      contentClassName="ios:gap-[22px] ios:px-5 android:gap-5 android:px-4"
      refreshControl={
        <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={accent} />
      }
      floating={isIos ? undefined : <TransferFab label={t('transfer')} onPress={openTransfer} />}
    >
      <HomeHeader user={user} />
      <BalanceCard>{isIos ? <CardActions onTransfer={openTransfer} /> : null}</BalanceCard>
      <HomeTransfers />
    </TabScreen>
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
