import { skillCategoryLabels } from "@/data/defaults";
import { SLUG_REGEX } from "@/lib/slug";

export type ModelName =
  | "Project"
  | "Skill"
  | "Service"
  | "Experience"
  | "Education"
  | "Certification"
  | "Profile"
  | "SiteSettings";

export type FieldType =
  | "text"
  | "email"
  | "url"
  | "textarea"
  | "number"
  | "date"
  | "checkbox"
  | "select"
  | "lines"
  | "paragraphs"
  | "tags"
  | "color"
  | "slug"
  | "categoryName"
  | "image"
  | "gallery"
  | "file"
  | "repeater";

export type SubField = {
  name: string;
  label: string;
  type: "text" | "url" | "number" | "checkbox";
  required?: boolean;
  placeholder?: string;
};

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  max?: number;
  min?: number;
  hint?: string;
  placeholder?: string;
  default?: string | number | boolean;
  options?: { value: string; label: string }[];
  subfields?: SubField[];
  categoryKind?: "project";
  wide?: boolean;
};

export type ColumnConfig = {
  name: string;
  label: string;
  type?: "text" | "boolean" | "badge" | "tags" | "category" | "number" | "date";
};

export type ResourceConfig = {
  key: string;
  model: ModelName;
  label: string;
  plural: string;
  description: string;
  singleton?: boolean;
  titleField?: string;
  slugField?: string;
  sort?: Record<string, 1 | -1>;
  revalidate: string[];
  columns?: ColumnConfig[];
  fields: FieldConfig[];
  validate?: (data: Record<string, unknown>, errors: Record<string, string>) => void;
};

export type ImageValue = { url: string; publicId: string; alt: string };
export type FileValue = { url: string; publicId: string; fileName: string };
export type RepeaterRow = Record<string, string | boolean>;
export type FormValues = Record<string, unknown>;

const skillOptions = Object.entries(skillCategoryLabels).map(([value, label]) => ({ value, label }));

const employmentOptions = [
  "full-time",
  "part-time",
  "freelance",
  "internship",
  "contract",
  "volunteer",
].map((value) => ({
  value,
  label: value.replace("-", " ").replace(/^./, (c) => c.toUpperCase()),
}));

