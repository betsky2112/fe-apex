'use client';

import React, { useMemo } from 'react';
import katex from 'katex';

interface MathRendererProps {
  content: string;
  className?: string;
}

/**
 * Parses mixed HTML/text containing LaTeX notations:
 * - Block math: $$...$$
 * - Inline math: $...$
 * - Preserves regular HTML tags (like <p>, <em>, <strong>)
 */
export const MathRenderer: React.FC<MathRendererProps> = ({ content, className = '' }) => {
  const renderedHtml = useMemo(() => {
    if (!content) return '';

    // First replace block math: $$...$$
    let parsed = content.replace(/\$\$([\s\S]+?)\$\$/g, (_, math) => {
      try {
        return katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
        });
      } catch (err) {
        return `<span class="text-red-400">[Math Error: ${math}]</span>`;
      }
    });

    // Next replace inline math: $...$ (ensuring not matched with money signs like $10)
    parsed = parsed.replace(/(?<!\\)\$([^\$\n\r]+?)\$/g, (_, math) => {
      try {
        return katex.renderToString(math.trim(), {
          displayMode: false,
          throwOnError: false,
        });
      } catch (err) {
        return `<span class="text-red-400">[Math Error: ${math}]</span>`;
      }
    });

    return parsed;
  }, [content]);

  return (
    <div
      className={`prose prose-invert max-w-none text-slate-200 leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};
