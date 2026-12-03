import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { today as todayOf } from '@/shared/dates';
import { Chip, ErrorState, SearchField, Skeleton, StateMessage, Text } from '@/shared/ui';

import { useFilteredTransfers } from '../hooks/useFilteredTransfers';
import { useFilterStore } from '../model/filterStore';
import { TransferList } from './TransferList';

export function MovementsScreen() {
  const { t } = useTranslation('movements');
  const insets = useSafeAreaInsets();
  const { query, transfers, isFiltered } = useFilteredTransfers();
  const { data, isError, refetch } = query;
  const search = useFilterStore((state) => state.search);
  const setSearch = useFilterStore((state) => state.setSearch);
  const reset = useFilterStore((state) => state.reset);

  function empty() {
    if (data && isFiltered) {
      return (
        <StateMessage
          icon="search"
          title={t('noResults.title')}
          message={t('noResults.message')}
          action={{ label: t('noResults.action'), onPress: reset }}
        />
      );
    }
    if (data) return <StateMessage icon="list" title={t('empty')} />;
    return isError ? <ErrorState onRetry={() => void refetch()} /> : <Loading />;
  }

  return (
    // iOS insets the list itself, so that it scrolls under its translucent bars.
    <View className="flex-1 bg-bg" style={{ paddingTop: Platform.OS === 'ios' ? 0 : insets.top }}>
      <TransferList
        transfers={transfers}
        today={todayOf()}
        onRefresh={refetch}
        empty={empty()}
        header={
          <View className="gap-3">
            <View className="justify-center ios:px-1 android:min-h-[64px]">
              <Text
                variant={Platform.OS === 'ios' ? 'largeTitle' : 'title'}
                accessibilityRole="header"
              >
                {t('title')}
              </Text>
            </View>
            <SearchField label={t('search')} value={search} onChange={setSearch} />
            <View className="flex-row">
              <Chip
                icon="filter"
                label={t('filters.title')}
                onPress={() => router.navigate('/filters')}
              />
            </View>
          </View>
        }
      />
    </View>
  );
}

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
