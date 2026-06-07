import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}
interface State {
  error?: Error;
}

/**
 * Catches render errors in a protocol view so a single bad view shows a
 * readable message instead of blanking the whole page. Reset it by changing
 * its `key` (we key it on the active protocol in App).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = {};

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/5 p-6 text-sm text-rose-200">
          <p className="font-semibold">This view hit an error.</p>
          <p className="mt-1 font-mono text-xs text-rose-300/80">{this.state.error.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
