import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BrandMark, Button, FormMessage, Icon, Text } from '@/shared/ui';

import { useAutoPrompt } from '../hooks/useAutoPrompt';
import { useBiometrics } from '../hooks/useBiometrics';
import { useUnlock, type UnlockResult } from '../hooks/useUnlock';
import type { BiometricMethod } from '../model/biometrics';

type UnlockViewProps = { onUsePassword: () => void };

/** Covers the account until the user proves who they are. It asks by itself when shown. */
export function UnlockView({ onUsePassword }: UnlockViewProps) {
  const { t } = useTranslation('biometrics');
  const method = useBiometrics();
  const unlock = useUnlock();
  const [result, setResult] = useState<UnlockResult | null>(null);

  const ask = async () => {
    setResult(null);
    setResult(await unlock());
  };
  useAutoPrompt(Boolean(method), () => void ask());

  const error = method === null ? 'unavailable' : result;
  const message =
    error && error !== 'success' && error !== 'cancelled' ? t(`errors.${error}`) : undefined;

  const Layout = Platform.OS === 'ios' ? IosLayout : AndroidLayout;
  return (
    <Layout
      method={method ?? null}
      message={message}
      onUnlock={() => void ask()}
      onUsePassword={onUsePassword}
    />
  );
}

type LayoutProps = {
  method: BiometricMethod | null;
  message: string | undefined;
  onUnlock: () => void;
  onUsePassword: () => void;
};

function IosLayout({ method, message, onUnlock, onUsePassword }: LayoutProps) {
  const { t } = useTranslation('biometrics');
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerClassName="grow items-center gap-12 px-6"
      contentContainerStyle={{ paddingTop: insets.top + 72, paddingBottom: insets.bottom + 8 }}
    >
      <View className="items-center gap-4">
        <LockMark />
        <Text variant="title" accessibilityRole="header" className="text-center">
          {t('locked')}
        </Text>
        {method ? (
          <Text variant="chip" color="secondary" className="max-w-[280px] text-center">
            {t(`hint.${method}`)}
          </Text>
        ) : null}
      </View>
      {method ? (
        <View
          aria-hidden
          className="min-h-[156px] min-w-[156px] items-center justify-center gap-3 rounded-[34px] bg-surface-2 p-4"
        >
          <Icon name={iconOf(method)} color="accent" size={72} />
          <Text variant="chip" className="font-semibold">
            {t(`method.${method}`)}
          </Text>
        </View>
      ) : null}
      <View className="mt-auto gap-2 self-stretch">
        <FormMessage message={message} />
        {method ? <Button label={t(`unlock.${method}`)} onPress={onUnlock} /> : null}
        <Button variant="plain" label={t('usePassword')} onPress={onUsePassword} />
      </View>
    </ScrollView>
  );
}

function AndroidLayout({ method, message, onUnlock, onUsePassword }: LayoutProps) {
  const { t } = useTranslation('biometrics');
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="flex-1 bg-bg"
      contentContainerClassName="grow justify-between gap-8"
      contentContainerStyle={{ paddingTop: insets.top + 48 }}
    >
      <View className="items-center gap-4 px-6">
        <LockMark />
        <Text variant="title" accessibilityRole="header" className="text-center">
          {t('locked')}
        </Text>
      </View>
      <View
        className="items-center gap-2 rounded-t-[28px] bg-surface px-6 pt-8"
        style={{ paddingBottom: insets.bottom + 24 }}
      >
        <BrandMark size={32} />
        <Text variant="title" className="mt-2 text-center">
          {t('unlockApp')}
        </Text>
        {method ? (
          <>
            <Text variant="caption" color="secondary" className="text-center">
              {t(`hint.${method}`)}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t(`unlock.${method}`)}
              onPress={onUnlock}
              className="mb-2 mt-8 size-[72px] items-center justify-center rounded-full bg-soft active:opacity-80"
            >
              <Icon name={iconOf(method)} color="onSoft" size={40} />
            </Pressable>
            <Text variant="caption" color="secondary" className="text-center">
              {t('sensor')}
            </Text>
          </>
        ) : null}
        <FormMessage message={message} />
        <Pressable
          accessibilityRole="button"
          onPress={onUsePassword}
          className="mt-6 min-h-[48px] justify-center self-start active:opacity-60"
        >
          <Text variant="chip" color="accent">
            {t('usePasswordShort')}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

function LockMark() {
  return (
    <View
      aria-hidden
      className="size-[64px] items-center justify-center rounded-[18px] border border-hero-line bg-[#0B0F0E]"
    >
      <Icon name="lock" color="heroAccent" size={28} />
    </View>
  );
}

export const iconOf = (method: BiometricMethod) => (method === 'faceId' ? 'faceId' : 'fingerprint');
