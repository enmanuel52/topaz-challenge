import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Platform, View } from 'react-native';

import { useBalance } from '@/features/balance';
import { useTransfers } from '@/features/movements';
import { cpfDigits, formatCpf } from '@/shared/cpf';
import { formatLongDate, today as todayOf } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { convert, CURRENCIES, formatMoney } from '@/shared/money';
import {
  Button,
  DateField,
  FormMessage,
  Group,
  SegmentedControl,
  Text,
  TextField,
} from '@/shared/ui';

import type { useTransferForm } from '../hooks/useTransferForm';
import { recentPayees } from '../model/recentPayees';
import { firstScheduledDate, lastScheduledDate } from '../model/transferForm';
import { AmountInput } from './AmountInput';
import { RecentPayees } from './RecentPayees';

type SectionProps = { form: ReturnType<typeof useTransferForm> };

export function TransferFormView({ form }: SectionProps) {
  const { t } = useTranslation('transfers');
  const { failure, isSubmitting, submit, values } = form;

  return (
    <View className="flex-1 gap-6">
      <AmountSection form={form} />
      <RecipientSection form={form} />
      <WhenSection form={form} />
      <View className="mt-auto gap-2 pt-2">
        <FormMessage message={failure ? t(`errors.${failure}`) : undefined} />
        {failure === 'uncertain' ? (
          <Button
            variant="plain"
            label={t('seeMovements')}
            onPress={() => router.dismissTo('/movements')}
          />
        ) : null}
        <Button
          label={t(values.when === 'now' ? 'submitNow' : 'submitLater')}
          onPress={submit}
          loading={isSubmitting}
        />
      </View>
    </View>
  );
}

function AmountSection({ form: { values, change, errorOf, isSubmitting } }: SectionProps) {
  const { t } = useTranslation('transfers');
  const language = useLanguage();
  const { data: balance } = useBalance();
  const error = errorOf('cents');

  return (
    <View className="gap-5">
      <SegmentedControl
        label={t('currency')}
        options={CURRENCIES.map((value) => ({ value, label: value }))}
        value={values.currency}
        onChange={(currency) => change('currency', currency)}
      />
      <AmountInput
        currency={values.currency}
        cents={values.cents}
        onChange={(cents) => change('cents', cents)}
        hint={
          balance &&
          t('available', { amount: formatMoney(convert(balance, values.currency), language) })
        }
        error={error && t(`errors.${error}`)}
        editable={!isSubmitting}
      />
    </View>
  );
}

function RecipientSection({ form: { values, change, errorOf, isSubmitting } }: SectionProps) {
  const { t } = useTranslation('transfers');
  const { data } = useTransfers();
  const error = errorOf('document');

  return (
    <View className="android:gap-3">
      <Group title={Platform.OS === 'ios' ? t('recipient') : undefined}>
        <TextField
          label={t(Platform.OS === 'ios' ? 'document' : 'documentLong')}
          value={formatCpf(values.document)}
          onChangeText={(text) => change('document', cpfDigits(text))}
          placeholder="000.000.000-00"
          keyboardType="number-pad"
          autoComplete="off"
          error={error && t(`errors.${error}`)}
          editable={!isSubmitting}
        />
      </Group>
      <RecentPayees
        payees={recentPayees(data ?? [], Platform.OS === 'ios' ? 4 : 3)}
        selected={values.document}
        onSelect={(document) => change('document', document)}
        disabled={isSubmitting}
      />
    </View>
  );
}

function WhenSection({ form: { values, change, errorOf } }: SectionProps) {
  const { t } = useTranslation('transfers');
  const language = useLanguage();
  const today = todayOf();
  const error = errorOf('date');
  const isLater = values.when === 'later';
  const hint = values.date
    ? t('debitOn', { date: formatLongDate(values.date, language) })
    : t('fromTomorrow');

  return (
    <View className="gap-1.5">
      <Group title={t(Platform.OS === 'ios' ? 'when' : 'whenLong')}>
        <View className="ios:py-3 ios:pr-4">
          <SegmentedControl
            label={t('whenLabel')}
            options={[
              { value: 'now', label: t('now') },
              { value: 'later', label: t('later') },
            ]}
            value={values.when}
            onChange={(when) => change('when', when)}
          />
        </View>
        {isLater ? (
          <View className="border-line ios:border-t">
            <DateField
              label={t(Platform.OS === 'ios' ? 'date' : 'dateLong')}
              value={values.date}
              placeholder={t('chooseDate')}
              min={firstScheduledDate(today)}
              max={lastScheduledDate(today)}
              onChange={(date) => change('date', date)}
            />
          </View>
        ) : null}
      </Group>
      {isLater && error ? <FormMessage message={t(`errors.${error}`)} /> : null}
      {isLater && !error ? (
        <Text variant="caption" color="secondary" className="px-4">
          {hint}
        </Text>
      ) : null}
    </View>
  );
}
