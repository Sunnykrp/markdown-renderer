import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

const components = {
  a: ({ children, node, ...rest }) => (
    <a target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
    </a>
  ),
  input: ({ node, ...rest }) => <input disabled {...rest} />,
  table: ({ children, node, ...rest }) => (
    <div className="overflow-x-auto">
      <table {...rest}>{children}</table>
    </div>
  ),
};

export function MarkdownPreview({ markdown }) {
  return (
    <article
      className="prose prose-slate max-w-none px-6 py-8 dark:prose-invert
        prose-headings:scroll-mt-4 prose-a:text-indigo-600 dark:prose-a:text-indigo-400
        prose-pre:bg-slate-900 prose-pre:text-slate-100 dark:prose-pre:bg-slate-950
        prose-img:rounded-lg prose-table:text-sm
        prose-blockquote:font-normal prose-blockquote:not-italic
        [&_blockquote_p:first-of-type::before]:content-none
        [&_blockquote_p:last-of-type::after]:content-none"
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={components}
      >
        {markdown}
      </ReactMarkdown>
    </article>
  );
}
