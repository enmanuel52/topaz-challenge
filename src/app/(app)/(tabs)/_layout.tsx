import { NativeTabs } from 'expo-router/native-tabs';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';

import { useColor } from '@/shared/theme';
import { ICONS } from '@/shared/ui';

const isAndroid = Platform.OS === 'android';

/** The system tab bar: Liquid Glass on iOS, Material on Android. */
export default function TabsLayout() {
  const { t } = useTranslation();
  const accent = useColor('accent');
  const surface = useColor('surface');
  const text = useColor('text');
  const textSecondary = useColor('textSecondary');
  const soft = useColor('soft');
  const onSoft = useColor('onSoft');

  // iOS draws its own glass: only the tint is ours.
  const colors = isAndroid
    ? {
        backgroundColor: surface,
        indicatorColor: soft,
        iconColor: { default: textSecondary, selected: onSoft },
        labelStyle: { default: { color: textSecondary }, selected: { color: text } },
      }
    : { tintColor: accent };

  return (
    <NativeTabs {...colors} labelVisibilityMode="labeled">
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon sf={ICONS.home.ios} md={ICONS.home.android} />
        <NativeTabs.Trigger.Label>{t('tabs.home')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="movements">
        <NativeTabs.Trigger.Icon sf={ICONS.list.ios} md={ICONS.list.android} />
        <NativeTabs.Trigger.Label>{t('tabs.movements')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="settings">
        <NativeTabs.Trigger.Icon sf={ICONS.settings.ios} md={ICONS.settings.android} />
        <NativeTabs.Trigger.Label>{t('tabs.settings')}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
