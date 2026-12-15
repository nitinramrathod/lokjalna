export const primaryNewsLinks = [
  { name: "Home", href: "/" },
  { name: "Jalna", href: "/news/jalna" },
  { name: "Latest", href: "/news/latest" },
  { name: "Local News", href: "/news/local-news" },
  { name: "Articles", href: "/news/articles" },
];

export const secondaryInfoLinks = [
  { name: "Submit Story", href: "/submit-story" },
  { name: "Join as Reporter", href: "/join-as-reporter" },
  { name: "Our Writers", href: "/our-writers" },
  { name: "About Us", href: "/about-us" },
  { name: "FAQ", href: "/faq" },
  { name: "Contact Us", href: "/contact-us" },
];

export const navigationLinks = [...primaryNewsLinks, ...secondaryInfoLinks];

export default navigationLinks;
