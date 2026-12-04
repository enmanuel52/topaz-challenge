import { Platform, ScrollView, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

type TabScreenProps = {
  children: React.ReactNode;
  contentClassName: string;
  testID?: string;
  refreshControl?: ScrollViewProps['refreshControl'];
  /** Stays over the content, which gets room at the bottom to scroll clear of it. */
  floating?: React.ReactNode;
};

/** A scrolling screen under the tab bar and clear of the status bar. */
export function TabScreen({
  children,
  contentClassName,
  testID,
  refreshControl,
  floating,
}: TabScreenProps) {
  const insets = useSafeAreaInsets();
  const isIos = Platform.OS === 'ios';

  return (
    // iOS insets the content itself, so that it scrolls under its translucent bars.
    <View className="flex-1 bg-bg" style={{ paddingTop: isIos ? 0 : insets.top }}>
      <ScrollView
        testID={testID}
        contentInsetAdjustmentBehavior="automatic"
        refreshControl={refreshControl}
        contentContainerStyle={{ paddingTop: isIos ? 8 : 0, paddingBottom: floating ? 96 : 24 }}
        contentContainerClassName={contentClassName}
      >
        {children}
      </ScrollView>
      {floating}
    </View>
  );
}
