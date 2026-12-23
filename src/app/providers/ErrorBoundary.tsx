import { Component, type ErrorInfo, type ReactNode } from 'react';
import { WebGLFallback } from '@/components/shared/WebGLFallback';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('EarthLab scene/component boundary caught an error:', error, info);
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <WebGLFallback
            title="Visualization temporarily unavailable"
            description="The interactive 3D renderer encountered an unexpected error. Refresh the page or continue using the scientific readouts and guided explanations."
          />
        )
      );
    }
    return this.props.children;
  }
}
