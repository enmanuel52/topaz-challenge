import { router } from 'expo-router';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { AccessibilityInfo, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTransfers } from '@/features/movements';
import { formatCpf, maskCpf } from '@/shared/cpf';
import { formatDate } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { formatMoney } from '@/shared/money';
import { Button, DetailList, Icon, PopIn, Text } from '@/shared/ui';

import type { SentTransfer } from '../model/transferForm';

export function TransferSuccess({ transfer }: { transfer: SentTransfer }) {
  const { t } = useTranslation('transfers');
  const language = useLanguage();
  const insets = useSafeAreaInsets();
  const { data } = useTransfers();
  const { amount, document, date, isScheduled } = transfer;

  // The answer has no name. The list, read again, has it.
  const payee = data?.find((item) => item.payee.document === document)?.payee.name;
  const title = t(isScheduled ? 'success.scheduled' : 'success.done');

  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(title);
  }, [title]);

  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerStyle={{
        flexGrow: 1,
        paddingTop: insets.top + 40,
        paddingBottom: insets.bottom + 16,
      }}
      contentContainerClassName="items-center px-5"
    >
      <PopIn>
        <View className="size-[88px] items-center justify-center rounded-full bg-soft">
          <Icon name="check" color="accent" size={44} />
        </View>
      </PopIn>
      <Text variant="title" accessibilityRole="header" className="mt-6 text-center">
        {title}
      </Text>
      <Text variant="amount" tabular numberOfLines={1} adjustsFontSizeToFit className="mt-2.5">
        {formatMoney(amount, language)}
      </Text>
      <Text color="secondary" className="mt-1 text-center">
        {t('success.to', { name: payee ?? maskCpf(document) })}
      </Text>
      <View className="mt-8 w-full">
        <DetailList
          rows={[
            { label: t('document'), value: formatCpf(document) },
            { label: t('success.debitDate'), value: formatDate(date, language) },
            {
              label: t('success.status'),
              value: t(isScheduled ? 'success.statusScheduled' : 'success.statusDone'),
              badge: isScheduled ? 'scheduled' : 'done',
            },
          ]}
        />
      </View>
      <View className="mt-auto w-full gap-2.5 pt-8">
        <Button label={t('success.home')} onPress={() => router.dismissTo('/')} />
        <Button
          variant="secondary"
          label={t('seeMovements')}
          onPress={() => router.dismissTo('/movements')}
        />
      </View>
    </ScrollView>
  );
}
