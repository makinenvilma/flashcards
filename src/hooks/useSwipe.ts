import {useMemo, useRef} from 'react';
import {PanResponder} from 'react-native';

/** How far, in points, a finger must move sideways to count as a swipe. */
export const SWIPE_DISTANCE = 50;

/**
 * Decides whether a gesture that moved dx sideways and dy vertically is a
 * swipe. It must be long enough and more sideways than vertical.
 */
export function swipeDirection(
  dx: number,
  dy: number,
): 'left' | 'right' | null {
  if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) {
    return null;
  }
  return dx < 0 ? 'left' : 'right';
}

/** Returns pan handlers that call onLeft or onRight after a sideways swipe. */
export function useSwipe(onLeft: () => void, onRight: () => void) {
  // Keep the latest callbacks without recreating the responder.
  const callbacks = useRef({onLeft, onRight});
  callbacks.current = {onLeft, onRight};

  return useMemo(
    () =>
      PanResponder.create({
        // Only take over clearly sideways moves, so taps on buttons still work.
        onMoveShouldSetPanResponder: (_event, gesture) =>
          Math.abs(gesture.dx) > 10 &&
          Math.abs(gesture.dx) > Math.abs(gesture.dy),
        onPanResponderRelease: (_event, gesture) => {
          const direction = swipeDirection(gesture.dx, gesture.dy);
          if (direction === 'left') {
            callbacks.current.onLeft();
          } else if (direction === 'right') {
            callbacks.current.onRight();
          }
        },
      }).panHandlers,
    [],
  );
}
