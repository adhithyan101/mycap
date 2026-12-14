import { ArrowUpRight } from 'lucide-react';

interface HeaderProps {
  githubUrl?: string;
}

export function Header({
  githubUrl = 'https://github.com/adhithyan101/mycap',
}: HeaderProps) {
  return (
    <header className="border-b border-border bg-bg">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="font-display inline-flex items-baseline text-[22px] font-extrabold tracking-[-0.045em] text-accent transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg"
          aria-label="MyCap home"
        >
          <span>mycap</span>
          <span className="text-accent-secondary">.</span>
        </a>

        <nav aria-label="Primary">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted transition-colors hover:bg-selected/60 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <span>GitHub</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </nav>
      </div>
    </header>
  );
}
