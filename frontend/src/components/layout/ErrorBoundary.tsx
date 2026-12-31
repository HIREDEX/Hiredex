import { Component, type ErrorInfo, type ReactNode } from 'react';
import ServerError from '@/pages/public/ServerError';

interface ErrorBoundaryProps {
  children?: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // In production this is where we'd report to an error-tracking service
    // once the ASP.NET Core backend (and a logging endpoint) exist.
    console.error('HIREDEX render error:', error, info);
  }

  override render() {
    if (this.state.hasError) {
      return <ServerError onRetry={() => this.setState({ hasError: false })} />;
    }
    return this.props.children;
  }
}
