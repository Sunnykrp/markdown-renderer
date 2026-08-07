import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';

const parser = unified().use(remarkParse).use(remarkGfm);

function indent(text, prefix) {
  return text
    .split('\n')
    .map((line) => (line.length ? prefix + line : line))
    .join('\n');
}

function inlineText(node) {
  if (!node.children) return node.value || '';
  return node.children.map(inlineText).join('');
}

function renderInline(node) {
  switch (node.type) {
    case 'text':
      return node.value;
    case 'inlineCode':
      return node.value;
    case 'break':
      return '\n';
    case 'link': {
      const text = inlineText(node);
      return text && text !== node.url ? `${text} (${node.url})` : node.url;
    }
    case 'image':
      return node.alt ? `[${node.alt}]` : '[image]';
    case 'strong':
    case 'emphasis':
    case 'delete':
      return (node.children || []).map(renderInline).join('');
    default:
      return (node.children || []).map(renderInline).join('');
  }
}

function renderTable(node) {
  const rows = node.children.map((row) =>
    row.children.map((cell) => (cell.children || []).map(renderInline).join('').trim()),
  );
  const colCount = Math.max(0, ...rows.map((r) => r.length));
  const widths = Array.from({ length: colCount }, (_, i) =>
    Math.max(3, ...rows.map((r) => (r[i] || '').length)),
  );
  const formatRow = (row) =>
    '| ' + widths.map((w, i) => (row[i] || '').padEnd(w)).join(' | ') + ' |';

  const lines = [];
  if (rows.length) {
    lines.push(formatRow(rows[0]));
    lines.push('| ' + widths.map((w) => '-'.repeat(w)).join(' | ') + ' |');
    for (const row of rows.slice(1)) lines.push(formatRow(row));
  }
  return lines.join('\n');
}

function renderList(node, depth) {
  const lines = [];
  node.children.forEach((item, i) => {
    const marker = node.ordered ? `${(node.start ?? 1) + i}. ` : '- ';
    const checkbox = typeof item.checked === 'boolean' ? (item.checked ? '[x] ' : '[ ] ') : '';
    const bodyBlocks = item.children.map((child) => renderBlock(child, depth + 1));
    const [firstBlock, ...restBlocks] = bodyBlocks;
    const prefix = '  '.repeat(depth) + marker + checkbox;
    const firstLine = (firstBlock || '').replace(/^\s+/, '');
    lines.push(prefix + firstLine);
    for (const block of restBlocks) {
      lines.push(indent(block, '  '.repeat(depth + 1)));
    }
  });
  return lines.join('\n');
}

function renderBlock(node, depth = 0) {
  switch (node.type) {
    case 'heading':
      return (node.children || []).map(renderInline).join('');
    case 'paragraph':
      return (node.children || []).map(renderInline).join('');
    case 'blockquote':
      return node.children
        .map((child) => renderBlock(child, depth))
        .join('\n\n')
        .split('\n')
        .map((line) => `> ${line}`.trimEnd())
        .join('\n');
    case 'list':
      return renderList(node, depth);
    case 'code':
      return node.value;
    case 'table':
      return renderTable(node);
    case 'thematicBreak':
      return '---';
    case 'html':
      return '';
    default:
      if (node.children) {
        return node.children.map((child) => renderBlock(child, depth)).join('\n\n');
      }
      return node.value || '';
  }
}

export function markdownToPlainText(markdown) {
  const tree = parser.parse(markdown);
  const blocks = (tree.children || [])
    .map((child) => renderBlock(child, 0))
    .filter((block) => block.length > 0);
  return blocks.join('\n\n').trim() + '\n';
}
