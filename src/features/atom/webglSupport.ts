export interface WebGLCapabilities {
  supported: boolean
  isSoftwareGl: boolean
}

let cached: WebGLCapabilities | null = null

function isFallbackForcedByQuery(): boolean {
  if (typeof window === 'undefined') return false
  if (!import.meta.env.DEV && import.meta.env.MODE !== 'test') return false
  try {
    return new URLSearchParams(window.location.search).get('webgl') === 'off'
  } catch {
    return false
  }
}

/**
 * Probes WebGL 2 availability (required by Three.js r163+) and detects software renderers
 * (SwiftShader, llvmpipe, WARP) via WEBGL_debug_renderer_info so we can cap DPR/antialiasing
 * without changing scene geometry, counts, or UI layout.
 *
 * Immediately releases the probe context via WEBGL_lose_context to avoid leaking GPU contexts.
 */
export function detectWebGL2(): WebGLCapabilities {
  if (isFallbackForcedByQuery()) {
    return { supported: false, isSoftwareGl: true }
  }
  if (cached) return cached
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true }
  }

  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2', { powerPreference: 'high-performance' })
    if (!gl) {
      cached = { supported: false, isSoftwareGl: true }
      return cached
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER
    const rendererStr = String(gl.getParameter(param) ?? '')
    gl.getExtension('WEBGL_lose_context')?.loseContext()

    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr)
    cached = { supported: true, isSoftwareGl }
    return cached
  } catch {
    cached = { supported: false, isSoftwareGl: true }
    return cached
  }
}

/** Reset probe cache (for unit tests only). */
export function resetWebGL2Cache(): void {
  cached = null
}
