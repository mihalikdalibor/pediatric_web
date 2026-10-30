import { Component, type ReactNode } from "react";

/** Záchranná obrazovka — web nikdy nespadne do prázdnej stránky. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error("Neočakávaná chyba aplikácie:", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen grid place-items-center bg-cream px-6 text-center">
          <div>
            <p className="text-5xl mb-4">🩹</p>
            <h1 className="font-heading font-extrabold text-ink text-2xl mb-2">
              Niečo sa pokazilo
            </h1>
            <p className="text-ink-light text-sm max-w-md mx-auto mb-6">
              Ospravedlňujeme sa, nastala neočakávaná chyba. Skúste stránku načítať znova.
            </p>
            <button onClick={() => window.location.reload()} className="btn btn-brand px-6 py-3 text-sm">
              Načítať znova
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
