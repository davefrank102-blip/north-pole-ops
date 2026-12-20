import { Component, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { Header } from './components/Header';
import { ParentsBanner } from './components/ParentsBanner';
import { Scene } from './components/Scene';
import { ToastStack } from './components/Toasts';
import { STORAGE_KEY } from './lib/storage';
import { StoreProvider, useStore } from './store';
import { Dashboard } from './views/Dashboard';

type BoundaryState = { error: string | null };

class Boundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error: error.message || 'Unknown workshop glitch' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="boom">
        <h1>The workshop snowed in a glitch.</h1>
        <p>The workshop can reset this mission log.</p>
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            localStorage.removeItem(STORAGE_KEY);
            window.location.reload();
          }}
        >
          Start over
        </button>
      </div>
    );
  }
}

function Shell() {
  const { state, clearToasts } = useStore();
  const [parents, setParents] = useState(false);
  const taps = useRef<number[]>([]);

  useEffect(() => {
    document.title = `North Pole Operations Center — ${state.familyName}`;
  }, [state.familyName]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === 'p' && event.shiftKey && (event.altKey || event.ctrlKey)) {
        event.preventDefault();
        setParents(true);
      }
      if (event.key === 'Escape' && !document.querySelector('.modal-back, .line-color-popover')) {
        setParents(false);
        clearToasts();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [clearToasts]);

  const exitParents = () => {
    setParents(false);
    clearToasts();
  };

  const tapSeal = () => {
    const now = Date.now();
    const recent = taps.current.filter((time) => now - time <= 2500);
    recent.push(now);
    taps.current = recent;
    if (recent.length >= 5) {
      taps.current = [];
      setParents(true);
    }
  };

  return (
    <>
      <Scene snow={state.prefs.snow} />
      <div className="app">
        {parents ? <ParentsBanner onExit={exitParents} /> : null}
        <Header onSeal={tapSeal} />
        <main className="content">
          <Dashboard parents={parents} />
        </main>
      </div>
      <ToastStack />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Boundary>
        <Shell />
      </Boundary>
    </StoreProvider>
  );
}
