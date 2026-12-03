import { FlashList } from '@shopify/flash-list';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, RefreshControl, View } from 'react-native';

import { formatDate, formatDayMonth, type IsoDate } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { useColor } from '@/shared/theme';
import { Text } from '@/shared/ui';

import { toListItems } from '../model/listItems';
import type { Transfer } from '../model/transfer';
import { TransferRow } from './TransferRow';

type TransferListProps = {
  transfers: readonly Transfer[];
  today: IsoDate;
  header: React.ReactElement;
  empty: React.ReactElement;
  onRefresh: () => Promise<unknown>;
};

/** Transfers under a header for each day. On iOS each day is a card of its own. */
export function TransferList({ transfers, today, header, empty, onRefresh }: TransferListProps) {
  const accent = useColor('accent');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const items = useMemo(() => toListItems(transfers, today), [transfers, today]);
  const isIos = Platform.OS === 'ios';

  async function refresh() {
    setIsRefreshing(true);
    await onRefresh();
    setIsRefreshing(false);
  }

  return (
    <FlashList
      testID="movements"
      data={items}
      keyExtractor={(item) => item.key}
      getItemType={(item) => item.type}
      renderItem={({ item }) =>
        item.type === 'header' ? (
          <DayHeader date={item.date} scheduled={item.scheduled} today={today} />
        ) : (
          <View
            className={`ios:bg-surface ios:px-4 android:pl-0 android:pr-2 ${item.isFirst ? 'ios:rounded-t-[14px]' : ''} ${item.isLast ? 'ios:rounded-b-[14px]' : ''}`}
          >
            <TransferRow
              transfer={item.transfer}
              today={today}
              separator={!item.isLast}
              detail="document"
            />
          </View>
        )
      }
      ListHeaderComponent={header}
      ListEmptyComponent={empty}
      // Filtering changes what comes first: the list must not hold on to the old position.
      maintainVisibleContentPosition={{ disabled: true }}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={() => void refresh()}
          tintColor={accent}
        />
      }
      contentContainerStyle={{
        paddingTop: isIos ? 8 : 0,
        paddingHorizontal: 16,
        paddingBottom: 24,
      }}
    />
  );
}

type DayHeaderProps = { date: IsoDate; scheduled: boolean; today: IsoDate };

function DayHeader({ date, scheduled, today }: DayHeaderProps) {
  const { t } = useTranslation(['movements', 'common']);
  const language = useLanguage();
  const isThisYear = date.slice(0, 4) === today.slice(0, 4);

  function title() {
    if (date === today) return t('common:today');
    if (!scheduled) return formatDate(date, language);
    return t('scheduledDay', { date: (isThisYear ? formatDayMonth : formatDate)(date, language) });
  }

  return (
    <View className="ios:pb-1.5 ios:pl-4 ios:pt-[18px] android:min-h-[40px] android:justify-end android:pb-1.5">
      <Text
        variant="groupLabel"
        accessibilityRole="header"
        color={scheduled ? 'scheduled' : 'secondary'}
      >
        {title()}
      </Text>
    </View>
  );
}
