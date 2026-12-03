import { KeyboardAvoidingView, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** A form that fills the screen, scrolls if it must and stays above the keyboard. */
export function FormScreen({ children }: { children: React.ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
      <KeyboardAvoidingView behavior="padding" className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingTop: 24,
            paddingBottom: insets.bottom + 16,
          }}
          contentContainerClassName="ios:px-5 android:px-6"
        >
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}
