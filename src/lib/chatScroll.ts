export interface ScrollMetrics {
  scrollTop: number;
  scrollHeight: number;
  clientHeight: number;
}

export interface ChatScrollState {
  shouldAutoScroll: boolean;
  lastScrollTop: number;
  showScrollToBottom: boolean;
}

export const INITIAL_CHAT_SCROLL_STATE: ChatScrollState = {
  shouldAutoScroll: true,
  lastScrollTop: 0,
  showScrollToBottom: false
};

export function getDistanceFromBottom(metrics: ScrollMetrics): number {
  return Math.max(0, metrics.scrollHeight - metrics.scrollTop - metrics.clientHeight);
}

export function hasScrollableOverflow(metrics: ScrollMetrics, tolerance = 8): boolean {
  return metrics.scrollHeight > metrics.clientHeight + tolerance;
}

export function nextScrollStateOnUserScroll(
  prev: ChatScrollState,
  metrics: ScrollMetrics,
  isProgrammatic: boolean,
  bottomThreshold = 24,
  buttonThreshold = 64
): ChatScrollState {
  const distanceFromBottom = getDistanceFromBottom(metrics);
  const scrolledUpByUser = !isProgrammatic && metrics.scrollTop < prev.lastScrollTop - 2;

  let shouldAutoScroll = prev.shouldAutoScroll;
  if (scrolledUpByUser) {
    shouldAutoScroll = false;
  } else if (!isProgrammatic && distanceFromBottom <= bottomThreshold) {
    shouldAutoScroll = true;
  }

  return {
    shouldAutoScroll,
    lastScrollTop: metrics.scrollTop,
    showScrollToBottom: distanceFromBottom > buttonThreshold
  };
}

export function nextScrollStateOnUpwardIntent(
  prev: ChatScrollState,
  metrics: ScrollMetrics,
  buttonThreshold = 64
): ChatScrollState {
  if (!hasScrollableOverflow(metrics)) {
    return prev;
  }
  const distanceFromBottom = getDistanceFromBottom(metrics);
  return {
    ...prev,
    shouldAutoScroll: false,
    showScrollToBottom: distanceFromBottom > buttonThreshold
  };
}
