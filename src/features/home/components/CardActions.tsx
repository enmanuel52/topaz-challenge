import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';

import { useLargeText } from '@/shared/hooks/useLargeText';
import { Icon, Text } from '@/shared/ui';

/** iOS: the buttons inside the balance card. */
export function CardActions({ onTransfer }: { onTransfer: () => void }) {
  const { t } = useTranslation(['home', 'common']);
  const isLarge = useLargeText();
  const flex = isLarge ? '' : 'flex-1';
  return (
    <View className={isLarge ? 'gap-2.5' : 'flex-row gap-2.5'}>
      <Pressable
        accessibilityRole="button"
        onPress={onTransfer}
        className={`min-h-[48px] ${flex} flex-row items-center justify-center gap-2 rounded-[14px] bg-hero-accent px-2 active:opacity-80`}
      >
        <Icon name="transfer" color="onHeroAccent" size={20} />
        <Text variant="headline" color="onHeroAccent">
          {t('transfer')}
        </Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.navigate('/movements')}
        className={`min-h-[48px] ${flex} items-center justify-center rounded-[14px] bg-[rgba(255,255,255,0.1)] px-2 active:opacity-80`}
      >
        <Text variant="headline" color="hero" numberOfLines={1} adjustsFontSizeToFit>
          {t('common:tabs.movements')}
        </Text>
      </Pressable>
    </View>
  );
}
