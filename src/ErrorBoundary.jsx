import { Component } from 'react';
import { PixelLogo } from './ui/Pixel';

/** Shown instead of a blank page when a screen or slide fails to render. */
export class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="app">
        <main className="stage grid-bg" style={{ padding: '28px var(--pad-x) 32px' }}>
          <div className="screen">
            <PixelLogo size={56} />
            <h1 className="headline" style={{ marginTop: 24 }}>Something went<br />wrong.</h1>
            <p className="body" style={{ marginTop: 16, fontSize: 17 }}>
              This page broke while loading. Your data is fine. Start again to reload it.
            </p>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column' }}>
              <button type="button" className="cta" onClick={() => window.location.replace(window.location.pathname)}>
                <span>Start again</span><span className="px" style={{ fontSize: 20 }} aria-hidden="true">▸</span>
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }
}
