import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';
import Button from '../ui/Button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-8">
          <div className="max-w-md w-full bg-md-surface-container rounded-[32px] p-8 text-center shadow-xl border border-md-error/10 animate-scaleIn">
            <div className="w-20 h-20 bg-md-error/10 rounded-3xl flex items-center justify-center text-md-error mx-auto mb-6">
              <AlertCircle size={40} />
            </div>
            
            <h2 className="text-2xl font-bold text-md-on-background mb-3 tracking-tight">
              Something went wrong
            </h2>
            
            <p className="text-md-on-surface-variant mb-8 text-sm leading-relaxed">
              We encountered an unexpected error. Don't worry, your data is safe. 
              {this.state.error && (
                <span className="block mt-4 p-3 bg-black/5 rounded-xl text-xs font-mono break-all text-md-error">
                  {this.state.error.message}
                </span>
              )}
            </p>

            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-2"
              >
                <RefreshCw size={18} />
                Try Again
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => window.location.href = '/'}
                className="w-full flex items-center justify-center gap-2"
              >
                <Home size={18} />
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
