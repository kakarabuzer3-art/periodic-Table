import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  fallback: ReactNode
  children: ReactNode
  /** Resets caught error state when switching elements or retrying. */
  resetKey: string
}

interface State {
  hasError: boolean
  failedKey: string | null
}

/**
 * Isolates WebGL / Three.js initialization errors so they never crash the element inspector.
 */
export class AtomErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, failedKey: null }

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true }
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (state.hasError && state.failedKey === null) {
      return { failedKey: props.resetKey }
    }
    if (state.hasError && state.failedKey !== props.resetKey) {
      return { hasError: false, failedKey: null }
    }
    return null
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Handled gracefully by rendering the accessible 2D schematic fallback.
  }

  render(): ReactNode {
    if (this.state.hasError) return this.props.fallback
    return this.props.children
  }
}
