import { ArrowUpRight } from 'lucide-react';

interface FooterProps {
  githubUrl?: string;
}

export function Footer({
  githubUrl = 'https://github.com/adhithyan101/mycap',
}: FooterProps) {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="mx-auto flex max-w-5xl flex-col gap-2 px-4 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="flex items-baseline gap-1.5">
          <span className="font-display text-sm font-bold tracking-[-0.03em] text-accent">
            mycap<span className="text-accent-secondary">.</span>
          </span>
          <span className="text-border-strong" aria-hidden="true">
            —
          </span>
          <span>Every picture deserves a caption.</span>
        </p>

        <a
          href={githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-fit items-center gap-1 rounded-md px-2 py-1 font-medium text-muted transition-colors hover:bg-selected/60 hover:text-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <span>GitHub</span>
          <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
