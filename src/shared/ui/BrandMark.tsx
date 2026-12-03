import { View } from 'react-native';

const SIZES = {
  44: { box: 'size-[44px] rounded-[12px]', ring: 'size-[18px] rounded-[5px] border-[3px]' },
  32: { box: 'size-[32px] rounded-[8px]', ring: 'size-[13px] rounded-[4px] border-[2.5px]' },
} as const;

/** The logo. Decorative: the name next to it is what screen readers read. */
export function BrandMark({ size = 44 }: { size?: keyof typeof SIZES }) {
  const { box, ring } = SIZES[size];
  return (
    <View
      aria-hidden
      className={`items-center justify-center border border-hero-line bg-[#0B0F0E] ${box}`}
    >
      <View className={`border-[#34D399] ${ring}`} />
    </View>
  );
}
