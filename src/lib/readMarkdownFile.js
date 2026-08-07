import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE } from './constants.js';

export function readMarkdownFile(file) {
  return new Promise((resolve, reject) => {
    const name = file.name.toLowerCase();
    const hasAcceptedExtension = ACCEPTED_EXTENSIONS.some((ext) => name.endsWith(ext));
    if (!hasAcceptedExtension) {
      reject(new Error(`"${file.name}" isn't a markdown file (expected .md or .markdown).`));
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      reject(new Error(`"${file.name}" is too large (max ${MAX_FILE_SIZE / (1024 * 1024)}MB).`));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => resolve({ name: file.name, content: String(reader.result ?? '') });
    reader.onerror = () => reject(new Error(`Couldn't read "${file.name}".`));
    reader.readAsText(file);
  });
}
