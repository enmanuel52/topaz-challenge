import { Platform, View } from 'react-native';

import { Text } from './Text';

type GroupProps = { title?: string; footer?: string; children: React.ReactNode };

/** An inset grouped list on iOS; a titled section on Android. */
export function Group({ title, footer, children }: GroupProps) {
  return (
    <View className="gap-1.5">
      {title ? (
        <Text
          variant="groupLabel"
          accessibilityRole="header"
          color={Platform.OS === 'ios' ? 'secondary' : 'accent'}
          className="ios:ml-4"
        >
          {title}
        </Text>
      ) : null}
      <View className="ios:overflow-hidden ios:rounded-[14px] ios:bg-surface ios:pl-4 android:gap-4 android:pt-2">
        {children}
      </View>
      {footer ? (
        <Text variant="caption" color="secondary" className="mx-4">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}
