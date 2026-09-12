import { Platform } from 'react-native';
import { Easing, FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

// Reanimated's layout-animation engine only partially supports react-native-web:
// easing falls back to linear, and unmounting a registered element can throw in
// setElementPosition. Entrance/exit/reflow are native-only; the style-driven
// animations (ring, bars, press feedback) run everywhere.
const layoutAnimations = Platform.OS !== 'web';

export const Durations = {
  fast: 180,
  base: 260,
  slow: 420,
  sweep: 700,
} as const;

export const Ease = {
  out: Easing.out(Easing.cubic),
  inOut: Easing.inOut(Easing.quad),
};

export const Spring = {
  press: { damping: 28, stiffness: 400, mass: 0.6 },
  settle: { damping: 24, stiffness: 220, mass: 0.9 },
};

export const STAGGER = 55;

export const enterUp = (delay = 0, distance = 10) =>
  layoutAnimations
    ? FadeInDown.duration(Durations.base)
        .delay(delay)
        .easing(Ease.out)
        .withInitialValues({ opacity: 0, transform: [{ translateY: distance }] })
    : undefined;

export const enter = (delay = 0) =>
  layoutAnimations ? FadeIn.duration(Durations.base).delay(delay) : undefined;

export const exit = () => (layoutAnimations ? FadeOut.duration(Durations.fast) : undefined);

export const reflow = () =>
  layoutAnimations ? LinearTransition.duration(Durations.base).easing(Ease.out) : undefined;
