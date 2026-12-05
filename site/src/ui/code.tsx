import { useEffect, useRef, useState } from "react";
import { highlight } from "sugar-high";

import { useT } from "../i18n";

export function Code({ children, plain = false }: { children: string; plain?: boolean }) {
  const T = useT();
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  const source = children.trim();
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      // Only a secure page may write to the clipboard.
      await navigator.clipboard.writeText(source);
    } catch {
      return;
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 1200);
  };
  return (
    // Code reads left to right, on a page in any language.
    <div className="code" dir="ltr">
      <button type="button" className="code-copy" aria-label={T("Copy code")} onClick={() => void copy()}>
        {T(copied ? "Copied" : "Copy")}
      </button>
      <pre>{plain ? <code>{source}</code> : <code dangerouslySetInnerHTML={{ __html: highlight(source) }} />}</pre>
    </div>
  );
}
