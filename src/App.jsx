import { useCallback, useEffect, useState } from 'react';
import { Toolbar } from './components/Toolbar.jsx';
import { FileDropzone } from './components/FileDropzone.jsx';
import { MarkdownPreview } from './components/MarkdownPreview.jsx';
import { ErrorBoundary } from './components/ErrorBoundary.jsx';
import { readMarkdownFile } from './lib/readMarkdownFile.js';
import sampleMarkdown from './samples/open_test_case.md?raw';

function usePrefersDark() {
  const [isDark, setIsDark] = useState(
    () => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false,
  );

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  return [isDark, setIsDark];
}

export default function App() {
  const [file, setFile] = useState(null); // { name, content }
  const [error, setError] = useState(null);
  const [isDark, setIsDark] = usePrefersDark();

  const loadFile = useCallback(async (rawFile) => {
    setError(null);
    try {
      const loaded = await readMarkdownFile(rawFile);
      setFile(loaded);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadSample = useCallback(() => {
    setError(null);
    setFile({ name: 'open_test_case.md (sample)', content: sampleMarkdown });
  }, []);

  const clear = useCallback(() => {
    setFile(null);
    setError(null);
  }, []);

  return (
    <div className="flex min-h-screen flex-col">
      <Toolbar
        fileName={file?.name}
        markdown={file?.content ?? ''}
        onClear={clear}
        isDark={isDark}
        onToggleDark={() => setIsDark((v) => !v)}
      />

      <main
        className={`mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8 sm:px-6 ${
          file ? '' : 'justify-center'
        }`}
      >
        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
          >
            {error}
          </div>
        )}

        {!file ? (
          <FileDropzone onFile={loadFile} onLoadSample={loadSample} />
        ) : (
          <ErrorBoundary onReset={clear}>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <MarkdownPreview markdown={file.content} />
            </div>
          </ErrorBoundary>
        )}
      </main>

      <footer className="px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-600">
        Renders locally in your browser &middot; no files are uploaded anywhere.
      </footer>
    </div>
  );
}
