import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View } from 'react-native';

import { useLanguage } from '@/shared/i18n';
import { convert, formatMoney } from '@/shared/money';
import { usePreferences } from '@/shared/preferences';
import { IconButton, Loading, Skeleton, Text } from '@/shared/ui';

import { useBalance } from '../api/useBalance';

/** The account's balance in the preferred currency, with room for actions below it. */
export function BalanceCard({ children }: { children?: React.ReactNode }) {
  const { t } = useTranslation('balance');
  const currency = usePreferences((state) => state.currency);
  const isHidden = usePreferences((state) => state.isBalanceHidden);
  const toggleHidden = usePreferences((state) => state.toggleBalanceHidden);

  return (
    <View className="border border-hero-line bg-hero ios:gap-[18px] ios:rounded-[22px] ios:p-5 android:gap-2 android:rounded-[28px] android:px-6 android:pb-6 android:pt-[22px]">
      <View className="flex-row items-center justify-between">
        <Text variant="caption" color="heroSecondary">
          {t('title')}
        </Text>
        <IconButton
          icon={isHidden ? 'eyeOff' : 'eye'}
          color="heroTextSecondary"
          label={t(isHidden ? 'show' : 'hide')}
          onPress={toggleHidden}
          className="-my-3 -mr-3"
        />
      </View>
      <View className="gap-1.5">
        <Amount />
        <View className="flex-row items-center justify-between gap-3 android:pt-1.5">
          <Text
            variant="caption"
            color="heroSecondary"
            accessibilityLabel={t('accountLabel')}
            className="shrink"
          >
            {t('account')}
          </Text>
          {Platform.OS === 'android' ? (
            <View className="rounded-[8px] bg-[rgba(52,211,153,0.16)] px-2.5 py-1">
              <Text variant="fieldLabel" color="heroAccent" className="font-medium">
                {currency}
              </Text>
            </View>
          ) : null}
        </View>
      </View>
      {children}
    </View>
  );
}

function Amount() {
  const { t } = useTranslation(['balance', 'common']);
  const language = useLanguage();
  const currency = usePreferences((state) => state.currency);
  const isHidden = usePreferences((state) => state.isBalanceHidden);
  const { data, isError, refetch } = useBalance();

  if (data) {
    return (
      <Text
        tabular
        color="hero"
        variant="amount"
        numberOfLines={1}
        adjustsFontSizeToFit
        accessibilityLabel={isHidden ? t('hidden') : undefined}
      >
        {isHidden ? '••••••' : formatMoney(convert(data, currency), language)}
      </Text>
    );
  }

  if (isError) {
    return (
      <View
        className="min-h-[46px] flex-row flex-wrap items-center gap-x-3"
        accessibilityLiveRegion="polite"
      >
        <Text color="hero">{t('error')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => void refetch()}
          className="min-h-[44px] justify-center active:opacity-60 android:min-h-[48px]"
        >
          <Text variant="headline" color="heroAccent">
            {t('common:actions.retry')}
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <Loading>
      <Skeleton className="h-[46px] w-[220px] opacity-20" />
    </Loading>
  );
}
