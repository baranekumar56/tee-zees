import { Link, useLocation } from "@tanstack/react-router";
import { LayoutGrid, Shirt, Scissors, BookOpen } from "lucide-react";

export function SiteHeader() {
  const { pathname, search } = useLocation();
  const studio = pathname.startsWith("/studio/") || ("mode" in search && search.mode === "studio");
  const item = (active: boolean) =>
    "flex items-center justify-center gap-3 rounded-xl px-2 py-3 text-sm font-medium lg:justify-start lg:px-4 " +
    (active ? "bg-stamp-soft text-stamp" : "text-muted hover:bg-paper");
  return (
    <aside className="sticky top-0 z-30 flex items-center justify-between border-line bg-card px-3 py-2 max-lg:border-b lg:fixed lg:bottom-0 lg:left-0 lg:w-52 lg:flex-col lg:items-stretch lg:justify-start lg:border-r lg:py-7">
      <Link
        to="/"
        className="flex items-center gap-2 font-bold tracking-tight text-xl lg:mb-12 lg:px-3 lg:text-2xl"
      >
        <span className="grid size-9 place-items-center rounded-xl bg-stamp font-sans text-sm font-bold text-card">
          TZ
        </span>
        <span className="hidden sm:inline">
          Tee<span className="text-stamp">Zees</span>
        </span>
      </Link>
      <nav aria-label="Main" className="flex gap-1 lg:flex-col">
        <Link to="/" className={item(pathname === "/" && !studio)}>
          <LayoutGrid size={18} />
          Catalog
        </Link>
        <Link to="/" search={{ mode: "studio" }} className={item(studio)}>
          <Shirt size={18} />
          Studio
        </Link>
        <Link to="/" hash="guide" className={item(false) + " max-lg:hidden"}>
          <BookOpen size={18} />
          Print guide
        </Link>
        <p className="mt-6 hidden border-t border-line px-4 pt-6 pb-2 text-xs font-semibold tracking-widest text-muted uppercase lg:block">
          Admin
        </p>
        <Link to="/atelier" className={item(pathname === "/atelier")}>
          <Scissors size={18} />
          Atelier
        </Link>
      </nav>
    </aside>
  );
}
