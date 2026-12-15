import {swipeDirection, SWIPE_DISTANCE} from '../src/hooks/useSwipe';

test('a long move to the left is a left swipe', () => {
  expect(swipeDirection(-SWIPE_DISTANCE - 1, 5)).toBe('left');
});

test('a long move to the right is a right swipe', () => {
  expect(swipeDirection(SWIPE_DISTANCE + 1, -5)).toBe('right');
});

test('a short move is not a swipe', () => {
  expect(swipeDirection(SWIPE_DISTANCE - 1, 0)).toBeNull();
  expect(swipeDirection(-(SWIPE_DISTANCE - 1), 0)).toBeNull();
});

test('a mostly vertical move is not a swipe', () => {
  expect(swipeDirection(80, 120)).toBeNull();
  expect(swipeDirection(-80, -80)).toBeNull();
});
