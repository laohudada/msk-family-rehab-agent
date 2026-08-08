import React, { Component, type ReactNode } from 'react'

interface Props { children: ReactNode }
interface State { hasError: boolean; error: Error | null }

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <h2>出了点问题</h2>
          <p style={{ color: 'var(--muted)' }}>{this.state.error?.message || '未知错误'}</p>
          <button onClick={() => window.location.reload()} className="btn-primary">重新加载</button>
        </div>
      )
    }
    return this.props.children
  }
}
