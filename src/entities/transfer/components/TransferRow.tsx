import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { maskCpf } from '@/shared/cpf';
import { formatDate, type IsoDate } from '@/shared/dates';
import { useLargeText } from '@/shared/hooks/useLargeText';
import { useLanguage } from '@/shared/i18n';
import { convert, formatMoney } from '@/shared/money';
import { usePreferences } from '@/shared/preferences';
import { Avatar, Icon, Text } from '@/shared/ui';

import { isScheduled, type Transfer } from '../model/transfer';

type TransferRowProps = {
  transfer: Transfer;
  today: IsoDate;
  /** What a tap does: the row does not know the routes. */
  onPress: (transfer: Transfer) => void;
  separator?: boolean;
  /** Under the name. The document suits a list that already shows the day. */
  detail?: 'date' | 'document';
};

/** A transfer in a list. The amount is in the preferred currency. Read as one element. */
export function TransferRow({
  transfer,
  today,
  onPress,
  separator = false,
  detail: detailType = 'date',
}: TransferRowProps) {
  const { t } = useTranslation(['movements', 'common']);
  const language = useLanguage();
  const currency = usePreferences((state) => state.currency);

  const isLarge = useLargeText();
  const scheduled = isScheduled(transfer, today);
  const date = transfer.date === today ? t('common:today') : formatDate(transfer.date, language);
  const isDated = detailType === 'date';
  const datedDetail = scheduled ? t('scheduledOn', { date }) : date;
  const detail = isDated
    ? datedDetail
    : t('document', { document: maskCpf(transfer.payee.document) });
  const amount = formatMoney(convert(transfer.amount, currency), language, {
    sign: scheduled ? 'auto' : 'negative',
  });

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${transfer.payee.name}, ${datedDetail}, ${amount}`}
      onPress={() => onPress(transfer)}
      className="flex-row items-center ios:gap-3 android:gap-4 active:opacity-60"
    >
      {scheduled && isDated ? (
        <View className="size-10 items-center justify-center rounded-full bg-scheduled-soft">
          <Icon name="clock" color="scheduled" size={20} />
        </View>
      ) : (
        <Avatar name={transfer.payee.name} tone={scheduled ? 'scheduled' : 'neutral'} />
      )}
      <View
        className={`flex-1 border-line ${isLarge ? 'gap-1' : 'flex-row items-center gap-3'} py-2 ios:min-h-16 android:min-h-18 ${separator ? 'ios:border-b' : ''}`}
      >
        <View className={isLarge ? 'gap-0.5' : 'flex-1 gap-0.5'}>
          <Text variant="row" className={scheduled ? 'ios:font-medium' : ''}>
            {transfer.payee.name}
          </Text>
          <Text variant="caption" color={scheduled && isDated ? 'scheduled' : 'secondary'} tabular>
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
    </Pressable>
  );
}
