export type PublicImage = { url: string; alt?: string };

export type PublicProfile = {
  fullName: string;
  title: string;
  headline: string;
  shortBio: string;
  about: string[];
  email: string;
  phone?: string;
  location: string;
  availability: string;
  interests: string[];
  avatar?: PublicImage;
  socials: { label: string; url: string }[];
  resume?: { url?: string };
};

export type PublicSkill = { _id?: string; name: string; category: string };

export type PublicService = {
  slug: string;
  title: string;
  summary: string;
  features: string[];
};

export type PublicEducation = {
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  current?: boolean;
  description?: string;
};

export type PublicExperience = {
  _id: string;
  company: string;
  role: string;
  location?: string;
  employmentType?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  description?: string;
  achievements: string[];
  technologies: string[];
};

export type PublicCertification = {
  _id: string;
  title: string;
  issuer: string;
  issueDate?: string;
  credentialId?: string;
  credentialUrl?: string;
};

export type PublicTaxonomy = { _id: string; name: string; slug: string };

export type PublicProject = {
  _id: string;
  title: string;
  slug: string;
  summary?: string;
  description?: string;
  coverImage?: PublicImage;
  technologies: string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
  year?: number;
  category?: PublicTaxonomy | null;
};

export type PublicPost = {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: unknown;
  coverImage?: PublicImage;
  category?: PublicTaxonomy | null;
  tags: PublicTaxonomy[];
  publishedAt?: string;
  readingTime: number;
  featured?: boolean;
  seo?: { title?: string; description?: string; ogImage?: string };
};

export type PostsResult = {
  posts: PublicPost[];
  total: number;
  page: number;
  pages: number;
};