import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';

import { useColor } from '@/shared/theme';

import { Icon } from './Icon';

type SearchFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
};

export function SearchField({ label, value, onChange }: SearchFieldProps) {
  const { t } = useTranslation();
  const placeholderColor = useColor('textSecondary');
  const cursorColor = useColor('accent');

  return (
    <View className="flex-row items-center bg-segment ios:min-h-[38px] ios:gap-1.5 ios:rounded-[10px] ios:pl-2 android:min-h-[56px] android:gap-4 android:rounded-[28px] android:pl-4">
      <Icon name="search" color="textSecondary" size={20} />
      <TextInput
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor={placeholderColor}
        selectionColor={cursorColor}
        value={value}
        onChangeText={onChange}
        autoCapitalize="none"
        autoComplete="off"
        autoCorrect={false}
        enterKeyHint="search"
        maxLength={100}
        className="flex-1 py-1.5 text-text ios:text-[17px] android:text-[16px]"
      />
      {value ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('actions.clear')}
          onPress={() => onChange('')}
          hitSlop={4}
          className="items-center justify-center ios:size-[38px] android:size-[48px] active:opacity-60"
        >
          <Icon name="close" color="textSecondary" size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}
