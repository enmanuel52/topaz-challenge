import { useTranslation } from 'react-i18next';
import { View } from 'react-native';

import { formatDate, type IsoDate } from '@/shared/dates';
import { useLanguage } from '@/shared/i18n';
import { convert, formatMoney } from '@/shared/money';
import { usePreferences } from '@/shared/preferences';
import { Avatar, Icon, Text } from '@/shared/ui';

import { isScheduled, type Transfer } from '../model/transfer';

type TransferRowProps = { transfer: Transfer; today: IsoDate; separator?: boolean };

/** The amount is in the preferred currency. Read as one element by screen readers. */
export function TransferRow({ transfer, today, separator = false }: TransferRowProps) {
  const { t } = useTranslation(['movements', 'common']);
  const language = useLanguage();
  const currency = usePreferences((state) => state.currency);

  const scheduled = isScheduled(transfer, today);
  const date = transfer.date === today ? t('common:today') : formatDate(transfer.date, language);
  const detail = scheduled ? t('scheduledOn', { date }) : date;
  const amount = formatMoney(convert(transfer.amount, currency), language, {
    sign: scheduled ? 'auto' : 'negative',
  });

  return (
    <View
      accessible
      accessibilityLabel={`${transfer.payee.name}, ${detail}, ${amount}`}
      className="flex-row items-center ios:gap-3 android:gap-4"
    >
      {scheduled ? (
        <View className="size-[40px] items-center justify-center rounded-full bg-scheduled-soft">
          <Icon name="clock" color="scheduled" size={20} />
        </View>
      ) : (
        <Avatar name={transfer.payee.name} />
      )}
      <View
        className={`flex-1 flex-row items-center gap-3 border-line py-2 ios:min-h-[64px] android:min-h-[72px] ${separator ? 'ios:border-b' : ''}`}
      >
        <View className="flex-1 gap-0.5">
          <Text variant="row" className={scheduled ? 'ios:font-medium' : ''}>
            {transfer.payee.name}
          </Text>
          <Text variant="caption" color={scheduled ? 'scheduled' : 'secondary'}>
            {detail}
          </Text>
        </View>
        <Text
          variant="row"
          tabular
          className={scheduled ? 'ios:font-semibold android:font-medium' : 'ios:font-medium'}
        >
          {amount}
        </Text>
      </View>
    </View>
  );
}
