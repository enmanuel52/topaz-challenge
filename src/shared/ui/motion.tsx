import { useEffect } from 'react';
import Animated, {
  FadeIn as Fade,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

type MotionProps = { children: React.ReactNode };

// Both entrances are skipped when the device asks for less motion, which Reanimated checks.

/** For what appears after something the user did. */
export function FadeIn({ children }: MotionProps) {
  return <Animated.View entering={Fade.duration(180)}>{children}</Animated.View>;
}

/** For the one moment worth celebrating: a transfer that was sent. */
export function PopIn({ children }: MotionProps) {
  return <Animated.View entering={ZoomIn.springify().damping(14)}>{children}</Animated.View>;
}

/** A slow pulse while something loads. Still when the device asks for less motion. */
export function Pulse({ children }: MotionProps) {
  const isReduced = useReducedMotion();
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (!isReduced) opacity.set(withRepeat(withTiming(0.5, { duration: 800 }), -1, true));
  }, [isReduced, opacity]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.get() }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
