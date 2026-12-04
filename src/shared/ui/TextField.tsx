import { useState } from 'react';
import { Platform, TextInput, View, type TextInputProps } from 'react-native';

import { useLargeText } from '@/shared/hooks/useLargeText';
import { useColor } from '@/shared/theme';

import { Icon } from './Icon';
import { Text } from './Text';

export type TextFieldHandle = React.ComponentRef<typeof TextInput>;

type TextFieldProps = TextInputProps & {
  ref?: React.Ref<TextFieldHandle>;
  label: string;
  error?: string;
  /** Marks the field invalid when the message is shown elsewhere, as in the login form. */
  invalid?: boolean;
  trailing?: React.ReactNode;
  /** iOS only: draws the separator between rows of one group. */
  separator?: boolean;
};

/** A grouped list row on iOS and an outlined text field on Android. */
export function TextField({
  label,
  error,
  invalid = false,
  trailing,
  separator = false,
  onFocus,
  onBlur,
  ...inputProps
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const placeholderColor = useColor('textSecondary');
  const cursorColor = useColor('accent');
  const isLarge = useLargeText();
  const isInvalid = invalid || Boolean(error);

  const input = (
    <TextInput
      accessibilityLabel={label}
      accessibilityHint={error}
      placeholderTextColor={placeholderColor}
      selectionColor={cursorColor}
      className={`py-2 text-text ${isLarge && Platform.OS === 'ios' ? '' : 'flex-1'} ios:text-[17px] android:text-[16px]`}
      onFocus={(event) => {
        setIsFocused(true);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        setIsFocused(false);
        onBlur?.(event);
      }}
      {...inputProps}
    />
  );

  const message = error ? (
    <Text
      variant="caption"
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      color="danger"
      className="pb-2 pt-1 ios:pr-4 android:px-4"
    >
      {error}
    </Text>
  ) : null;

  if (Platform.OS === 'ios') {
    return (
      <View>
        <View
          className={`min-h-[52px] flex-row items-center gap-3 border-line ${trailing ? 'pr-2' : 'pr-4'} ${separator ? 'border-b' : ''}`}
        >
          <View className={isLarge ? 'flex-1 pt-2' : 'flex-1 flex-row items-center gap-3'}>
            <Text
              aria-hidden
              color={isInvalid ? 'danger' : 'text'}
              className={isLarge ? '' : 'w-[108px]'}
            >
              {label}
            </Text>
            {input}
          </View>
          {trailing}
        </View>
        {message}
      </View>
    );
  }

  const labelColor = isInvalid ? 'danger' : isFocused ? 'accent' : 'secondary';
  const border = isInvalid
    ? 'border-2 border-danger'
    : isFocused
      ? 'border-2 border-accent'
      : 'border border-outline';

  return (
    <View>
      <View className={`min-h-[56px] flex-row items-center gap-1 rounded-[4px] px-3.5 ${border}`}>
        <Text
          aria-hidden
          variant="fieldLabel"
          maxFontSizeMultiplier={1.3}
          color={labelColor}
          className="absolute -top-[10px] left-2.5 bg-bg px-1"
        >
          {label}
        </Text>
        {input}
        {trailing}
        {isInvalid && !trailing ? <Icon name="error" color="danger" /> : null}
      </View>
      {message}
    </View>
  );
}
