import { useState } from 'react';
import { copyMarkdownRichly } from '../lib/clipboard.js';

export function CopyButton({ markdown, disabled }) {
  const [status, setStatus] = useState('idle'); // idle | copied | error

  async function handleCopy() {
    try {
      await copyMarkdownRichly(markdown);
      setStatus('copied');
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setTimeout(() => setStatus('idle'), 2000);
    }
  }

  const label = status === 'copied' ? 'Copied!' : status === 'error' ? 'Copy failed' : 'Copy';

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        disabled={disabled}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white
          transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:bg-slate-300
          dark:disabled:bg-slate-700"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M9 12.75V6.75A2.25 2.25 0 0 1 11.25 4.5h6A2.25 2.25 0 0 1 19.5 6.75v6a2.25 2.25 0 0 1-2.25 2.25h-6A2.25 2.25 0 0 1 9 12.75Z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M6.75 9.75H6A2.25 2.25 0 0 0 3.75 12v6A2.25 2.25 0 0 0 6 20.25h6A2.25 2.25 0 0 0 14.25 18v-.75"
          />
        </svg>
        {label}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {status === 'copied' ? 'Copied to clipboard' : status === 'error' ? 'Copy failed' : ''}
      </span>
    </div>
  );
}
