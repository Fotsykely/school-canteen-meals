"use client";

import { usePathname } from "next/navigation";
import { NavLinks } from "./nav-links";

// The menu. A client component only because it reads the current path to mark the active page.
// The layout renders it inside <Suspense>: the path is only known at request time.
export function MainNav() {
  return <NavLinks pathname={usePathname()} />;
}
