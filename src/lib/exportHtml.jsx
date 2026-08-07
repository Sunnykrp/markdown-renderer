import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const FONT = 'font-family: Arial, Helvetica, sans-serif;';

const heading = (size) => ({ children, node, ...rest }) => (
  <strong
    style={{
      display: 'block',
      fontSize: size,
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontWeight: 700,
      margin: '18px 0 8px',
      color: '#111111',
    }}
    {...rest}
  >
    {children}
  </strong>
);

const components = {
  h1: heading('26px'),
  h2: heading('22px'),
  h3: heading('19px'),
  h4: heading('16px'),
  h5: heading('14px'),
  h6: heading('13px'),
  p: ({ children, node, ...rest }) => (
    <p style={{ margin: '0 0 12px', lineHeight: 1.55, color: '#1a1a1a' }} {...rest}>
      {children}
    </p>
  ),
  a: ({ children, href, node, ...rest }) => (
    <a href={href} style={{ color: '#1155cc', textDecoration: 'underline' }} {...rest}>
      {children}
    </a>
  ),
  strong: ({ children, node, ...rest }) => (
    <strong style={{ fontWeight: 700 }} {...rest}>
      {children}
    </strong>
  ),
  em: ({ children, node, ...rest }) => (
    <em style={{ fontStyle: 'italic' }} {...rest}>
      {children}
    </em>
  ),
  del: ({ children, node, ...rest }) => (
    <del style={{ textDecoration: 'line-through' }} {...rest}>
      {children}
    </del>
  ),
  blockquote: ({ children, node, ...rest }) => (
    <blockquote
      style={{
        margin: '0 0 12px',
        padding: '4px 14px',
        borderLeft: '3px solid #cccccc',
        color: '#555555',
      }}
      {...rest}
    >
      {children}
    </blockquote>
  ),
  ul: ({ children, node, ...rest }) => (
    <ul style={{ margin: '0 0 12px', paddingLeft: '28px' }} {...rest}>
      {children}
    </ul>
  ),
  ol: ({ children, node, ...rest }) => (
    <ol style={{ margin: '0 0 12px', paddingLeft: '28px' }} {...rest}>
      {children}
    </ol>
  ),
  li: ({ children, node, ...rest }) => (
    <li style={{ margin: '0 0 4px', lineHeight: 1.5 }} {...rest}>
      {children}
    </li>
  ),
  hr: ({ node, ...rest }) => (
    <hr style={{ border: 'none', borderTop: '1px solid #cccccc', margin: '18px 0' }} {...rest} />
  ),
  table: ({ children, node, ...rest }) => (
    <table style={{ borderCollapse: 'collapse', margin: '0 0 12px', width: '100%' }} {...rest}>
      {children}
    </table>
  ),
  th: ({ children, node, style, ...rest }) => (
    <th
      style={{
        border: '1px solid #cccccc',
        padding: '6px 10px',
        background: '#f2f2f2',
        fontWeight: 700,
        textAlign: 'left',
        ...style,
      }}
      {...rest}
    >
      {children}
    </th>
  ),
  td: ({ children, node, style, ...rest }) => (
    <td style={{ border: '1px solid #cccccc', padding: '6px 10px', ...style }} {...rest}>
      {children}
    </td>
  ),
  pre: ({ children, node, ...rest }) => (
    <pre
      style={{
        background: '#f4f4f4',
        border: '1px solid #dddddd',
        borderRadius: '4px',
        padding: '10px 12px',
        overflowX: 'auto',
        margin: '0 0 12px',
        fontFamily: '"Courier New", Consolas, monospace',
        fontSize: '13px',
        lineHeight: 1.45,
        whiteSpace: 'pre',
      }}
      {...rest}
    >
      {children}
    </pre>
  ),
  code: ({ children, node, className, ...rest }) => {
    const isBlock = Boolean(className) || String(children).includes('\n');
    if (isBlock) {
      return (
        <code style={{ fontFamily: '"Courier New", Consolas, monospace' }} {...rest}>
          {children}
        </code>
      );
    }
    return (
      <code
        style={{
          fontFamily: '"Courier New", Consolas, monospace',
          background: '#f0f0f0',
          padding: '1px 5px',
          borderRadius: '3px',
          fontSize: '0.9em',
        }}
        {...rest}
      >
        {children}
      </code>
    );
  },
  input: ({ node, ...rest }) => <input disabled {...rest} style={{ marginRight: '6px' }} />,
};

export function markdownToClipboardHtml(markdown) {
  const body = renderToStaticMarkup(
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {markdown}
    </ReactMarkdown>,
  );
  return `<div style="${FONT} font-size: 15px; color: #1a1a1a;">${body}</div>`;
}