const hrefOk = (value: unknown) => /^(\/|#|https?:\/\/)/.test(String(value ?? ""));

export const RESOURCES: Record<string, ResourceConfig> = {
  projects: {
    key: "projects",
    model: "Project",
    label: "Project",
    plural: "Projects",
    description: "Showcase the work you have built.",
    titleField: "title",
    slugField: "slug",
    sort: { featured: -1, order: 1, createdAt: -1 },
    revalidate: ["/", "/projects"],
    columns: [
      { name: "title", label: "Title" },
      { name: "category", label: "Category", type: "category" },
      { name: "technologies", label: "Technologies", type: "tags" },
      { name: "status", label: "Status", type: "badge" },
      { name: "featured", label: "Featured", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 120 },
      { name: "slug", label: "Slug", type: "slug", max: 120, hint: "Empty chhaddyo vane title bata banchha" },
      { name: "summary", label: "Short summary", type: "textarea", max: 300 },
      { name: "description", label: "Description", type: "textarea", max: 5000 },
      { name: "coverImage", label: "Cover image", type: "image" },
      { name: "images", label: "More images", type: "gallery" },
      { name: "technologies", label: "Technologies", type: "tags", hint: "Comma separated" },
      { name: "category", label: "Category", type: "categoryName", categoryKind: "project", max: 60 },
      { name: "githubUrl", label: "GitHub URL", type: "url", max: 500 },
      { name: "liveUrl", label: "Live demo URL", type: "url", max: 500 },
      { name: "year", label: "Year", type: "number", min: 2000, max: 2100 },
      {
        name: "status",
        label: "Status",
        type: "select",
        required: true,
        default: "published",
        options: [
          { value: "published", label: "Published" },
          { value: "draft", label: "Draft" },
        ],
      },
      { name: "order", label: "Order", type: "number", default: 0, hint: "Sano number pahila" },
      { name: "featured", label: "Featured project (shown on the home page)", type: "checkbox" },
    ],
  },

  skills: {
    key: "skills",
    model: "Skill",
    label: "Skill",
    plural: "Skills",
    description: "Skills grouped by category.",
    sort: { category: 1, order: 1, name: 1 },
    revalidate: ["/", "/skills", "/about"],
    columns: [
      { name: "name", label: "Name" },
      { name: "category", label: "Category", type: "badge" },
      { name: "level", label: "Level", type: "number" },
      { name: "visible", label: "Visible", type: "boolean" },
    ],
    fields: [
      { name: "name", label: "Name", type: "text", required: true, max: 60 },
      { name: "category", label: "Category", type: "select", required: true, options: skillOptions },
      { name: "level", label: "Proficiency (0-100)", type: "number", min: 0, max: 100, default: 70 },
      { name: "order", label: "Order", type: "number", default: 0 },
      { name: "visible", label: "Visible on the website", type: "checkbox", default: true },
    ],
  },

  services: {
    key: "services",
    model: "Service",
    label: "Service",
    plural: "Services",
    description: "What you offer to clients.",
    titleField: "title",
    slugField: "slug",
    sort: { order: 1, title: 1 },
    revalidate: ["/services", "/hireme"],
    columns: [
      { name: "title", label: "Title" },
      { name: "order", label: "Order", type: "number" },
      { name: "visible", label: "Visible", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 100 },
      { name: "slug", label: "Slug", type: "slug", max: 120, hint: "Empty chhaddyo vane title bata banchha" },
      { name: "summary", label: "Summary", type: "textarea", max: 300 },
      { name: "description", label: "Description", type: "textarea", max: 3000 },
      { name: "features", label: "Features", type: "lines", max: 120, hint: "Ek line ma ek" },
      { name: "image", label: "Image", type: "image" },
      { name: "order", label: "Order", type: "number", default: 0 },
      { name: "visible", label: "Visible on the website", type: "checkbox", default: true },
    ],
  },

  experience: {
    key: "experience",
    model: "Experience",
    label: "Experience",
    plural: "Experience",
    description: "Your work history.",
    sort: { order: 1, startDate: -1 },
    revalidate: ["/experience"],
    columns: [
      { name: "role", label: "Role" },
      { name: "company", label: "Company" },
      { name: "startDate", label: "Started", type: "date" },
      { name: "current", label: "Current", type: "boolean" },
      { name: "visible", label: "Visible", type: "boolean" },
    ],
    fields: [
      { name: "role", label: "Role", type: "text", required: true, max: 120 },
      { name: "company", label: "Company", type: "text", required: true, max: 120 },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "employmentType", label: "Type", type: "select", options: employmentOptions },
      { name: "startDate", label: "Start date", type: "date", required: true },
      { name: "endDate", label: "End date", type: "date", hint: "Current role ma khali" },
      { name: "current", label: "I currently work here", type: "checkbox" },
      { name: "description", label: "Description", type: "textarea", max: 3000 },
      { name: "achievements", label: "Achievements", type: "lines", max: 300, hint: "Ek line ma ek" },
      { name: "technologies", label: "Technologies", type: "tags", hint: "Comma separated" },
      { name: "order", label: "Order", type: "number", default: 0 },
      { name: "visible", label: "Visible on the website", type: "checkbox", default: true },
    ],
    validate(data, errors) {
      if (data.current) data.endDate = undefined;
      const start = data.startDate as Date | undefined;
      const end = data.endDate as Date | undefined;
      if (start && end && end < start) errors.endDate = "End date must be after the start date";
    },
  },

  education: {
    key: "education",
    model: "Education",
    label: "Education",
    plural: "Education",
    description: "Your academic background.",
    sort: { order: 1, startDate: -1 },
    revalidate: ["/education", "/about"],
    columns: [
      { name: "degree", label: "Degree" },
      { name: "institution", label: "Institution" },
      { name: "visible", label: "Visible", type: "boolean" },
    ],
    fields: [
      { name: "degree", label: "Degree", type: "text", required: true, max: 160 },
      { name: "institution", label: "Institution", type: "text", required: true, max: 160 },
      { name: "field", label: "Field of study", type: "text", max: 120 },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "startDate", label: "Start date", type: "date" },
      { name: "endDate", label: "End date", type: "date" },
      { name: "current", label: "Currently studying", type: "checkbox" },
      { name: "description", label: "Description", type: "textarea", max: 2000 },
      { name: "order", label: "Order", type: "number", default: 0 },
      { name: "visible", label: "Visible on the website", type: "checkbox", default: true },
    ],
    validate(data) {
      if (data.current) data.endDate = undefined;
    },
  },

  certifications: {
    key: "certifications",
    model: "Certification",
    label: "Certification",
    plural: "Certifications",
    description: "Courses and credentials.",
    sort: { order: 1, issueDate: -1 },
    revalidate: ["/certifications"],
    columns: [
      { name: "title", label: "Title" },
      { name: "issuer", label: "Issuer" },
      { name: "issueDate", label: "Issued", type: "date" },
      { name: "visible", label: "Visible", type: "boolean" },
    ],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, max: 160 },
      { name: "issuer", label: "Issuer", type: "text", required: true, max: 120 },
      { name: "issueDate", label: "Issue date", type: "date" },
      { name: "expiryDate", label: "Expiry date", type: "date" },
      { name: "credentialId", label: "Credential ID", type: "text", max: 120 },
      { name: "credentialUrl", label: "Credential URL", type: "url", max: 500 },
      { name: "order", label: "Order", type: "number", default: 0 },
      { name: "visible", label: "Visible on the website", type: "checkbox", default: true },
    ],
  },

  profile: {
    key: "profile",
    model: "Profile",
    label: "Profile",
    plural: "Profile",
    description: "Your personal information, photo and CV.",
    singleton: true,
    revalidate: ["/", "/about", "/contact", "/hireme"],
    fields: [
      { name: "fullName", label: "Full name", type: "text", required: true, max: 80 },
      { name: "title", label: "Professional title", type: "text", max: 120 },
      { name: "headline", label: "About page headline", type: "text", max: 200, wide: true },
      { name: "shortBio", label: "Short bio (home page)", type: "textarea", max: 500 },
      { name: "about", label: "About me", type: "paragraphs", max: 3000, hint: "Paragraph haru ko bich ma khali line" },
      { name: "avatar", label: "Profile photo", type: "image" },
      { name: "resume", label: "Resume / CV (PDF)", type: "file" },
      { name: "email", label: "Email", type: "email", max: 120 },
      { name: "phone", label: "Phone", type: "text", max: 30 },
      { name: "location", label: "Location", type: "text", max: 120 },
      { name: "availability", label: "Availability message", type: "text", max: 160, wide: true },
      { name: "interests", label: "Interests", type: "tags", hint: "Comma separated" },
      {
        name: "socials",
        label: "Social links",
        type: "repeater",
        subfields: [
          { name: "label", label: "Name", type: "text", required: true, placeholder: "LinkedIn" },
          { name: "url", label: "URL", type: "url", required: true, placeholder: "https://..." },
        ],
      },
    ],
  },

  settings: {
    key: "settings",
    model: "SiteSettings",
    label: "Settings",
    plural: "Settings",
    description: "Site-wide title, SEO, navigation, footer and appearance.",
    singleton: true,
    revalidate: ["/"],
    fields: [
      { name: "siteTitle", label: "Website title", type: "text", max: 80 },
      { name: "titleTemplate", label: "Page title template", type: "text", max: 80, hint: "%s = page ko naam" },
      { name: "description", label: "Default SEO description", type: "textarea", max: 300 },
      { name: "keywords", label: "Default keywords", type: "tags" },
      { name: "logo", label: "Logo (optional)", type: "image" },
      { name: "favicon", label: "Favicon (PNG)", type: "image" },
      { name: "ogImage", label: "Default social share image", type: "image" },
      {
        name: "navigation",
        label: "Navigation (desktop menu and footer)",
        type: "repeater",
        subfields: [
          { name: "label", label: "Label", type: "text", required: true },
          { name: "href", label: "Link", type: "text", required: true, placeholder: "/about" },
          { name: "visible", label: "Visible", type: "checkbox" },
          { name: "order", label: "Order", type: "number" },
        ],
      },
      {
        name: "socials",
        label: "Footer social links",
        type: "repeater",
        subfields: [
          { name: "label", label: "Name", type: "text", required: true },
          { name: "url", label: "URL", type: "url", required: true },
        ],
      },
      { name: "footer.text", label: "Footer text", type: "textarea", max: 300 },
      {
        name: "footer.links",
        label: "Footer links",
        type: "repeater",
        subfields: [
          { name: "label", label: "Label", type: "text", required: true },
          { name: "url", label: "Link", type: "text", required: true, placeholder: "/privacy" },
        ],
      },
      {
        name: "appearance.defaultTheme",
        label: "Default theme",
        type: "select",
        default: "dark",
        options: [
          { value: "dark", label: "Dark" },
          { value: "light", label: "Light" },
          { value: "system", label: "Follow device" },
        ],
      },
      { name: "appearance.accentColor", label: "Accent colour", type: "color", hint: "#2fa4d8. Khali bhaye default" },
      { name: "seo.googleVerification", label: "Google Search Console code", type: "text", max: 120 },
      {
        name: "seo.noindex",
        label: "Hide the whole site from search engines (noindex)",
        type: "checkbox",
        hint: "Abahilei off rakhnus",
      },
    ],
    validate(data, errors) {
      const nav = data.navigation as { href?: string }[] | undefined;
      if (nav?.some((item) => !hrefOk(item.href))) {
        errors.navigation = "Links must start with /, # or https://";
      }
      const links = data["footer.links"] as { url?: string }[] | undefined;
      if (links?.some((item) => !hrefOk(item.url))) {
        errors["footer.links"] = "Links must start with /, # or https://";
      }
    },
  },
};

