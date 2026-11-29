export interface SwipeEndInput {
  dx: number;
  durationMs: number;
  containerWidth: number;
  currentPage: number;
  totalPages: number;
}

/**
 * Applies 1:1 finger tracking inside valid page bounds and natural rubber-band
 * damping when dragging past the first or last page.
 */
export function applyEdgeRubberBand(
  rawDx: number,
  currentPage: number,
  totalPages: number,
  containerWidth: number = 360
): number {
  const safeTotal = Math.max(1, totalPages);
  const safeWidth = Math.max(200, containerWidth);
  const maxElasticPx = Math.min(64, safeWidth * 0.18);

  const isAtStartPullingRight = currentPage <= 0 && rawDx > 0;
  const isAtEndPullingLeft = currentPage >= safeTotal - 1 && rawDx < 0;

  if (safeTotal <= 1 || isAtStartPullingRight || isAtEndPullingLeft) {
    const sign = rawDx < 0 ? -1 : rawDx > 0 ? 1 : 0;
    return sign * Math.min(maxElasticPx, Math.abs(rawDx) * 0.28);
  }

  const maxSlide = safeWidth * 1.05;
  return Math.max(-maxSlide, Math.min(maxSlide, rawDx));
}

/**
 * Resolves the target page index when a user releases a press-and-swipe gesture,
 * supporting both distance thresholds and quick-flick velocity.
 */
export function resolveSwipeEndPage({
  dx,
  durationMs,
  containerWidth,
  currentPage,
  totalPages
}: SwipeEndInput): number {
  const safeTotal = Math.max(1, totalPages);
  const clampedCurrent = Math.max(0, Math.min(safeTotal - 1, currentPage));
  if (safeTotal <= 1) return 0;

  const safeWidth = Math.max(200, containerWidth);
  const safeDuration = Math.max(16, durationMs);
  const absDx = Math.abs(dx);
  const velocityPxPerMs = absDx / safeDuration;

  const distanceThreshold = Math.max(24, Math.min(56, safeWidth * 0.16));
  const isFastFlick = absDx >= 14 && velocityPxPerMs >= 0.25;

  if (absDx >= distanceThreshold || isFastFlick) {
    const step = dx < 0 ? 1 : -1;
    return Math.max(0, Math.min(safeTotal - 1, clampedCurrent + step));
  }

  return clampedCurrent;
}

/**
 * Computes the active carousel page index from a horizontal scrollLeft offset.
 */
export function getPageIndexFromScrollLeft(
  scrollLeft: number,
  viewportWidth: number,
  totalPages: number
): number {
  const safeTotal = Math.max(1, totalPages);
  if (safeTotal <= 1 || viewportWidth <= 0) return 0;
  const rawIndex = Math.round(Math.max(0, scrollLeft) / viewportWidth);
  return Math.max(0, Math.min(safeTotal - 1, rawIndex));
}

/**
 * Computes the exact horizontal scrollLeft target for a given carousel page index.
 */
export function getScrollLeftForPage(
  pageIndex: number,
  viewportWidth: number,
  totalPages: number
): number {
  const safeTotal = Math.max(1, totalPages);
  if (safeTotal <= 1 || viewportWidth <= 0) return 0;
  const clampedPage = Math.max(0, Math.min(safeTotal - 1, pageIndex));
  return Math.round(clampedPage * viewportWidth);
}

