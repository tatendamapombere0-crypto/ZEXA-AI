import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_CHAT_SCROLL_STATE,
  getDistanceFromBottom,
  hasScrollableOverflow,
  nextScrollStateOnUpwardIntent,
  nextScrollStateOnUserScroll
} from '../src/lib/chatScroll';

test('getDistanceFromBottom and hasScrollableOverflow compute viewport bounds accurately', () => {
  assert.equal(
    getDistanceFromBottom({ scrollTop: 400, scrollHeight: 1200, clientHeight: 800 }),
    0
  );
  assert.equal(
    getDistanceFromBottom({ scrollTop: 250, scrollHeight: 1200, clientHeight: 800 }),
    150
  );
  assert.equal(
    hasScrollableOverflow({ scrollTop: 0, scrollHeight: 800, clientHeight: 800 }),
    false
  );
  assert.equal(
    hasScrollableOverflow({ scrollTop: 0, scrollHeight: 1200, clientHeight: 800 }),
    true
  );
});

test('scrolling up during streaming unlocks auto-scroll immediately and keeps user position intact', () => {
  const atBottom = {
    shouldAutoScroll: true,
    lastScrollTop: 500,
    showScrollToBottom: false
  };

  // User wheels/swipes upward while content overflows
  const afterIntent = nextScrollStateOnUpwardIntent(atBottom, {
    scrollTop: 500,
    scrollHeight: 1300,
    clientHeight: 800
  });
  assert.equal(afterIntent.shouldAutoScroll, false);

  // User actually moves scrollTop upward (e.g. reading earlier paragraph)
  const afterScrollUp = nextScrollStateOnUserScroll(
    afterIntent,
    { scrollTop: 320, scrollHeight: 1300, clientHeight: 800 },
    false
  );
  assert.equal(afterScrollUp.shouldAutoScroll, false);
  assert.equal(afterScrollUp.showScrollToBottom, true);

  // More tokens stream in below (scrollHeight grows to 1600, scrollTop stays 320)
  const whileStreamingMore = nextScrollStateOnUserScroll(
    afterScrollUp,
    { scrollTop: 320, scrollHeight: 1600, clientHeight: 800 },
    false
  );
  assert.equal(whileStreamingMore.shouldAutoScroll, false);
  assert.equal(whileStreamingMore.showScrollToBottom, true);
});

test('scrolling back down to the bottom re-engages auto-scroll and hides jump button', () => {
  const readingAbove = {
    shouldAutoScroll: false,
    lastScrollTop: 200,
    showScrollToBottom: true
  };

  const backAtBottom = nextScrollStateOnUserScroll(
    readingAbove,
    { scrollTop: 790, scrollHeight: 1600, clientHeight: 800 },
    false
  );
  assert.equal(backAtBottom.shouldAutoScroll, true);
  assert.equal(backAtBottom.showScrollToBottom, false);
});

test('large programmatic token scroll does not accidentally disable auto-scroll', () => {
  const prev = { ...INITIAL_CHAT_SCROLL_STATE, lastScrollTop: 400 };
  const afterProgrammatic = nextScrollStateOnUserScroll(
    prev,
    { scrollTop: 650, scrollHeight: 1450, clientHeight: 800 },
    true
  );
  assert.equal(afterProgrammatic.shouldAutoScroll, true);
  assert.equal(afterProgrammatic.showScrollToBottom, false);
});

test('upward wheel on short non-overflowing answer does not show jump button', () => {
  const shortState = nextScrollStateOnUpwardIntent(INITIAL_CHAT_SCROLL_STATE, {
    scrollTop: 0,
    scrollHeight: 500,
    clientHeight: 800
  });
  assert.equal(shortState.shouldAutoScroll, true);
  assert.equal(shortState.showScrollToBottom, false);
});
