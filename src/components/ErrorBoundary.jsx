import { Component } from 'react';

export class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('Markdown render failed:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
          <p className="font-medium">This file couldn't be rendered.</p>
          <p className="mt-1 text-red-700 dark:text-red-300">
            It may contain markdown the previewer doesn't know how to display. Try another file.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ error: null });
              this.props.onReset?.();
            }}
            className="mt-3 cursor-pointer rounded-md border border-red-300 px-3 py-1.5 font-medium hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/40"
          >
            Dismiss
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
