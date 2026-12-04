import { View } from 'react-native';

import { Text } from './Text';

export function initials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const last = words.length > 1 ? words.at(-1) : undefined;
  return `${words[0]?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase();
}

const TONES = {
  neutral: { box: 'bg-surface-2', text: 'secondary' },
  strong: { box: 'bg-surface-2', text: 'text' },
  scheduled: { box: 'bg-scheduled-soft', text: 'scheduled' },
  brand: { box: 'bg-hero', text: 'heroAccent' },
} as const;

type AvatarProps = { name: string; tone?: keyof typeof TONES; size?: number };

export function Avatar({ name, tone = 'neutral', size = 40 }: AvatarProps) {
  return (
    <View
      aria-hidden
      className={`items-center justify-center rounded-full ${TONES[tone].box}`}
      style={{ width: size, height: size }}
    >
      <Text
        color={TONES[tone].text}
        className="font-semibold"
        style={{ fontSize: size * 0.36, lineHeight: size * 0.5 }}
        allowFontScaling={false}
      >
        {initials(name)}
      </Text>
    </View>
  );
}
