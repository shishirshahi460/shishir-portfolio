export type NavItem = { name: string; href: string };

// Desktop menu (6 ota: chhoto ra balanced)
export const primaryNav: NavItem[] = [
  { name: "Home", href: "/" },
  { name: "About", href: "/about" },
  { name: "Projects", href: "/projects" },
  { name: "Modeling", href: "/gallery" },
  { name: "Blogs", href: "/blogs" },
  { name: "Contact", href: "/contact" },
];

// Mobile "More" sheet ra footer
export const moreNav: NavItem[] = [
  { name: "Services", href: "/services" },
  { name: "Modeling", href: "/gallery" },
  { name: "Skills", href: "/skills" },
  { name: "Experience", href: "/experience" },
  { name: "Education", href: "/education" },
  { name: "Certifications", href: "/certifications" },
  { name: "Hire me", href: "/hireme" },
];

export function isActivePath(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}