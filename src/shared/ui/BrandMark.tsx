import { View } from 'react-native';

/** The logo. Decorative: the name next to it is what screen readers read. */
export function BrandMark() {
  return (
    <View
      aria-hidden
      className="size-[44px] items-center justify-center rounded-[12px] border border-hero-line bg-[#0B0F0E]"
    >
      <View className="size-[18px] rounded-[5px] border-[3px] border-[#34D399]" />
    </View>
  );
}
