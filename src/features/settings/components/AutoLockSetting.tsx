import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { AUTO_LOCK_MINUTES, usePreferences } from '@/shared/preferences';
import { FadeIn, Icon, RadioGroup } from '@/shared/ui';

import { SettingRow } from './SettingRow';

/** A row that opens its options below. */
export function AutoLockSetting() {
  const { t } = useTranslation('settings');
  const minutes = usePreferences((state) => state.autoLockMinutes);
  const setMinutes = usePreferences((state) => state.setAutoLockMinutes);
  const [isOpen, setIsOpen] = useState(false);

  const options = AUTO_LOCK_MINUTES.map((value) => ({
    value,
    label: value === 0 ? t('autoLock.immediate') : t('autoLock.after', { count: value }),
  }));
  const label = t('autoLock.label');
  const value = options.find((option) => option.value === minutes)?.label;

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: value }}
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen(!isOpen)}
        className="active:opacity-60"
      >
        <SettingRow icon="lock" tone="neutral" label={label} value={value} separator={isOpen}>
          <Icon name={isOpen ? 'chevronDown' : 'chevronRight'} color="dim" size={16} />
        </SettingRow>
      </Pressable>
      {isOpen ? (
        <FadeIn>
          <View className="android:-ml-3">
            <RadioGroup label={label} options={options} value={minutes} onChange={setMinutes} />
          </View>
        </FadeIn>
      ) : null}
    </View>
  );
}
