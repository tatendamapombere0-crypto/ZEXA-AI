import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyEdgeRubberBand,
  resolveSwipeEndPage,
  getPageIndexFromScrollLeft,
  getScrollLeftForPage
} from '../src/lib/swipeCarousel';

test('applyEdgeRubberBand tracks 1:1 within valid page bounds and damps edges smoothly', () => {
  // Middle page: 1:1 tracking both left and right
  assert.equal(applyEdgeRubberBand(-72, 1, 4, 360), -72);
  assert.equal(applyEdgeRubberBand(84, 1, 4, 360), 84);

  // First page pulling right should damp instead of free-dragging 1:1
  const dampedStart = applyEdgeRubberBand(100, 0, 4, 360);
  assert.ok(dampedStart > 0 && dampedStart < 35);

  // Last page pulling left should damp instead of free-dragging 1:1
  const dampedEnd = applyEdgeRubberBand(-120, 3, 4, 360);
  assert.ok(dampedEnd < 0 && dampedEnd > -40);
});

test('resolveSwipeEndPage advances on comfortable drag distance or quick flick and snaps back on tiny taps', () => {
  // Distance threshold met slowly
  assert.equal(
    resolveSwipeEndPage({
      dx: -65,
      durationMs: 420,
      containerWidth: 360,
      currentPage: 0,
      totalPages: 4
    }),
    1
  );

  // Quick flick even with smaller distance (e.g. 22px in 60ms => 0.366 px/ms)
  assert.equal(
    resolveSwipeEndPage({
      dx: -22,
      durationMs: 60,
      containerWidth: 360,
      currentPage: 1,
      totalPages: 4
    }),
    2
  );

  // Swipe right goes to previous page
  assert.equal(
    resolveSwipeEndPage({
      dx: 60,
      durationMs: 280,
      containerWidth: 360,
      currentPage: 2,
      totalPages: 4
    }),
    1
  );

  // Gentle small nudge returns cleanly to current page
  assert.equal(
    resolveSwipeEndPage({
      dx: -12,
      durationMs: 250,
      containerWidth: 360,
      currentPage: 1,
      totalPages: 4
    }),
    1
  );

  // Clamps cleanly at first and last page bounds
  assert.equal(
    resolveSwipeEndPage({
      dx: 90,
      durationMs: 120,
      containerWidth: 360,
      currentPage: 0,
      totalPages: 4
    }),
    0
  );
  assert.equal(
    resolveSwipeEndPage({
      dx: -90,
      durationMs: 120,
      containerWidth: 360,
      currentPage: 3,
      totalPages: 4
    }),
    3
  );
});

test('getPageIndexFromScrollLeft rounds cleanly and clamps bounds', () => {
  assert.equal(getPageIndexFromScrollLeft(0, 360, 5), 0);
  assert.equal(getPageIndexFromScrollLeft(-20, 360, 5), 0);
  assert.equal(getPageIndexFromScrollLeft(170, 360, 5), 0);
  assert.equal(getPageIndexFromScrollLeft(190, 360, 5), 1);
  assert.equal(getPageIndexFromScrollLeft(720, 360, 5), 2);
  assert.equal(getPageIndexFromScrollLeft(1800, 360, 5), 4);
  assert.equal(getPageIndexFromScrollLeft(300, 0, 5), 0);
  assert.equal(getPageIndexFromScrollLeft(300, 360, 1), 0);
});

test('getScrollLeftForPage calculates clamped horizontal scroll offsets', () => {
  assert.equal(getScrollLeftForPage(0, 360, 5), 0);
  assert.equal(getScrollLeftForPage(-2, 360, 5), 0);
  assert.equal(getScrollLeftForPage(2, 360, 5), 720);
  assert.equal(getScrollLeftForPage(9, 360, 5), 1440);
  assert.equal(getScrollLeftForPage(2, 0, 5), 0);
  assert.equal(getScrollLeftForPage(2, 360, 1), 0);
});

