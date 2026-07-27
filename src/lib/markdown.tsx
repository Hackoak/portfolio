import { Fragment, type ReactNode } from "react";

/**
 * Tiny inline markdown renderer for **bold** and *emphasis*. Keeps the data
 * files plain-text-friendly while letting components render the result as
 * proper React nodes.
 */
export function renderInline(text: string): ReactNode {
  // Split on **bold** and *em* spans, keeping the delimiters.
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean);
  return (
    <>
      {tokens.map((tok, i) => {
        if (tok.startsWith("**") && tok.endsWith("**")) {
          return (
            <strong key={i} className="font-medium text-gray-1000">
              {tok.slice(2, -2)}
            </strong>
          );
        }
        if (tok.startsWith("*") && tok.endsWith("*")) {
          return (
            <em key={i} className="text-gray-800">
              {tok.slice(1, -1)}
            </em>
          );
        }
        return <Fragment key={i}>{tok}</Fragment>;
      })}
    </>
  );
}
