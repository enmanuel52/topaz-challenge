import { useTranslation } from 'react-i18next';
import { Platform, Pressable, View } from 'react-native';

import { useLargeText } from '@/shared/hooks/useLargeText';
import { THEMES, usePreferences, type ThemePreference } from '@/shared/preferences';
import { Group, Icon, SegmentedControl, Text } from '@/shared/ui';

import { ChoiceSetting } from './ChoiceSetting';

/** Small pictures of each theme on iOS, and a segmented button on Android. */
export function ThemeSetting() {
  const { t } = useTranslation('settings');
  const theme = usePreferences((state) => state.theme);
  const setTheme = usePreferences((state) => state.setTheme);
  const isLarge = useLargeText();

  const isIos = Platform.OS === 'ios';
  const labelOf = (value: ThemePreference) =>
    t(isIos && value === 'system' ? 'theme.automatic' : `theme.${value}`);
  const options = THEMES.map((value) => ({ value, label: labelOf(value) }));

  // Side by side, long words would break.
  if (isLarge) {
    return (
      <ChoiceSetting title={t('theme.label')} options={options} value={theme} onChange={setTheme} />
    );
  }

  if (!isIos) {
    return (
      <View className="gap-2.5">
        <Text>{t('theme.label')}</Text>
        <SegmentedControl
          label={t('theme.label')}
          options={options}
          value={theme}
          onChange={setTheme}
        />
      </View>
    );
  }

  return (
    <Group title={t('appearance')}>
      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={t('theme.label')}
        className="flex-row gap-2 pb-3 pr-4 pt-4"
      >
        {THEMES.map((value) => (
          <ThemeOption
            key={value}
            theme={value}
            label={labelOf(value)}
            isSelected={value === theme}
            onPress={() => setTheme(value)}
          />
        ))}
      </View>
    </Group>
  );
}

/** The themes themselves, so they look the same whichever is in use. */
const LIGHT = { background: '#F2F4F3', card: '#0B0F0E', line: '#C9CFCC' };
const DARK = { background: '#070908', card: '#0E1F18', line: '#3A433F' };
const PICTURES = {
  light: { halves: [LIGHT.background], card: LIGHT.card, line: LIGHT.line },
  dark: { halves: [DARK.background], card: DARK.card, line: DARK.line },
  system: { halves: [LIGHT.background, DARK.background], card: '#34D399', line: '#7C8681' },
};

type ThemeOptionProps = {
  theme: ThemePreference;
  label: string;
  isSelected: boolean;
  onPress: () => void;
};

function ThemeOption({ theme, label, isSelected, onPress }: ThemeOptionProps) {
  const { halves, card, line } = PICTURES[theme];
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: isSelected }}
      onPress={onPress}
      className="flex-1 items-center gap-2 active:opacity-60"
    >
      <View
        className={`h-[72px] w-[54px] overflow-hidden rounded-[10px] ${isSelected ? 'border-2 border-accent' : 'border border-line'}`}
      >
        <View className="absolute inset-0 flex-row">
          {halves.map((backgroundColor) => (
            <View key={backgroundColor} className="flex-1" style={{ backgroundColor }} />
          ))}
        </View>
        <View className="gap-[5px] px-[7px] py-2">
          <View className="h-[12px] rounded-[3px]" style={{ backgroundColor: card }} />
          <View className="h-[4px] w-[70%] rounded-[2px]" style={{ backgroundColor: line }} />
          <View className="h-[4px] w-[50%] rounded-[2px]" style={{ backgroundColor: line }} />
        </View>
      </View>
      <Text variant="caption" className="text-center">
        {label}
      </Text>
      <View
        className={`size-[22px] items-center justify-center rounded-full ${isSelected ? 'bg-accent' : 'border-[1.5px] border-dim'}`}
      >
        {isSelected ? <Icon name="check" color="onAccent" size={13} /> : null}
      </View>
    </Pressable>
  );
}
