import { useState } from 'react';
import { CODE_EXAMPLES } from '../data/docs';

export function CodeTabs() {
  const [activeId, setActiveId] = useState(CODE_EXAMPLES[0]!.id);
  const [copied, setCopied] = useState(false);

  const current = CODE_EXAMPLES.find((c) => c.id === activeId) ?? CODE_EXAMPLES[0]!;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard fallback unavailable
    }
  };

  return (
    <div className="pg-code-shell">
      <div className="pg-code-bar">
        <div className="pg-code-tabs" role="tablist" aria-label="Quick start code examples">
          {CODE_EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              role="tab"
              aria-selected={activeId === ex.id}
              className={`pg-code-tab ${activeId === ex.id ? 'is-active' : ''}`}
              onClick={() => {
                setActiveId(ex.id);
                setCopied(false);
              }}
            >
              {ex.label}
            </button>
          ))}
        </div>
        <div className="pg-code-meta">
          <span className="pg-code-file">{current.filename}</span>
          <button type="button" className="pg-copy-btn" onClick={() => void handleCopy()}>
            {copied ? 'Copied ✓' : 'Copy'}
          </button>
        </div>
      </div>
      <pre className="pg-code-pre">
        <code>{current.code}</code>
      </pre>
    </div>
  );
}
