import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { splitTransfers, TransferRow, useTransfers, type Transfer } from '@/entities/transfer';
import { today as todayOf } from '@/shared/dates';
import { ErrorState, Loading, Skeleton, StateMessage, Text } from '@/shared/ui';

const RECENT = 3;

/** The nearest scheduled transfer and the latest executed ones. */
export function HomeTransfers() {
  const { t } = useTranslation('home');
  const { data, isError, refetch } = useTransfers();
  const today = todayOf();

  if (!data) {
    return isError ? <ErrorState onRetry={() => void refetch()} /> : <LoadingTransfers />;
  }

  const { scheduled, executed } = splitTransfers(data, today);
  const next = scheduled[0];
  const recent = executed.slice(0, RECENT);

  return (
    <>
      {next ? (
        <View className="gap-2">
          <Text variant="sectionTitle" accessibilityRole="header" className="mx-1">
            {t('scheduled.title')}
          </Text>
          <View className="bg-surface px-4 ios:rounded-[14px] android:rounded-2xl">
            <TransferRow transfer={next} today={today} onPress={open} />
          </View>
        </View>
      ) : null}

      <View className="ios:gap-1">
        <View className="flex-row items-center justify-between gap-3 ios:px-1 android:pl-1">
          <Text variant="sectionTitle" accessibilityRole="header" className="shrink">
            {t('recent.title')}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.navigate('/movements')}
            className="justify-center ios:min-h-11 android:min-h-12 android:px-3 active:opacity-60"
          >
            <Text variant="row" color="accent" className="android:font-medium">
              {t('recent.all')}
            </Text>
          </Pressable>
        </View>
        {recent.length === 0 ? (
          <StateMessage icon="list" title={t('recent.empty')} />
        ) : (
          <View className="ios:rounded-[14px] ios:bg-surface ios:px-4 android:px-1">
            {recent.map((transfer, index) => (
              <TransferRow
                key={transfer.id}
                transfer={transfer}
                today={today}
                onPress={open}
                separator={index < recent.length - 1}
              />
            ))}
          </View>
        )}
      </View>
    </>
  );
}

function LoadingTransfers() {
  return (
    <Loading className="gap-3">
      <Skeleton className="h-6 w-35" />
      <Skeleton className="h-18 w-full rounded-[14px]" />
      <Skeleton className="mt-3 h-6 w-50" />
      <Skeleton className="h-48 w-full rounded-[14px]" />
    </Loading>
  );
}

function open(transfer: Transfer) {
  router.navigate(`/transfer/${transfer.id}`);
}
