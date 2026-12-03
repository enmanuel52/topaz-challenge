import { View } from 'react-native';

import { firstName, type User } from '@/features/auth';
import { Avatar, Text } from '@/shared/ui';

export function ProfileCard({ user }: { user: User }) {
  return (
    <View
      accessible
      className="flex-row items-center gap-3.5 ios:rounded-[14px] ios:bg-surface ios:px-4 ios:py-3 android:min-h-[80px] android:gap-4"
    >
      <Avatar name={user.name} tone="brand" size={54} />
      <View className="flex-1 gap-0.5">
        <Text variant="profile">{firstName(user)}</Text>
        <Text variant="caption" color="secondary">
          {user.email}
        </Text>
      </View>
    </View>
  );
}
