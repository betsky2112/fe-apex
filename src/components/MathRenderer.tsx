'use client';

import React, { useMemo } from 'react';
import katex from 'katex';
import DOMPurify from 'dompurify';

interface MathRendererProps {
  content: string;
  className?: string;
}

/**
 * Parses mixed HTML/text containing LaTeX notations and sanitizes output against XSS:
 * - Block math: $$...$$
 * - Inline math: $...$
 * - Preserves safe HTML and KaTeX/MathML markup while stripping scripts/handlers
 */
export const MathRenderer: React.FC<MathRendererProps> = ({ content, className = '' }) => {
  const renderedHtml = useMemo(() => {
    if (!content) return '';

    // First replace block math: $$...$$
    let parsed = content.replace(/\$\$([\s\S]+?)\$\$/g, (_, math: string) => {
      try {
        return katex.renderToString(math.trim(), {
          displayMode: true,
          throwOnError: false,
        });
      } catch {
        return '<span class="text-red-400">[Math Error]</span>';
      }
    });

    // Next replace inline math: $...$ (ensuring not matched with escaped \$)
    parsed = parsed.replace(/(?<!\\)\$([^\$\n\r]+?)\$/g, (_, math: string) => {
      try {
        return katex.renderToString(math.trim(), {
          displayMode: false,
          throwOnError: false,
        });
      } catch {
        return '<span class="text-red-400">[Math Error]</span>';
      }
    });

    if (typeof window !== 'undefined' && typeof DOMPurify?.sanitize === 'function') {
      return DOMPurify.sanitize(parsed, {
        USE_PROFILES: { html: true, mathMl: true, svg: true },
        ADD_ATTR: ['style', 'aria-hidden', 'xmlns', 'focusable'],
        FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'],
        FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover', 'onfocus'],
      });
    }

    // SSR fallback strip for script/event attributes before client hydration
    return parsed
      .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
      .replace(/\son\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }, [content]);

  return (
    <div
      className={`prose max-w-none text-[#393E46] leading-relaxed ${className}`}
      dangerouslySetInnerHTML={{ __html: renderedHtml }}
    />
  );
};
