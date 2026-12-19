export type TopNavSection = 'playground' | 'docs';

interface TopNavProps {
  active: TopNavSection;
  onNavigateLanding: (anchor?: string) => void;
  onNavigateDoc: (slug: string) => void;
  mobileDocsToggle?: {
    open: boolean;
    onToggle: () => void;
  };
}

export function TopNav({
  active,
  onNavigateLanding,
  onNavigateDoc,
  mobileDocsToggle,
}: TopNavProps) {
  return (
    <div className="cg-nav-wrap">
      <nav className="cg-nav" aria-label="Primary navigation">
        <a
          href="#/"
          className="cg-brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigateLanding();
          }}
        >
          <span className="cg-orb" aria-hidden="true">
            ▶
          </span>
          <span className="cg-brand-txt">
            <small>@dohoons/</small>mplayer
          </span>
        </a>

        <div className="cg-nav-links" role="navigation" aria-label="Primary sections">
          <a
            href="#/"
            className={active === 'playground' ? 'is-current' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigateLanding();
            }}
          >
            Playground
          </a>
          <a
            href="#/docs/getting-started"
            className={active === 'docs' ? 'is-current' : undefined}
            onClick={(e) => {
              e.preventDefault();
              onNavigateDoc('getting-started');
            }}
          >
            Docs
          </a>
        </div>

        <div className="cg-nav-right">
          {mobileDocsToggle && (
            <button
              type="button"
              className="cg-docs-mobile-btn"
              onClick={mobileDocsToggle.onToggle}
              aria-expanded={mobileDocsToggle.open}
            >
              {mobileDocsToggle.open ? 'Close Menu' : 'Docs Menu'}
            </button>
          )}
          <a
            href="https://www.npmjs.com/package/@dohoons/mplayer"
            target="_blank"
            rel="noreferrer"
            className="cg-nav-ghost"
          >
            npm
          </a>
          <a
            href="https://github.com/dohoons/mplayer-next"
            target="_blank"
            rel="noreferrer"
            className="cg-nav-primary"
          >
            GitHub ↗
          </a>
        </div>
      </nav>
    </div>
  );
}
