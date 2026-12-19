import { useEffect, useMemo, useRef, useState } from 'react';
import {
  DOC_GROUPS,
  DOC_PAGES,
  getAdjacentDocPages,
  getDocPage,
  type DocBlock,
} from '../data/docs-pages';
import { TopNav } from './TopNav';

interface DocsShellProps {
  slug: string;
  onNavigateLanding: (anchor?: string) => void;
  onNavigateDoc: (slug: string) => void;
}

function CopyableCodeBlock({
  filename,
  lang,
  code,
}: {
  filename?: string;
  lang?: string;
  code: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="cg-doc-code">
      <div className="cg-doc-code-bar">
        <span className="cg-doc-code-file">
          {filename ?? lang ?? 'code'}
        </span>
        <button type="button" className="cg-doc-copy-btn" onClick={() => void handleCopy()}>
          {copied ? 'Copied ✓' : 'Copy'}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function DocBlockView({ block }: { block: DocBlock }) {
  switch (block.type) {
    case 'paragraph':
      return <p className="cg-doc-p">{block.text}</p>;
    case 'callout':
      return (
        <div className={`cg-doc-callout is-${block.tone}`}>
          <strong>{block.title}</strong>
          <p>{block.text}</p>
        </div>
      );
    case 'code':
      return (
        <CopyableCodeBlock
          filename={block.filename}
          lang={block.lang}
          code={block.code}
        />
      );
    case 'list':
      return (
        <ul className="cg-doc-list">
          {block.items.map((item, idx) => (
            <li key={idx}>
              {item.term && <strong>{item.term}: </strong>}
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      );
    case 'table':
      return (
        <div className="cg-doc-table-wrap">
          <table className="cg-doc-table">
            <thead>
              <tr>
                {block.columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, idx) => (
                <tr key={idx}>
                  {block.columns.map((col, colIdx) => (
                    <td key={col.key} className={col.mono ? 'is-mono' : undefined}>
                      {col.mono ? (
                        <code className={colIdx === 0 ? 'cg-doc-code-key' : 'cg-doc-code-type'}>
                          {row[col.key] ?? ''}
                        </code>
                      ) : (
                        row[col.key] ?? ''
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function DocsShell({ slug, onNavigateLanding, onNavigateDoc }: DocsShellProps) {
  const page = getDocPage(slug);
  const { prev, next } = getAdjacentDocPages(page.slug);
  const [query, setQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState(page.sections[0]?.id ?? '');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search on '/' shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Reset active section & scroll top on page switch
  useEffect(() => {
    setActiveSectionId(page.sections[0]?.id ?? '');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [page.slug, page.sections]);

  // Track visible section in right TOC
  useEffect(() => {
    const ids = page.sections.map((s) => s.id);
    if (!ids.length) return;

    const onScroll = () => {
      let current = ids[0]!;
      for (const id of ids) {
        const el = document.getElementById(`doc-sec-${id}`);
        if (el && el.getBoundingClientRect().top <= 120) {
          current = id;
        }
      }
      setActiveSectionId(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [page.sections]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredGroups = useMemo(() => {
    return DOC_GROUPS.map((group) => {
      const items = group.slugs
        .map((s) => DOC_PAGES.find((p) => p.slug === s))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .filter((p) => {
          if (!normalizedQuery) return true;
          if (p.title.toLowerCase().includes(normalizedQuery)) return true;
          if (p.summary.toLowerCase().includes(normalizedQuery)) return true;
          return p.sections.some((sec) => {
            if (sec.title.toLowerCase().includes(normalizedQuery)) return true;
            return sec.blocks.some((b) => {
              if (b.type === 'paragraph') return b.text.toLowerCase().includes(normalizedQuery);
              if (b.type === 'table') {
                return b.rows.some((r) =>
                  Object.values(r).some((v) => v.toLowerCase().includes(normalizedQuery)),
                );
              }
              return false;
            });
          });
        });

      return { ...group, items };
    }).filter((g) => g.items.length > 0);
  }, [normalizedQuery]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(`doc-sec-${sectionId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveSectionId(sectionId);
    }
  };

  return (
    <div className="cg-page cg-docs-mode">
      {/* Shared Global Top Nav */}
      <TopNav
        active="docs"
        onNavigateLanding={onNavigateLanding}
        onNavigateDoc={onNavigateDoc}
        mobileDocsToggle={{
          open: mobileMenuOpen,
          onToggle: () => setMobileMenuOpen((v) => !v),
        }}
      />

      {/* 3-Column Documentation Layout */}
      <div className="cg-docs-shell">
        {/* Left Sidebar */}
        <aside className={`cg-docs-sidebar ${mobileMenuOpen ? 'is-open' : ''}`} aria-label="Documentation navigation">
          <div className="cg-docs-search">
            <input
              ref={searchInputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter docs & API..."
              aria-label="Filter documentation"
            />
            <kbd>/</kbd>
          </div>

          <nav className="cg-docs-nav">
            {filteredGroups.length === 0 ? (
              <p className="cg-docs-empty">No matching docs for &ldquo;{query}&rdquo;</p>
            ) : (
              filteredGroups.map((group) => (
                <div key={group.id} className="cg-docs-group">
                  <span className="cg-docs-group-label">{group.label}</span>
                  <ul>
                    {group.items.map((item) => {
                      const active = item.slug === page.slug;
                      return (
                        <li key={item.slug}>
                          <a
                            href={`#/docs/${item.slug}`}
                            className={active ? 'is-active' : undefined}
                            onClick={(e) => {
                              e.preventDefault();
                              onNavigateDoc(item.slug);
                            }}
                          >
                            {item.title}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))
            )}
          </nav>
        </aside>

        {/* Main Content */}
        <article className="cg-docs-article">
          <div className="cg-docs-breadcrumb">
            <a
              href="#/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateLanding();
              }}
            >
              Home
            </a>
            <span>/</span>
            <span>{page.group}</span>
            <span>/</span>
            <strong>{page.title}</strong>
          </div>

          <header className="cg-docs-header">
            <div className="cg-docs-title-row">
              <h1>{page.title}</h1>
              {page.badge && <span className="cg-docs-badge">{page.badge}</span>}
            </div>
            <p className="cg-docs-summary">{page.summary}</p>
          </header>

          <div className="cg-docs-body">
            {page.sections.map((section) => (
              <section key={section.id} id={`doc-sec-${section.id}`} className="cg-docs-sec">
                <h2>{section.title}</h2>
                {section.blocks.map((block, idx) => (
                  <DocBlockView key={idx} block={block} />
                ))}
              </section>
            ))}
          </div>

          {/* Prev / Next Pagination */}
          <nav className="cg-docs-pager" aria-label="Documentation pagination">
            {prev ? (
              <a
                href={`#/docs/${prev.slug}`}
                className="cg-docs-pager-card"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateDoc(prev.slug);
                }}
              >
                <span className="cg-docs-pager-dir">← Previous</span>
                <strong>{prev.title}</strong>
                <small>{prev.group}</small>
              </a>
            ) : (
              <div />
            )}

            {next ? (
              <a
                href={`#/docs/${next.slug}`}
                className="cg-docs-pager-card is-next"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateDoc(next.slug);
                }}
              >
                <span className="cg-docs-pager-dir">Next →</span>
                <strong>{next.title}</strong>
                <small>{next.group}</small>
              </a>
            ) : (
              <div />
            )}
          </nav>
        </article>

        {/* Right Sticky Table of Contents */}
        <aside className="cg-docs-toc" aria-label="On this page">
          <div className="cg-docs-toc-inner">
            <span className="cg-docs-toc-label">On This Page</span>
            <ul>
              {page.sections.map((sec) => (
                <li key={sec.id}>
                  <a
                    href={`#doc-sec-${sec.id}`}
                    className={activeSectionId === sec.id ? 'is-active' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      scrollToSection(sec.id);
                    }}
                  >
                    {sec.title}
                  </a>
                </li>
              ))}
            </ul>
            <div className="cg-docs-toc-back">
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateLanding('showcase');
                }}
              >
                ▶ Try Interactive Playground
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
