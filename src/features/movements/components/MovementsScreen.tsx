import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { today as todayOf } from '@/shared/dates';
import { ErrorState, Skeleton, StateMessage, Text } from '@/shared/ui';

import { useTransfers } from '../api/useTransfers';
import { TransferList } from './TransferList';

export function MovementsScreen() {
  const { t } = useTranslation('movements');
  const insets = useSafeAreaInsets();
  const { data, isError, refetch } = useTransfers();

  function empty() {
    if (data) return <StateMessage icon="list" title={t('empty')} />;
    return isError ? <ErrorState onRetry={() => void refetch()} /> : <Loading />;
  }

  return (
    // iOS insets the list itself, so that it scrolls under its translucent bars.
    <View className="flex-1 bg-bg" style={{ paddingTop: Platform.OS === 'ios' ? 0 : insets.top }}>
      <TransferList
        transfers={data ?? NONE}
        today={todayOf()}
        onRefresh={refetch}
        empty={empty()}
        header={
          <View className="justify-center ios:px-1 android:min-h-[64px]">
            <Text
              variant={Platform.OS === 'ios' ? 'largeTitle' : 'title'}
              accessibilityRole="header"
            >
              {t('title')}
            </Text>
          </View>
        }
      />
    </View>
  );
}

const NONE: never[] = [];

function Loading() {
  return (
    <View className="gap-3 pt-5">
      <Skeleton className="h-[16px] w-[120px]" />
      <Skeleton className="h-[64px] w-full rounded-[14px]" />
      <Skeleton className="mt-3 h-[16px] w-[90px]" />
      <Skeleton className="h-[192px] w-full rounded-[14px]" />
    </View>
  );
}
