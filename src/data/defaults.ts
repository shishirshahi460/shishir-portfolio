import type {
  PublicEducation,
  PublicProfile,
  PublicService,
  PublicSkill,
} from "@/types/content";

export const skillCategoryLabels: Record<string, string> = {
  frontend: "Frontend Development",
  backend: "Backend Development",
  database: "Database Management",
  languages: "Programming Languages",
  tools: "Tools & Technologies",
  design: "UI/UX Design",
  marketing: "Digital Marketing",
};

export const skillCategoryOrder = Object.keys(skillCategoryLabels);

export const defaultProfile: PublicProfile = {
  fullName: "Shishir Shahi",
  title: "Full-Stack Software Engineer & Digital Marketer",
  headline: "Hi, I'm Shishir. I build useful things for the web.",
  shortBio:
    "A passionate software engineer with hands-on experience in web and mobile application development, focused on building clean, scalable and user-centric digital solutions that solve real-world problems.",
  about: [
    "I'm a full-stack software engineer and digital marketer based in Kathmandu, Nepal. I build clean, accessible web and mobile applications, and I care about the small details that make a product easy and pleasant to use. I enjoy working where design, engineering and marketing meet, so that what I build is both well made and easy for people to find.",
    "I hold a Bachelor of Information Technology and I am currently pursuing a Master of Computer Science. Day to day I work with React, Node.js and databases such as MongoDB, MySQL and PostgreSQL, and I bring a marketing mindset to every project, from SEO to content.",
  ],
  email: "shishirshahi05@gmail.com",
  location: "Kathmandu, Nepal",
  availability: "Open to freelance projects, full-time roles and collaborations.",
  interests: [],
  socials: [],
};

const s = (category: string, names: string[]): PublicSkill[] =>
  names.map((name) => ({ name, category }));

export const defaultSkills: PublicSkill[] = [
  ...s("frontend", ["React", "Next.js", "Tailwind CSS", "React Native", "Flutter"]),
  ...s("backend", ["Node.js", "Laravel", "Django", "REST APIs"]),
  ...s("database", ["MongoDB", "MySQL", "PostgreSQL"]),
  ...s("languages", ["JavaScript", "TypeScript", "Python", "PHP"]),
  ...s("tools", ["Git & GitHub"]),
  ...s("design", ["Figma", "UI/UX Design"]),
  ...s("marketing", [
    "SEO",
    "Social Media Marketing",
    "Content Marketing",
    "Digital Campaigns",
    "Analytics & Reporting",
  ]),
];

export const defaultServices: PublicService[] = [
  {
    slug: "full-stack-web-development",
    title: "Full-Stack Web Development",
    summary:
      "End-to-end web applications, from the database and API to a polished interface.",
    features: ["Responsive web apps", "Authentication and dashboards", "Deployment and maintenance"],
  },
  {
    slug: "mern-stack-development",
    title: "MERN Stack Development",
    summary: "Modern applications built with MongoDB, Express, React and Node.js.",
    features: ["REST APIs", "Single-page and server-rendered apps", "Database design"],
  },
  {
    slug: "frontend-development",
    title: "Frontend Development",
    summary: "Fast, accessible and pixel-accurate interfaces that work on every screen.",
    features: ["React and Next.js", "Responsive layouts", "Performance and accessibility"],
  },
  {
    slug: "backend-and-api-development",
    title: "Backend & API Development",
    summary: "Secure, well-structured APIs and server logic your product can grow on.",
    features: ["REST API design", "Authentication", "Integrations"],
  },
  {
    slug: "website-design",
    title: "Website Design",
    summary: "Clean, professional websites that present your work or business clearly.",
    features: ["Portfolio and business sites", "Content structure", "SEO-ready pages"],
  },
  {
    slug: "database-management",
    title: "Database Management",
    summary: "Schema design, optimisation and management for relational and document databases.",
    features: ["MongoDB, MySQL, PostgreSQL", "Schema design", "Data migration"],
  },
  {
    slug: "ui-ux-improvements",
    title: "UI/UX Improvements",
    summary: "Practical improvements to usability, layout and visual consistency.",
    features: ["Usability review", "Design systems", "Prototyping in Figma"],
  },
];

export const defaultEducation: PublicEducation[] = [
  {
    institution: "Lincoln University College, Malaysia",
    degree: "Master of Computer Science (MCS)",
    startDate: "2026-01-01",
    current: true,
  },
  {
    institution: "Lincoln University College, Malaysia",
    degree: "Bachelor of Information Technology (BIT)",
    startDate: "2022-01-01",
    endDate: "2025-12-01",
  },
  {
    institution: "National Examinations Board (NEB)",
    degree: "+2 in Science",
  },
];