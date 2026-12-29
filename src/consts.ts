import type { Metadata, Site, Socials } from "@types";

export const SITE: Site = {
  TITLE: "Prabhat",
  DESCRIPTION: "Software Engineer working on ML infrastructure, passionate about distributed systems, databases, and backend development.",
  EMAIL: "iprabhatdev@gmail.com",
  NUM_POSTS_ON_HOMEPAGE: 5,
  NUM_PROJECTS_ON_HOMEPAGE: 3,
  // One provider at a time: { PROVIDER: "google", MEASUREMENT_ID: "G-..." }
  // or { PROVIDER: "umami", WEBSITE_ID: "...", SRC: "https://.../script.js" }
  ANALYTICS: {
    PROVIDER: "umami",
    WEBSITE_ID: "3cb1b39a-4dc9-4f58-bcb4-c257e61d9ac5",
    SRC: "https://cloud.umami.is/script.js",
  },
};

export const HOME: Metadata = {
  TITLE: "Prabhat Kumar Sahu - Software Engineer",
  DESCRIPTION: "Prabhat Kumar Sahu - Software Engineer working on ML infrastructure, distributed systems, and backend development.",
};

export const BLOG: Metadata = {
  TITLE: "Blog",
  DESCRIPTION: "Articles about software engineering, machine learning, distributed systems, and my experiences in tech.",
};

export const PROJECTS: Metadata = {
  TITLE: "Projects",
  DESCRIPTION: "A collection of my projects with links to repositories and live demos.",
};

export const ABOUT: Metadata = {
  TITLE: "About",
  DESCRIPTION: "Learn more about Prabhat Kumar Sahu - Software Engineer working on ML infrastructure and distributed systems.",
};

export const USES: Metadata = {
  TITLE: "Uses",
  DESCRIPTION: "Tools, technologies, and setup I use for development and productivity.",
};

export const SOCIALS: Socials = [
  {
    NAME: "X (formerly Twitter)",
    HREF: "https://x.com/thecaffeinedev",
    ICON: "x",
  },
  {
    NAME: "GitHub",
    HREF: "https://github.com/thecaffeinedev",
    ICON: "github",
  },
  {
    NAME: "LinkedIn",
    HREF: "https://www.linkedin.com/in/prabhat-kumar-sahu-b9a53674/",
    ICON: "linkedin",
  },
  {
    NAME: "Instagram",
    HREF: "https://www.instagram.com/caffeinedev/",
    ICON: "instagram",
  },
];
