import { Link } from "@tanstack/react-router";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 text-ink">
          <span
            className="grid size-8 place-items-center rounded-md bg-stamp text-xs font-semibold tracking-wide text-on-stamp"
            aria-hidden="true"
          >
            TZ
          </span>
          <span className="font-display text-xl leading-none">
            Tee <span className="italic">Zees</span>
          </span>
        </Link>
        <nav className="flex items-center gap-2 text-sm font-medium">
          <Link to="/atelier" className="px-2 text-stamp">
            Atelier
          </Link>
          <a href="/#blanks" className="hidden h-11 items-center px-3 text-muted sm:flex">
            Blanks
          </a>
          <Link
            to="/studio/$productId"
            params={{ productId: "heavy-street" }}
            className="inline-flex h-11 items-center rounded-xl bg-ink px-4 text-card"
          >
            Start a tee
          </Link>
        </nav>
      </div>
    </header>
  );
}
