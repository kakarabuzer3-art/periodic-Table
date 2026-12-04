/**
 * v7: pure scroll helpers for the docked detail panel.
 *
 * The panel is its own scroll container (DetailContainer). When a new element is picked
 * from the table, the panel scroll position STAYS where it stopped — the new element's
 * properties show from that same position. These helpers make that rule testable.
 */

/**
 * Keep the previous scroll position, clamped to what the new content can hold.
 * Returns 0 when there is nothing to scroll (or the input is not a usable number).
 * Never resets to top on its own — callers pass the previous position in.
 */
export function resolvePanelScrollTop(previousTop: number, maxScrollTop: number): number {
  if (!Number.isFinite(previousTop) || previousTop <= 0) return 0
  if (!Number.isFinite(maxScrollTop) || maxScrollTop <= 0) return 0
  return Math.min(previousTop, maxScrollTop)
}

/**
 * Panel-scoped jump math: the scrollTop that puts `target` `offset` px below the top
 * of the scroll container. Uses rects (not offsetTop), so it works whatever the DOM
 * nesting is. Never negative.
 */
export function sectionScrollTop(
  containerRectTop: number,
  targetRectTop: number,
  currentScrollTop: number,
  offset = 8,
): number {
  return Math.max(0, currentScrollTop + (targetRectTop - containerRectTop) - offset)
}