export function getResource(key: string): ResourceConfig | null {
  return Object.prototype.hasOwnProperty.call(RESOURCES, key) ? RESOURCES[key] : null;
}

export function getByPath(obj: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (cursor, key) =>
        cursor && typeof cursor === "object" ? (cursor as Record<string, unknown>)[key] : undefined,
      obj
    );
}

const emptyImage = (): ImageValue => ({ url: "", publicId: "", alt: "" });
const toImage = (raw: unknown): ImageValue => {
  const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  return {
    url: typeof o.url === "string" ? o.url : "",
    publicId: typeof o.publicId === "string" ? o.publicId : "",
    alt: typeof o.alt === "string" ? o.alt : "",
  };
};

/** Database ko document lai form ko state ma */
export function toFormValues(cfg: ResourceConfig, doc: Record<string, unknown> | null): FormValues {
  const out: FormValues = {};
  for (const f of cfg.fields) {
    const raw = doc ? getByPath(doc, f.name) : undefined;
    switch (f.type) {
      case "checkbox":
        out[f.name] = doc ? Boolean(raw) : Boolean(f.default ?? false);
        break;
      case "number":
        out[f.name] =
          raw === undefined || raw === null
            ? doc
              ? ""
              : f.default !== undefined
                ? String(f.default)
                : ""
            : String(raw);
        break;
      case "date":
        out[f.name] = typeof raw === "string" ? raw.slice(0, 10) : "";
        break;
      case "lines":
        out[f.name] = Array.isArray(raw) ? raw.join("\n") : "";
        break;
      case "paragraphs":
        out[f.name] = Array.isArray(raw) ? raw.join("\n\n") : "";
        break;
      case "tags":
        out[f.name] = Array.isArray(raw) ? raw.join(", ") : "";
        break;
      case "image":
        out[f.name] = raw ? toImage(raw) : emptyImage();
        break;
      case "gallery":
        out[f.name] = Array.isArray(raw) ? raw.map(toImage) : [];
        break;
      case "file": {
        const o = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
        out[f.name] = {
          url: typeof o.url === "string" ? o.url : "",
          publicId: typeof o.publicId === "string" ? o.publicId : "",
          fileName: typeof o.fileName === "string" ? o.fileName : "",
        } satisfies FileValue;
        break;
      }
      case "repeater":
        out[f.name] = Array.isArray(raw)
          ? raw.map((row) => {
              const r = (row && typeof row === "object" ? row : {}) as Record<string, unknown>;
              const next: RepeaterRow = {};
              for (const s of f.subfields ?? []) {
                next[s.name] = s.type === "checkbox" ? Boolean(r[s.name]) : String(r[s.name] ?? "");
              }
              return next;
            })
          : [];
        break;
      case "categoryName":
        out[f.name] =
          raw && typeof raw === "object" ? String((raw as Record<string, unknown>).name ?? "") : "";
        break;
      default:
        out[f.name] =
          typeof raw === "string"
            ? raw
            : raw === undefined || raw === null
              ? String(doc ? "" : (f.default ?? ""))
              : String(raw);
    }
  }
  return out;
}

