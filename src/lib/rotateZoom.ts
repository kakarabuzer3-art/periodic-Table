/**
 * Reaction Lab v4.1 — pure rotate / zoom geometry (no JSX, no React).
 *
 * Why this file exists: v4 rotated the picker and the scale with a plain
 * CSS `transform: rotate(...) scale(...)` on a div in normal flow
 * (`rotateZoomStyle`, kept below in RotateZoom.tsx for compatibility).
 * A CSS transform does NOT change the element's layout box: at 90° a
 * wide table (about 1000 px wide, about 400 px tall) still occupies its
 * old box, and its painted picture sticks out roughly (1000 − 400) / 2
 * px above and below it — straight over the Rotate / Reset buttons
 * above it. The buttons were painted underneath the rotated table, so
 * they could not be clicked, and the only recovery was a page reload.
 * Live test 2026-12-03 20:18–20:20 PKT caught exactly that.
 *
 * The fix (in RotateZoom.tsx `RotatableView`) measures the content's
 * real layout size, then reserves a wrapper exactly as tall as the
 * *rotated* picture will be, and centres the rotated content inside
 * that wrapper. These pure helpers are the geometry for that wrapper,
 * so they can be unit-tested without a browser:
 *
 * - Layout size: the inner element is `width: 100 / zoom %` of its
 *   container, so its layout width is `containerWidth / zoom` and its
 *   layout height is whatever its content needs at that width.
 * - Visual size after `rotate(deg) scale(zoom)`:
 *   - 0° / 180°: visual width = layoutWidth × zoom (= container width),
 *     visual height = layoutHeight × zoom.
 *   - 90° / 270°: the two swap — visual width = layoutHeight × zoom,
 *     visual height = layoutWidth × zoom (= container width).
 * - So the wrapper must be `containerWidth` tall when sideways, and
 *   `layoutHeight × zoom` tall otherwise. The wrapper is always
 *   `containerWidth` wide; a sideways picture is narrower than that
 *   and is centred, which is fine.
 *
 * At 90° / 270° the text is sideways — that is what rotating means,
 * and no wrapper can fix it. The UI says so plainly next to Reset,
 * and Reset is always reachable (see RotatableView).
 */

export const MIN_ZOOM = 0.5
export const MAX_ZOOM = 2
export const ZOOM_STEP = 0.25

export function nextRotateDeg(deg: number): number {
  return (deg + 90) % 360
}

export function zoomIn(zoom: number): number {
  return Math.min(MAX_ZOOM, Math.round((zoom + ZOOM_STEP) * 100) / 100)
}

export function zoomOut(zoom: number): number {
  return Math.max(MIN_ZOOM, Math.round((zoom - ZOOM_STEP) * 100) / 100)
}

/** True for 90° and 270° — the view is tall instead of wide. */
export function isSideways(rotateDeg: number): boolean {
  return (((rotateDeg % 180) + 180) % 180) !== 0
}

/**
 * Visual (painted) size of a layout box after rotate + scale.
 * `layoutWidth` / `layoutHeight` are the element's untransformed size.
 */
export function rotatedBoxSize(
  layoutWidth: number,
  layoutHeight: number,
  rotateDeg: number,
  zoom: number,
): { width: number; height: number; sideways: boolean } {
  const sideways = isSideways(rotateDeg)
  return {
    width: sideways ? layoutHeight * zoom : layoutWidth * zoom,
    height: sideways ? layoutWidth * zoom : layoutHeight * zoom,
    sideways,
  }
}

/**
 * Height the RotatableView wrapper must reserve so the rotated picture
 * never paints outside it (and never over the controls above it).
 * `containerWidth` is the wrapper's width; `layoutHeight` is the
 * content's untransformed height at `width: 100 / zoom %`.
 */
export function rotatableWrapperHeight(
  containerWidth: number,
  layoutHeight: number,
  rotateDeg: number,
  zoom: number,
): number {
  return isSideways(rotateDeg) ? containerWidth : layoutHeight * zoom
}
