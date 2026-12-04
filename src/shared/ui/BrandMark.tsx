import { View } from 'react-native';

const SIZES = {
  44: { box: 'size-11 rounded-xl', ring: 'size-4.5 rounded-[5px] border-[3px]' },
  32: { box: 'size-8 rounded-lg', ring: 'size-3.25 rounded-sm border-[2.5px]' },
} as const;

/** The logo. Decorative: the name next to it is what screen readers read. */
export function BrandMark({ size = 44 }: { size?: keyof typeof SIZES }) {
  const { box, ring } = SIZES[size];
  return (
    <View
      aria-hidden
      className={`items-center justify-center border border-hero-line bg-[#0B0F0E] ${box}`}
    >
      <View className={`border-hero-accent ${ring}`} />
    </View>
  );
}
