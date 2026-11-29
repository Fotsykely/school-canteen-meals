import Link from "next/link";

const LINKS = [
  { href: "/", label: "Classes" },
  { href: "/entries", label: "Saisies" },
  { href: "/results", label: "Résultat" },
] as const;

// The menu links. `pathname` marks the active page; without it (while the client menu streams in),
// the links are the same, just none is highlighted.
export function NavLinks({ pathname }: { pathname?: string }) {
  return (
    <nav aria-label="Menu principal" className="flex gap-1">
      {LINKS.map(({ href, label }) => {
        const active = pathname !== undefined && (href === "/" ? pathname === "/" : pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold ${
              active ? "bg-primary-subtle text-primary" : "text-muted-foreground hover:bg-background"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
