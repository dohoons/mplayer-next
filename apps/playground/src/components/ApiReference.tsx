import { useState } from 'react';
import {
  API_EVENTS,
  API_METHODS,
  API_OPTIONS,
  CSS_TOKENS,
  KEYBOARD_SHORTCUTS,
  type ApiRow,
} from '../data/docs';

type TabKey = 'options' | 'methods' | 'events' | 'tokens' | 'shortcuts';

const TABS: Array<{ id: TabKey; label: string; count: number }> = [
  { id: 'options', label: 'Options', count: API_OPTIONS.length },
  { id: 'methods', label: 'Methods', count: API_METHODS.length },
  { id: 'events', label: 'Events', count: API_EVENTS.length },
  { id: 'tokens', label: 'CSS Tokens', count: CSS_TOKENS.length },
  { id: 'shortcuts', label: 'Shortcuts', count: KEYBOARD_SHORTCUTS.length },
];

function renderRows(rows: ApiRow[], col3Label: string) {
  return (
    <div className="pg-table-wrap">
      <table className="pg-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>{col3Label}</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <td>
                <code className="pg-code-inline">{row.name}</code>
              </td>
              <td className="pg-td-mono">{row.type}</td>
              <td className="pg-td-mono pg-td-accent">{row.defaultOrSignature}</td>
              <td>{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ApiReference() {
  const [tab, setTab] = useState<TabKey>('options');

  return (
    <div className="pg-api-box">
      <div className="pg-api-tabs" role="tablist" aria-label="API Reference sections">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`pg-api-tab ${tab === t.id ? 'is-active' : ''}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
            <span className="pg-tab-count">{t.count}</span>
          </button>
        ))}
      </div>

      {tab === 'options' && renderRows(API_OPTIONS, 'Default')}
      {tab === 'methods' && renderRows(API_METHODS, 'Returns')}
      {tab === 'events' && renderRows(API_EVENTS, 'Payload')}
      {tab === 'tokens' && renderRows(CSS_TOKENS, 'Default')}
      {tab === 'shortcuts' && (
        <div className="pg-shortcuts-grid">
          {KEYBOARD_SHORTCUTS.map((sc) => (
            <div key={sc.keys} className="pg-shortcut-card">
              <kbd>{sc.keys}</kbd>
              <span>{sc.action}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
