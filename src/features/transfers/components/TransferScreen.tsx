import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTransfers } from '@/features/movements';
import { IconButton, Text } from '@/shared/ui';

import { useTransferForm } from '../hooks/useTransferForm';
import type { SentTransfer } from '../model/transferForm';
import { TransferFormView } from './TransferFormView';
import { TransferSuccess } from './TransferSuccess';

/** Between the top of the screen and an iOS sheet, for the keyboard's position. */
const SHEET_GAP = 10;

/** The confirmation replaces the form, so that no link can open one for a transfer never made. */
export function TransferScreen() {
  const [sent, setSent] = useState<SentTransfer | null>(null);
  return sent ? <TransferSuccess transfer={sent} /> : <FormScreen onSent={setSent} />;
}

function FormScreen({ onSent }: { onSent: (transfer: SentTransfer) => void }) {
  const insets = useSafeAreaInsets();
  // Only the id travels in the route. A document in a link would be filled in unseen.
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { data } = useTransfers();
  const document = data?.find(({ id }) => String(id) === from)?.payee.document ?? '';
  const form = useTransferForm({ document, onSent });
  const isIos = Platform.OS === 'ios';
  useStay(form.isSubmitting);

  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: isIos ? 0 : insets.top }}>
      <Stack.Screen options={{ gestureEnabled: !form.isSubmitting }} />
      <Header disabled={form.isSubmitting} />
      <KeyboardAvoidingView
        behavior="padding"
        keyboardVerticalOffset={isIos ? insets.top + SHEET_GAP : 0}
        className="flex-1"
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ flexGrow: 1, paddingBottom: insets.bottom + 16 }}
          contentContainerClassName="pt-4 ios:px-5 android:px-4"
        >
          <TransferFormView form={form} />
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

/** While it is being sent, leaving would hide the outcome. */
function useStay(isBusy: boolean) {
  useEffect(() => {
    if (!isBusy) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => subscription.remove();
  }, [isBusy]);
}

function Header({ disabled }: { disabled: boolean }) {
  const { t } = useTranslation(['transfers', 'common']);
  const close = () => {
    if (!disabled) router.back();
  };

  if (Platform.OS === 'android') {
    return (
      <View className="min-h-[64px] flex-row items-center gap-1 px-1">
        <IconButton icon="close" label={t('common:actions.close')} onPress={close} />
        <Text variant="title" accessibilityRole="header" className="flex-1">
          {t('title')}
        </Text>
      </View>
    );
  }

  return (
    <View className="min-h-[44px] flex-row items-center gap-2 px-5 pt-3">
      <View className="flex-1 items-start">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled }}
          onPress={close}
          className="min-h-[44px] justify-center active:opacity-60"
        >
          <Text color="accent" maxFontSizeMultiplier={1.2}>
            {t('common:actions.cancel')}
          </Text>
        </Pressable>
      </View>
      <Text variant="headline" accessibilityRole="header" maxFontSizeMultiplier={1.2}>
        {t('title')}
      </Text>
      <View className="flex-1" />
    </View>
  );
}
