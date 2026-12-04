import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';

import { formatCpf } from '@/shared/cpf';
import { formatLongDate, today as todayOf } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { formatMoney } from '@/shared/money';
import {
  Avatar,
  Badge,
  Button,
  DetailList,
  ErrorState,
  Loading,
  Skeleton,
  StateMessage,
  Text,
} from '@/shared/ui';

import { useTransfers } from '../api/useTransfers';
import { isScheduled, type Transfer } from '../model/transfer';

/** The API has no endpoint for one transfer: it comes from the list. */
export function TransferDetailScreen() {
  const { t } = useTranslation('movements');
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isError, refetch } = useTransfers();
  const transfer = data?.find((item) => String(item.id) === id);

  function content() {
    if (transfer) return <TransferDetail transfer={transfer} />;
    if (data) return <StateMessage icon="search" title={t('detail.missing')} />;
    if (isError) return <ErrorState onRetry={() => void refetch()} />;
    return (
      <Loading>
        <Skeleton className="h-[320px] w-full rounded-[14px]" />
      </Loading>
    );
  }

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerClassName="px-4 pb-8 pt-4"
    >
      {content()}
    </ScrollView>
  );
}

/** The amount is shown as it was sent, not in the preferred currency. */
function TransferDetail({ transfer }: { transfer: Transfer }) {
  const { t } = useTranslation(['movements', 'common']);
  const language = useLanguage();
  const scheduled = isScheduled(transfer, todayOf());
  const { amount, payee } = transfer;

  const rows = [
    { label: t('detail.document'), value: formatCpf(payee.document) },
    { label: t('detail.date'), value: formatLongDate(transfer.date, language) },
    {
      label: t('detail.currency'),
      value: `${t(`common:currency.${amount.currency}`)} (${amount.currency})`,
    },
  ];

  return (
    <View className="gap-8">
      <View className="items-center gap-2">
        <Avatar name={payee.name} size={72} tone={scheduled ? 'scheduled' : 'neutral'} />
        <Text variant="title" accessibilityRole="header" className="mt-2 text-center">
          {payee.name}
        </Text>
        <Text variant="amount" tabular numberOfLines={1} adjustsFontSizeToFit>
          {formatMoney(amount, language, { sign: scheduled ? 'auto' : 'negative' })}
        </Text>
        <Badge
          label={t(scheduled ? 'detail.scheduled' : 'detail.executed')}
          tone={scheduled ? 'scheduled' : 'done'}
        />
      </View>

      <DetailList rows={rows} />

      <Button
        variant="secondary"
        icon="transfer"
        label={t('detail.again')}
        onPress={() => router.navigate({ pathname: '/transfer', params: { from: transfer.id } })}
      />
    </View>
  );
}
