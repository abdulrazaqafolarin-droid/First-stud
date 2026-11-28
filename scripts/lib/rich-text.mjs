/**
 * Flatten a rich-text node tree (paragraph / text / inlineMath / …) to a
 * single string, keeping LaTeX so it can be re-rendered by KaTeX.
 *
 * e.g. { type:'text', value:'Solve ' } + { type:'inlineMath', value:'\\cos x' }
 *   → "Solve $\\cos x$"
 */

/**
 * @param {any} node
 * @param {{inline?: boolean}} [opts]
 * @returns {string}
 */
export function richToText(node, opts = {}) {
  const inline = opts.inline ?? false;
  if (node == null) return '';
  if (typeof node === 'string') return node;

  if (Array.isArray(node)) {
    return node.map((n) => richToText(n, { inline })).join('');
  }

  if (typeof node === 'object') {
    switch (node.type) {
      case 'text':
        return node.value ?? '';
      case 'inlineMath':
        return `$${node.value ?? ''}$`;
      case 'math':
      case 'blockMath':
        return `\n$$${node.value ?? ''}$$\n`;
      case 'hardBreak':
        return '\n';
      case 'paragraph': {
        const inner = (node.children ?? [])
          .map((c) => richToText(c, { inline: true }))
          .join('');
        return inline ? inner : `${inner}\n`;
      }
      case 'heading': {
        const inner = (node.children ?? [])
          .map((c) => richToText(c, { inline: true }))
          .join('');
        return `${'#'.repeat(node.level ?? 2)} ${inner}\n`;
      }
      case 'list': {
        return (
          (node.children ?? [])
            .map((c, i) => `${i + 1}. ${richToText(c, { inline: true })}`)
            .join('\n') + '\n'
        );
      }
      case 'image':
        return `![${node.alt ?? ''}](${node.src ?? ''})`;
      case 'codeBlock':
        return `\n\`\`\`\n${node.value ?? ''}\n\`\`\`\n`;
      case 'blockquote':
        return (
          (node.children ?? [])
            .map((c) => richToText(c, { inline: true }))
            .join('\n')
            .split('\n')
            .map((l) => `> ${l}`)
            .join('\n') + '\n'
        );
      default: {
        // Unknown wrapper — recurse into children / value.
        if (node.children) return node.children.map((c) => richToText(c, { inline })).join('');
        if (node.value !== undefined) return String(node.value);
        if (node.content) return richToText(node.content, { inline });
        return '';
      }
    }
  }
  return String(node);
}

/** Trim + collapse stray whitespace produced by block children. */
export function tidy(s) {
  return String(s)
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
