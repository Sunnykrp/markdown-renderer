import { markdownToClipboardHtml } from './exportHtml.jsx';
import { markdownToPlainText } from './exportPlainText.js';

export async function copyMarkdownRichly(markdown) {
  const html = markdownToClipboardHtml(markdown);
  const plainText = markdownToPlainText(markdown);

  if (typeof window !== 'undefined' && window.ClipboardItem && navigator.clipboard?.write) {
    const data = {
      'text/html': new Blob([html], { type: 'text/html' }),
      'text/plain': new Blob([plainText], { type: 'text/plain' }),
    };

    try {
      data['text/markdown'] = new Blob([markdown], { type: 'text/markdown' });
      await navigator.clipboard.write([new ClipboardItem(data)]);
      return;
    } catch {
      delete data['text/markdown'];
      await navigator.clipboard.write([new ClipboardItem(data)]);
      return;
    }
  }

  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(plainText);
    return;
  }

  throw new Error('Clipboard API is not available in this browser.');
}
