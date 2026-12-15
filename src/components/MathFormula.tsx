import { useMemo } from 'react';
import katex from 'katex';

interface MathFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function MathFormula({ latex, display = false, className }: MathFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: 'ignore',
      });
    } catch {
      return '';
    }
  }, [latex, display]);

  if (!html) {
    return <code className={className}>{latex}</code>;
  }

  if (display) {
    return (
      <div
        className={className ? `math-block ${className}` : 'math-block'}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={className ? `math-inline ${className}` : 'math-inline'}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
