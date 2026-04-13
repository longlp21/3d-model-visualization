import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Custom fallback; receives the error so it can display it */
  fallback?: (error: Error | null) => ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[ErrorBoundary] caught:', error.message, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error);
      }
      return (
        <div className="flex items-center justify-center w-full h-full">
          <p className="text-red-400 text-sm">{this.state.error?.message ?? 'Unknown error'}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
