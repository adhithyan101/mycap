import { ArrowUpRight } from 'lucide-react';

interface HeaderProps {
  githubUrl?: string;
}

export function Header({
  githubUrl = 'https://github.com/adhithyan101/mycap',
}: HeaderProps) {
  return (
    <header className="relative z-10 border-b border-border/80 bg-bg/75 backdrop-blur-xs">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="font-display group inline-flex items-baseline text-[23px] font-extrabold tracking-[-0.05em] text-ink transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          aria-label="MyCap home"
        >
          <span>mycap</span>
          <span className="text-accent transition-transform duration-200 group-hover:scale-110">
            .
          </span>
        </a>

        <nav aria-label="Primary">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-border bg-surface/80 px-3 py-1.5 text-xs font-medium text-muted transition-all duration-150 hover:border-lavender hover:bg-selected/70 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
