import { describe, expect, it } from 'vitest'
import {
  MAX_ZOOM,
  MIN_ZOOM,
  isSideways,
  nextRotateDeg,
  rotatableWrapperHeight,
  rotatedBoxSize,
  zoomIn,
  zoomOut,
} from './rotateZoom.ts'

describe('rotate / zoom geometry — v4.1 fix for the 90° cover-up', () => {
  it('rotate cycles 0 -> 90 -> 180 -> 270 -> 0', () => {
    expect(nextRotateDeg(0)).toBe(90)
    expect(nextRotateDeg(90)).toBe(180)
    expect(nextRotateDeg(180)).toBe(270)
    expect(nextRotateDeg(270)).toBe(0)
  })

  it('zoom steps 0.25x and stops at 0.5x and 2x', () => {
    expect(zoomIn(1)).toBe(1.25)
    expect(zoomOut(1)).toBe(0.75)
    expect(zoomIn(MAX_ZOOM)).toBe(MAX_ZOOM)
    expect(zoomOut(MIN_ZOOM)).toBe(MIN_ZOOM)
  })

  it('only 90 and 270 are sideways', () => {
    expect(isSideways(0)).toBe(false)
    expect(isSideways(90)).toBe(true)
    expect(isSideways(180)).toBe(false)
    expect(isSideways(270)).toBe(true)
  })

  it('at 0 degrees the visual size is layout size times zoom', () => {
    // A table 1000 wide, 400 tall, at 1x: visual 1000 x 400.
    expect(rotatedBoxSize(1000, 400, 0, 1)).toEqual({ width: 1000, height: 400, sideways: false })
    // At 2x zoom the visual size doubles.
    expect(rotatedBoxSize(500, 200, 0, 2)).toEqual({ width: 1000, height: 400, sideways: false })
  })

  it('at 90 degrees width and height swap — the v4 bug, measured', () => {
    // The v4 live test: a ~1000-wide, ~400-tall table rotated 90°.
    // Its picture becomes 400 wide and 1000 tall. v4 reserved only
    // the old 400 px height, so ~300 px painted over the controls.
    expect(rotatedBoxSize(1000, 400, 90, 1)).toEqual({ width: 400, height: 1000, sideways: true })
    expect(rotatedBoxSize(1000, 400, 270, 1)).toEqual({ width: 400, height: 1000, sideways: true })
    // 180 degrees keeps the same visual size as 0 degrees.
    expect(rotatedBoxSize(1000, 400, 180, 1)).toEqual({ width: 1000, height: 400, sideways: false })
  })

  it('the wrapper reserves the rotated height, never the old height', () => {
    // Container 1000 wide, content 400 tall at 1x.
    // Not rotated: wrapper is 400 tall. Rotated 90°: wrapper is
    // 1000 tall — the full rotated picture fits inside it, so the
    // controls above it are never covered.
    expect(rotatableWrapperHeight(1000, 400, 0, 1)).toBe(400)
    expect(rotatableWrapperHeight(1000, 400, 90, 1)).toBe(1000)
    expect(rotatableWrapperHeight(1000, 400, 270, 1)).toBe(1000)
    expect(rotatableWrapperHeight(1000, 400, 180, 1)).toBe(400)
    // Zoomed 2x, not rotated: 400 x 2 = 800 tall.
    expect(rotatableWrapperHeight(1000, 400, 0, 2)).toBe(800)
    // Zoomed 2x, rotated 90°: visual height is the container width,
    // because the inner width is 100/zoom % and scale brings it back.
    expect(rotatableWrapperHeight(1000, 400, 90, 2)).toBe(1000)
  })
})
