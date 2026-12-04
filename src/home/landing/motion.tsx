// Homepage-only motion. Shared screens keep src/ui/motion.tsx unchanged.
// Only opacity and transforms are animated; reduced motion shows the final state.
import React, { useEffect, useRef, useState, type PropsWithChildren } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Platform,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

const web = Platform.OS === 'web';
function mediaReduced(): boolean {
  return (
    web &&
    typeof window !== 'undefined' &&
    !!window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

// Read synchronously on web so content never flashes from visible to hidden.
export function useCalmMotion(): boolean {
  const [reduced, setReduced] = useState(mediaReduced);
  useEffect(() => {
    let live = true;
    if (web) {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const media = window.matchMedia('(prefers-reduced-motion: reduce)');
      const change = (e: MediaQueryListEvent) => setReduced(e.matches);
      media.addEventListener('change', change);
      return () => media.removeEventListener('change', change);
    }
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => live && setReduced(v))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

const ease = Easing.bezier(0.2, 0.7, 0.2, 1);

/** Fades and lifts its children once, on mount or when scrolled into view. */
export function Rise({
  children,
  delay = 0,
  distance = 18,
  duration = 560,
  onScroll = true,
  style,
}: PropsWithChildren<{
  delay?: number;
  distance?: number;
  duration?: number;
  onScroll?: boolean;
  style?: StyleProp<ViewStyle>;
}>) {
  const reduced = useCalmMotion();
  const progress = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  const host = useRef<React.ComponentRef<typeof View>>(null);
  const played = useRef(false);
  useEffect(() => {
    if (reduced) {
      progress.setValue(1);
      return;
    }
    if (played.current) return;
    const play = () => {
      played.current = true;
      Animated.timing(progress, {
        toValue: 1,
        delay,
        duration,
        easing: ease,
        useNativeDriver: !web,
      }).start();
    };
    const node = host.current as unknown as Element | null;
    if (onScroll && web && node && typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            io.disconnect();
            play();
          }
        },
        { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
      );
      io.observe(node);
      return () => io.disconnect();
    }
    play();
  }, [reduced, progress, delay, duration, onScroll]);
  return (
    <Animated.View
      ref={host}
      style={[
        style,
        {
          opacity: progress,
          transform: [
            {
              translateY: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [distance, 0],
              }),
            },
          ],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/** A value that eases between 0 and 1, for hover and press states. */
export function useEased(on: boolean, duration = 200) {
  const reduced = useCalmMotion();
  const value = useRef(new Animated.Value(on ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      value.setValue(on ? 1 : 0);
      return;
    }
    const anim = Animated.timing(value, {
      toValue: on ? 1 : 0,
      duration,
      easing: ease,
      useNativeDriver: !web,
    });
    anim.start();
    return () => anim.stop();
  }, [on, reduced, value, duration]);
  return value;
}

/** Runs a 0→1 progress once when `start` becomes true (for drawing a route). */
export function useDraw(start: boolean, duration = 1100) {
  const reduced = useCalmMotion();
  const [t, setT] = useState(reduced ? 1 : 0);
  useEffect(() => {
    if (!start) return;
    if (reduced) {
      setT(1);
      return;
    }
    let frame = 0;
    const begin = Date.now();
    const tick = () => {
      const f = Math.min(1, (Date.now() - begin) / duration);
      setT(1 - (1 - f) ** 3);
      if (f < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, reduced, duration]);
  return t;
}

/** Calls back once when the element scrolls into view (immediately off-web). */
type Host = React.ComponentRef<typeof View>;
export function useInView(): [React.RefObject<Host | null>, boolean] {
  const ref = useRef<Host>(null);
  const [seen, setSeen] = useState(!web);
  useEffect(() => {
    const node = ref.current as unknown as Element | null;
    if (!web || !node || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}
