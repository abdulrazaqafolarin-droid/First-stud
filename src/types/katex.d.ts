declare module 'katex' {
  interface RenderOptions {
    displayMode?: boolean;
    throwOnError?: boolean;
    strict?: boolean | 'ignore' | 'warn' | 'error';
    output?: 'html' | 'mathml' | 'htmlAndMathml';
    trust?: boolean;
    maxSize?: number;
    maxExpand?: number;
  }
  export function renderToString(latex: string, options?: RenderOptions): string;
  const katex: { renderToString: typeof renderToString };
  export default katex;
}
