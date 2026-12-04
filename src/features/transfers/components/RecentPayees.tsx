import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, View } from 'react-native';

import { Avatar, Text } from '@/shared/ui';

import type { Payee } from '../model/recentPayees';

type RecentPayeesProps = {
  payees: readonly Payee[];
  selected: string;
  onSelect: (document: string) => void;
  disabled: boolean;
};

const firstName = (name: string) => name.split(' ')[0];

/** Avatars on iOS and chips on Android. They scroll when they do not fit. */
export function RecentPayees({ payees, selected, onSelect, disabled }: RecentPayeesProps) {
  const { t } = useTranslation('transfers');
  const isIos = Platform.OS === 'ios';
  if (payees.length === 0) return null;

  return (
    <ScrollView
      horizontal
      accessibilityLabel={t('recents')}
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="ios:gap-4 ios:px-2 ios:pt-2.5 android:gap-2"
    >
      {payees.map(({ document, name }) => {
        const isSelected = document === selected;
        const box = isIos
          ? 'min-w-[64px] items-center gap-1.5'
          : `min-h-[40px] flex-row items-center gap-2 rounded-[8px] border pl-1 pr-3 ${isSelected ? 'border-transparent bg-soft' : 'border-line'}`;
        return (
          <Pressable
            key={document}
            accessibilityRole="button"
            accessibilityLabel={name}
            accessibilityState={{ selected: isSelected, disabled }}
            disabled={disabled}
            hitSlop={4}
            onPress={() => onSelect(document)}
            className={`active:opacity-60 ${box}`}
          >
            <View
              className={
                isIos
                  ? `rounded-full border-2 ${isSelected ? 'border-accent' : 'border-transparent'}`
                  : ''
              }
            >
              <Avatar name={name} size={isIos ? 50 : 24} />
            </View>
            <Text
              variant={isIos ? 'fieldLabel' : 'chip'}
              color={isSelected && !isIos ? 'onSoft' : 'text'}
              numberOfLines={1}
            >
              {firstName(name)}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