const isHttp = (v: string) => /^https?:\/\/\S+$/i.test(v);
const isCloud = (v: string) => /^https:\/\/res\.cloudinary\.com\//i.test(v);

export function parseResourceForm(cfg: ResourceConfig, fd: FormData) {
  const data: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  const str = (key: string) => String(fd.get(key) ?? "");

  for (const f of cfg.fields) {
    const key = f.name;

    switch (f.type) {
      case "checkbox":
        data[key] = str(key) === "on";
        break;

      case "number": {
        const v = str(key).trim();
        if (!v) {
          if (f.required) errors[key] = `${f.label} is required`;
          data[key] = f.default !== undefined ? Number(f.default) : undefined;
          break;
        }
        const n = Number(v);
        if (!Number.isFinite(n)) errors[key] = "Enter a number";
        else if (f.min !== undefined && n < f.min) errors[key] = `Minimum is ${f.min}`;
        else if (f.max !== undefined && n > f.max) errors[key] = `Maximum is ${f.max}`;
        else data[key] = n;
        break;
      }

      case "date": {
        const v = str(key).trim();
        if (!v) {
          if (f.required) errors[key] = `${f.label} is required`;
          data[key] = undefined;
          break;
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || Number.isNaN(Date.parse(v))) {
          errors[key] = "Enter a valid date";
          break;
        }
        data[key] = new Date(`${v}T00:00:00.000Z`);
        break;
      }

      case "lines":
      case "paragraphs":
      case "tags": {
        const raw = str(key);
        const parts =
          f.type === "lines"
            ? raw.split(/\r?\n/)
            : f.type === "paragraphs"
              ? raw.split(/\r?\n\s*\r?\n/)
              : raw.split(",");
        let items = parts.map((p) => p.trim()).filter(Boolean);
        if (f.type === "tags") {
          items = [...new Map(items.map((i) => [i.toLowerCase(), i])).values()];
        }
        const max = f.max ?? (f.type === "paragraphs" ? 3000 : f.type === "tags" ? 40 : 200);
        const limit = f.type === "paragraphs" ? 10 : 30;
        if (f.required && items.length === 0) errors[key] = `${f.label} is required`;
        else if (items.length > limit) errors[key] = `Maximum ${limit} items`;
        else if (items.some((i) => i.length > max)) errors[key] = `Each item must be under ${max} characters`;
        else data[key] = items;
        break;
      }

      case "image": {
        const url = str(`${key}__url`).trim();
        if (!url) {
          if (f.required) errors[key] = `${f.label} is required`;
          data[key] = undefined;
          break;
        }
        if (!isCloud(url)) {
          errors[key] = "Upload the image using the uploader";
          break;
        }
        data[key] = {
          url,
          publicId: str(`${key}__publicId`).trim() || undefined,
          alt: str(`${key}__alt`).trim().slice(0, 200),
        };
        break;
      }

      case "gallery": {
        let items: unknown = [];
        try {
          items = JSON.parse(str(key) || "[]");
        } catch {
          errors[key] = "Invalid image list";
          break;
        }
        if (!Array.isArray(items) || items.length > 12) {
          errors[key] = "Up to 12 images allowed";
          break;
        }
        const out: { url: string; publicId?: string; alt: string }[] = [];
        for (const item of items) {
          const o = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
          const url = String(o.url ?? "");
          if (!isCloud(url)) {
            errors[key] = "Invalid image in the list";
            break;
          }
          out.push({
            url,
            publicId: String(o.publicId ?? "") || undefined,
            alt: String(o.alt ?? "").slice(0, 200),
          });
        }
        if (!errors[key]) data[key] = out;
        break;
      }

      case "file": {
        const url = str(`${key}__url`).trim();
        if (!url) {
          data[key] = undefined;
          break;
        }
        if (!isCloud(url)) {
          errors[key] = "Upload the file using the uploader";
          break;
        }
        data[key] = {
          url,
          publicId: str(`${key}__publicId`).trim() || undefined,
          fileName: str(`${key}__fileName`).trim().slice(0, 160),
          updatedAt: new Date(),
        };
        break;
      }

      case "repeater": {
        let rows: unknown = [];
        try {
          rows = JSON.parse(str(key) || "[]");
        } catch {
          errors[key] = "Invalid data";
          break;
        }
        if (!Array.isArray(rows) || rows.length > 30) {
          errors[key] = "Up to 30 rows allowed";
          break;
        }
        const out: Record<string, unknown>[] = [];
        let failed = "";
        rows.forEach((row, index) => {
          if (failed) return;
          const r = (row && typeof row === "object" ? row : {}) as Record<string, unknown>;
          const next: Record<string, unknown> = {};
          let empty = true;
          for (const s of f.subfields ?? []) {
            if (s.type === "checkbox") {
              next[s.name] = Boolean(r[s.name]);
              continue;
            }
            const v = String(r[s.name] ?? "").trim();
            if (v) empty = false;
            if (!v) continue;
            if (v.length > 300) failed = `Row ${index + 1}: "${s.label}" is too long`;
            else if (s.type === "url" && !isHttp(v)) failed = `Row ${index + 1}: "${s.label}" must start with https://`;
            else if (s.type === "number") {
              const n = Number(v);
              if (Number.isFinite(n)) next[s.name] = n;
              else failed = `Row ${index + 1}: "${s.label}" must be a number`;
            } else next[s.name] = v;
          }
          if (empty) return;
          for (const s of f.subfields ?? []) {
            if (s.required && (next[s.name] === undefined || next[s.name] === "")) {
              failed = failed || `Row ${index + 1}: "${s.label}" is required`;
            }
          }
          out.push(next);
        });
        if (failed) errors[key] = failed;
        else data[key] = out;
        break;
      }

      default: {
        const v = str(key).trim();
        if (!v) {
          if (f.required) errors[key] = `${f.label} is required`;
          data[key] = undefined;
          break;
        }
        const max = f.max ?? (f.type === "textarea" ? 5000 : 200);
        if (v.length > max) {
          errors[key] = `Too long (max ${max} characters)`;
          break;
        }
        if (f.type === "url" && !isHttp(v)) errors[key] = "Enter a full URL starting with http:// or https://";
        else if (f.type === "email" && !/^\S+@\S+\.\S+$/.test(v)) errors[key] = "Enter a valid email address";
        else if (f.type === "color" && !/^#[0-9a-fA-F]{6}$/.test(v)) errors[key] = "Use a hex colour like #2fa4d8";
        else if (f.type === "slug" && !SLUG_REGEX.test(v)) errors[key] = "Use lowercase letters, numbers and dashes";
        else if (f.type === "select" && !f.options?.some((o) => o.value === v)) errors[key] = "Choose a valid option";
        else data[key] = v;
      }
    }
  }

  cfg.validate?.(data, errors);
  return { data, errors };
}