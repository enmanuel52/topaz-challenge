import { Text as NativeText, type TextProps as NativeTextProps } from 'react-native';

/** Type scale of the design: SF Pro on iOS and Roboto on Android, both system fonts. */
const VARIANTS = {
  largeTitle:
    'ios:text-[34px] ios:leading-[40px] ios:font-bold ios:tracking-tight android:text-[32px] android:leading-[40px]',
  amount:
    'text-[38px] ios:leading-[44px] ios:font-semibold ios:tracking-tight android:leading-[46px] android:font-medium',
  title: 'text-[22px] leading-[28px] ios:font-bold ios:tracking-tight',
  profile: 'ios:text-[19px] ios:font-semibold android:text-[18px]',
  sectionTitle:
    'ios:text-[20px] ios:font-bold ios:tracking-tight android:text-[16px] android:font-medium',
  headline: 'ios:text-[17px] ios:font-semibold android:text-[16px] android:font-medium',
  body: 'ios:text-[17px] ios:leading-[23px] android:text-[16px] android:leading-[24px]',
  row: 'text-[16px]',
  caption: 'ios:text-[13px] ios:leading-[18px] android:text-[14px] android:leading-[20px]',
  groupLabel: 'ios:text-[13px] ios:uppercase android:text-[14px] android:font-medium',
  chip: 'ios:text-[15px] android:text-[14px] android:font-medium',
  fieldLabel: 'text-[12px] leading-[18px]',
} as const;

/** What is large already grows less, or its words would not fit on a line. */
const MAX_SCALE: Partial<Record<TextVariant, number>> = { largeTitle: 1.3, amount: 1.4 };

/** One color class per text: with two, the stylesheet's order would decide, not the className's. */
const COLORS = {
  text: 'text-text',
  secondary: 'text-text-2',
  accent: 'text-accent',
  onAccent: 'text-on-accent',
  onSoft: 'text-on-soft',
  danger: 'text-danger',
  scheduled: 'text-scheduled',
  hero: 'text-hero-text',
  heroSecondary: 'text-hero-text-2',
  heroAccent: 'text-hero-accent',
  onHeroAccent: 'text-on-hero-accent',
} as const;

export type TextColor = keyof typeof COLORS;
export type TextVariant = keyof typeof VARIANTS;

type TextProps = NativeTextProps & {
  variant?: TextVariant;
  color?: TextColor;
  /** Equal-width digits, for money and dates. */
  tabular?: boolean;
};

export function Text({
  variant = 'body',
  color = 'text',
  tabular = false,
  className = '',
  style,
  ...props
}: TextProps) {
  return (
    <NativeText
      className={`${COLORS[color]} ${VARIANTS[variant]} ${className}`}
      maxFontSizeMultiplier={MAX_SCALE[variant]}
      style={[tabular && { fontVariant: ['tabular-nums'] }, style]}
      {...props}
    />
  );
}
