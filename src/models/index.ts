import { Admin } from "./admin";
import { Profile } from "./profile";
import { Category } from "./category";
import { Tag } from "./tag";
import { Blog } from "./blog";
import { Project } from "./project";
import { Skill } from "./skill";
import { Experience } from "./experience";
import { Education } from "./education";
import { Certification } from "./certification";
import { Service } from "./service";
import { ContactMessage } from "./contact-message";
import { SiteSettings } from "./site-settings";

export {
  Admin,
  Profile,
  Category,
  Tag,
  Blog,
  Project,
  Skill,
  Experience,
  Education,
  Certification,
  Service,
  ContactMessage,
  SiteSettings,
};

export type { AdminDoc } from "./admin";
export type { ProfileDoc } from "./profile";
export type { CategoryDoc } from "./category";
export type { TagDoc } from "./tag";
export type { BlogDoc } from "./blog";
export type { ProjectDoc } from "./project";
export type { SkillDoc } from "./skill";
export type { ExperienceDoc } from "./experience";
export type { EducationDoc } from "./education";
export type { CertificationDoc } from "./certification";
export type { ServiceDoc } from "./service";
export type { ContactMessageDoc } from "./contact-message";
export type { SiteSettingsDoc } from "./site-settings";
export { SKILL_CATEGORIES } from "./skill";

export const allModels = {
  Admin,
  Profile,
  Category,
  Tag,
  Blog,
  Project,
  Skill,
  Experience,
  Education,
  Certification,
  Service,
  ContactMessage,
  SiteSettings,
};
