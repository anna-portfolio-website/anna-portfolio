"use client";

import { usePathname } from "next/navigation";

type Link = { _key: string; label: string; url: string };

const linkClass = "transition-transform duration-200 hover:scale-105 drop-shadow-sm py-1";

/**
 * Social links. "floating" sits in the bottom-right corner: on every page from `sm` up,
 * and on phones only on the home page (it would cover the images elsewhere).
 * "footer" is the phone version for the bottom of scrolling pages.
 */
export default function Socials({ links = [], variant = "floating" }: { links?: Link[]; variant?: "floating" | "footer" }) {
  const pathname = usePathname();

  if (variant === "footer") {
    return (
      <nav aria-label="Social links" className="sm:hidden flex flex-wrap gap-x-5 gap-y-1 px-6 pt-10 text-sm">
        {links.map((link) => (
          <a key={link._key} href={link.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
            {link.label}
          </a>
        ))}
      </nav>
    );
  }

  return (
    <nav
      aria-label="Social links"
      className={`${pathname === "/" ? "flex" : "hidden sm:flex"} text-sm flex-col absolute bottom-4 right-6 gap-1 text-right z-30`}
    >
      {links.map((link) => (
        <a key={link._key} href={link.url} target="_blank" rel="noopener noreferrer" className={`${linkClass} origin-right`}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
