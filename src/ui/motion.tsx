import React, {
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import {
  AccessibilityInfo,
  Animated,
  Platform,
  View,
  type ViewStyle,
} from 'react-native';

export function useReducedMotion() {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let mounted = true;
    const update = (value: boolean) => {
      if (mounted) setReduced(value);
    };
    if (
      Platform.OS === 'web' &&
      typeof window !== 'undefined' &&
      window.matchMedia
    ) {
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      update(media.matches);
      const onChange = (event: MediaQueryListEvent) => update(event.matches);
      media.addEventListener('change', onChange);
      return () => {
        mounted = false;
        media.removeEventListener('change', onChange);
      };
    }
    AccessibilityInfo.isReduceMotionEnabled()
      .then(update)
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      update,
    );
    return () => {
      mounted = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

type RevealProps = PropsWithChildren<{
  identity?: string;
  style?: ViewStyle;
  delay?: number;
  whenVisible?: boolean;
  kind?: 'content' | 'photo';
}>;

export function Reveal({
  children,
  identity,
  style,
  delay = 0,
  whenVisible = false,
  kind = 'content',
}: RevealProps) {
  const reduced = useReducedMotion();
  const progress = useRef(new Animated.Value(1)).current;
  const host = useRef<React.ComponentRef<typeof View>>(null);

  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    const animation = Animated.timing(progress, {
      toValue: 1,
      delay,
      duration: kind === 'photo' ? 620 : 190,
      useNativeDriver: Platform.OS !== 'web',
    });
    const play = () => {
      progress.setValue(0);
      animation.start();
    };
    const element = host.current as unknown as Element | null;
    if (
      whenVisible &&
      Platform.OS === 'web' &&
      typeof IntersectionObserver !== 'undefined' &&
      element
    ) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            observer.disconnect();
            play();
          }
        },
        { threshold: 0.08 },
      );
      observer.observe(element);
      return () => {
        observer.disconnect();
        animation.stop();
      };
    }
    play();
    return () => animation.stop();
  }, [progress, reduced, identity, delay, whenVisible, kind]);

  const transform =
    kind === 'photo'
      ? [
          {
            scale: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [1.026, 1],
            }),
          },
        ]
      : [
          {
            translateY: progress.interpolate({
              inputRange: [0, 1],
              outputRange: [7, 0],
            }),
          },
        ];
  return (
    <Animated.View
      ref={host}
      style={[
        style,
        {
          opacity: progress.interpolate({
            inputRange: [0, 1],
            outputRange: [kind === 'photo' ? 0.91 : 0.73, 1],
          }),
          transform,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
