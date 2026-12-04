import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Platform, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useKeyboardHeight } from '@/shared/hooks/useKeyboardHeight';
import { usePreferences } from '@/shared/preferences';
import { Button, Text } from '@/shared/ui';

import { useTransfers } from '../api/useTransfers';
import { emptyDraft, hasInvertedAmounts, toDraft, toFilters } from '../model/filterDraft';
import { useFilterStore } from '../model/filterStore';
import { filterTransfers } from '../model/filters';
import { FilterForm } from './FilterForm';

/** The button under the form, which the keyboard covers too. */
const FOOTER_HEIGHT = 100;

/** A sheet. Nothing changes in the list until the filters are applied. */
export function FiltersScreen() {
  const { t } = useTranslation('movements');
  const insets = useSafeAreaInsets();
  const preferred = usePreferences((state) => state.currency);
  const search = useFilterStore((state) => state.search);
  const [draft, setDraft] = useState(() => toDraft(useFilterStore.getState(), preferred));
  const { data } = useTransfers();

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const keyboardHeight = useKeyboardHeight();
  // iOS scrolls to the focused field by itself. An Android sheet does not shrink.
  const keyboardSpace = Platform.OS === 'ios' ? 0 : Math.max(0, keyboardHeight - FOOTER_HEIGHT);

  const isInvalid = hasInvertedAmounts(draft);
  const count = filterTransfers(data ?? [], toFilters(draft), search).length;

  function apply() {
    if (isInvalid) return;
    useFilterStore.getState().apply(toFilters(draft));
    router.back();
  }

  const reset = (
    <HeaderButton label={t('filters.reset')} onPress={() => setDraft(emptyDraft(preferred))} />
  );

  return (
    <View className="flex-1 bg-bg">
      {Platform.OS === 'ios' ? (
        <View className="flex-row items-center justify-between gap-2 px-5 pt-3">
          <View className="flex-1 items-start">{reset}</View>
          <Title label={t('filters.title')} />
          <View className="flex-1 items-end">
            <HeaderButton label={t('filters.apply')} onPress={apply} disabled={isInvalid} strong />
          </View>
        </View>
      ) : (
        <View>
          <View className="h-[4px] w-[32px] self-center rounded-full bg-outline mt-4" />
          <View className="flex-row items-center justify-between pl-6 pr-4 pt-2">
            <Title label={t('filters.title')} />
            {reset}
          </View>
        </View>
      )}
      <ScrollView
        ref={scrollRef}
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        // The amounts, the only fields to type in, come last.
        onContentSizeChange={() => {
          if (keyboardSpace > 0) scrollRef.current?.scrollToEnd();
        }}
        contentContainerClassName="px-4 pb-6 pt-3"
      >
        <FilterForm draft={draft} onChange={setDraft} />
        <View style={{ height: keyboardSpace }} />
      </ScrollView>
      <View className="px-4 pt-2" style={{ paddingBottom: Math.max(insets.bottom, 16) }}>
        <Button
          label={t('filters.show', { count })}
          onPress={apply}
          disabled={isInvalid || !data}
        />
      </View>
    </View>
  );
}

function Title({ label }: { label: string }) {
  return (
    <Text
      variant={Platform.OS === 'ios' ? 'headline' : 'title'}
      accessibilityRole="header"
      maxFontSizeMultiplier={1.2}
    >
      {label}
    </Text>
  );
}

type HeaderButtonProps = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  strong?: boolean;
};

function HeaderButton({ label, onPress, disabled = false, strong = false }: HeaderButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`justify-center ios:min-h-[44px] android:min-h-[48px] android:px-3 active:opacity-60 ${disabled ? 'opacity-40' : ''}`}
    >
      <Text
        variant={strong ? 'headline' : 'body'}
        color="accent"
        maxFontSizeMultiplier={1.2}
        className="android:font-medium"
      >
        {label}
      </Text>
    </Pressable>
  );
}
