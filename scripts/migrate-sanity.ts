// Sanity export (data.ndjson) bata MongoDB ma post sarne.
// Pahila: npm run migrate:sanity -- --dir sanity-export --dry
// Pachi:  npm run migrate:sanity -- --dir sanity-export
import fs from "node:fs";
import path from "node:path";
import mongoose, { type Model } from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { Admin, Blog, Category, Tag } from "../src/models";
import { extractText, sanitizeDoc, type RichNode } from "../src/lib/rich-text";
import { fallbackSlug, slugify } from "../src/lib/slug";

try {
  process.loadEnvFile(".env.local");
} catch {
  // .env.local chhaina
}

type Obj = Record<string, unknown>;
type Mdl = Model<Record<string, unknown>>;

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const dirIndex = args.indexOf("--dir");
const exportDir = dirIndex >= 0 ? args[dirIndex + 1] : "sanity-export";

const obj = (v: unknown): Obj => (v && typeof v === "object" ? (v as Obj) : {});
const list = (v: unknown): Obj[] => (Array.isArray(v) ? v.map(obj) : []);
const str = (v: unknown) => (typeof v === "string" ? v : "");
const refOf = (v: unknown) => str(obj(v)._ref);

const warnings: string[] = [];
const warn = (message: string) => warnings.push(message);
const stats = { styleLoss: 0, mediaLinks: 0, images: 0 };

function findFile(root: string, name: string): string | null {
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const full = path.join(root, entry.name);
    if (entry.isDirectory()) {
      const found = findFile(full, name);
      if (found) return found;
    } else if (entry.name === name) {
      return full;
    }
  }
  return null;
}

// ── Sanity data load ──
const byId = new Map<string, Obj>();

type Uploaded = { url: string; publicId: string; width: number; height: number };
const uploaded = new Map<string, Uploaded>();

async function uploadAsset(assetId: string): Promise<Uploaded | null> {
  const cached = uploaded.get(assetId);
  if (cached) return cached;

  const asset = byId.get(assetId);
  const url = str(asset?.url);
  if (!asset || !url) {
    warn(`Asset ${assetId} bhetiyena`);
    return null;
  }
  const hash = assetId.match(/^image-([a-f0-9]+)-/)?.[1] ?? assetId.replace(/[^a-z0-9]/gi, "");

  let result: Uploaded;
  if (dry) {
    result = { url: `https://res.cloudinary.com/dry-run/image/upload/${hash}.jpg`, publicId: hash, width: 0, height: 0 };
  } else {
    const res = await cloudinary.uploader.upload(url, {
      folder: "portfolio/blog",
      public_id: hash,
      overwrite: false,
      resource_type: "image",
    });
    result = { url: res.secure_url, publicId: res.public_id, width: res.width, height: res.height };
  }
  stats.images += 1;
  uploaded.set(assetId, result);
  return result;
}

// ── Portable Text -> Tiptap JSON ──
const DECORATORS: Record<string, string> = {
  strong: "bold",
  em: "italic",
  underline: "underline",
  "strike-through": "strike",
  code: "code",
  highlight: "highlight",
};

function inline(block: Obj): RichNode[] {
  const markDefs = list(block.markDefs);
  const out: RichNode[] = [];

  for (const child of list(block.children)) {
    if (str(child._type) !== "span") continue;
    const text = str(child.text);
    if (!text) continue;

    const marks: { type: string; attrs?: Record<string, unknown> }[] = [];
    for (const m of Array.isArray(child.marks) ? (child.marks as unknown[]) : []) {
      const key = str(m);
      const decorator = DECORATORS[key];
      if (decorator) {
        marks.push({ type: decorator });
        continue;
      }
      const def = markDefs.find((d) => str(d._key) === key);
      if (def && str(def._type) === "link" && str(def.href)) {
        marks.push({ type: "link", attrs: { href: str(def.href) } });
      }
    }

    text.split("\n").forEach((part, i) => {
      if (i > 0) out.push({ type: "hardBreak" });
      if (part) out.push({ type: "text", text: part, ...(marks.length ? { marks } : {}) });
    });
  }
  return out;
}

// Table cell ma **bold** lekheko lai asal bold ma
function cellInline(text: string): RichNode[] {
  const out: RichNode[] = [];
  for (const part of text.split(/(\*\*[^*]+\*\*)/g)) {
    if (!part) continue;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      out.push({ type: "text", text: part.slice(2, -2), marks: [{ type: "bold" }] });
    } else {
      out.push({ type: "text", text: part });
    }
  }
  return out;
}

type ListItem = { kind: "bullet" | "number"; level: number; inline: RichNode[] };

function buildLists(items: ListItem[]): RichNode[] {
  const roots: RichNode[] = [];
  const stack: { level: number; list: RichNode }[] = [];

  for (const item of items) {
    const wanted = item.kind === "number" ? "orderedList" : "bulletList";
    const li: RichNode = { type: "listItem", content: [{ type: "paragraph", content: item.inline }] };

    while (stack.length && stack[stack.length - 1].level > item.level) stack.pop();

    const top = stack[stack.length - 1];
    if (top && top.level === item.level && top.list.type === wanted) {
      top.list.content?.push(li);
      continue;
    }
    if (top && top.level === item.level) stack.pop(); // list ko type badalyo

    const list: RichNode = { type: wanted, content: [li] };
    const parent = stack[stack.length - 1];
    if (!parent) {
      roots.push(list);
    } else {
      const parentItem = parent.list.content?.[parent.list.content.length - 1];
      if (parentItem) (parentItem.content ??= []).push(list);
    }
    stack.push({ level: item.level, list });
  }
  return roots;
}

function linkParagraph(label: string, href: string): RichNode {
  return { type: "paragraph", content: [{ type: "text", text: label, marks: [{ type: "link", attrs: { href } }] }] };
}

async function convertBody(body: Obj[]): Promise<RichNode[]> {
  const out: RichNode[] = [];
  let i = 0;

  while (i < body.length) {
    const block = body[i];
    const type = str(block._type);

    if (type === "block" && block.listItem) {
      const run: ListItem[] = [];
      while (i < body.length && str(body[i]._type) === "block" && body[i].listItem) {
        run.push({
          kind: str(body[i].listItem) === "number" ? "number" : "bullet",
          level: Number(body[i].level) || 1,
          inline: inline(body[i]),
        });
        i += 1;
      }
      out.push(...buildLists(run));
      continue;
    }
    i += 1;

    if (type === "block") {
      const style = str(block.style) || "normal";
      const content = inline(block);
      if (/^h[1-6]$/.test(style)) {
        out.push({ type: "heading", attrs: { level: Math.min(4, Math.max(2, Number(style[1]))) }, content });
      } else if (style === "blockquote") {
        out.push({ type: "blockquote", content: [{ type: "paragraph", content }] });
      } else {
        if (style === "small" || style === "large") stats.styleLoss += 1;
        out.push({ type: "paragraph", content });
      }
    } else if (type === "image") {
      const id = refOf(block.asset);
      const up = id ? await uploadAsset(id) : null;
      if (up) out.push({ type: "image", attrs: { src: up.url, alt: str(block.alt) } });
    } else if (type === "youtube") {
      if (str(block.url)) out.push({ type: "youtube", attrs: { src: str(block.url) } });
    } else if (type === "table") {
      const rows = list(block.rows).map((row, rowIndex) => ({
        type: "tableRow",
        content: (Array.isArray(row.cells) ? (row.cells as unknown[]) : []).map((cell) => ({
          type: rowIndex === 0 ? "tableHeader" : "tableCell",
          content: [{ type: "paragraph", content: cellInline(str(cell)) }],
        })),
      }));
      if (rows.length) out.push({ type: "table", content: rows });
    } else if (type === "videoFile" || type === "attachment") {
      const asset = byId.get(refOf(block.asset));
      const url = str(asset?.url);
      if (url) {
        stats.mediaLinks += 1;
        out.push(linkParagraph(str(block.label) || (type === "videoFile" ? "Watch video" : "Download file"), url));
      }
    } else {
      warn(`Unsupported block "${type}" chhodiyo`);
    }
  }
  return out;
}

function excerptOf(text: string, max: number) {
  const flat = text.replace(/\s+/g, " ").trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 40 ? cut.lastIndexOf(" ") : max).trim()}...`;
}

async function main() {
  const dataFile = fs.existsSync(exportDir) ? findFile(exportDir, "data.ndjson") : null;
  if (!dataFile) {
    console.error(`"${exportDir}" ma data.ndjson bhetiyena. Pahila backup extract garnus.`);
    process.exit(1);
  }

  for (const line of fs.readFileSync(dataFile, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const doc = obj(JSON.parse(line));
    const id = str(doc._id);
    if (id) byId.set(id, doc);
  }

  // Published version lai priority, draft matra bhaye draft
  const groups = new Map<string, { doc: Obj; draft: boolean }>();
  for (const doc of byId.values()) {
    if (str(doc._type) !== "post") continue;
    const id = str(doc._id);
    const isDraft = id.startsWith("drafts.");
    const baseId = isDraft ? id.slice(7) : id;
    const current = groups.get(baseId);
    if (!current || (current.draft && !isDraft)) groups.set(baseId, { doc, draft: isDraft });
  }

  console.log(`${dry ? "[DRY RUN] " : ""}${groups.size} post bhetiyo.\n`);

  if (!dry) {
    for (const key of ["MONGODB_URI", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"]) {
      if (!process.env[key]) {
        console.error(`${key} .env.local ma chhaina.`);
        process.exit(1);
      }
    }
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    await mongoose.connect(process.env.MONGODB_URI as string, { serverSelectionTimeoutMS: 8000 });
  }

  const AdminModel = Admin as unknown as Mdl;
  const BlogModel = Blog as unknown as Mdl;
  const CategoryModel = Category as unknown as Mdl;
  const TagModel = Tag as unknown as Mdl;

  let authorId: string | undefined;
  if (!dry) {
    const admin = await AdminModel.findOne({});
    if (!admin) {
      console.error("Admin chhaina. Pahila: npm run admin:create");
      process.exit(1);
    }
    authorId = String(admin._id);
  }

  let created = 0;
  let updated = 0;

  for (const [baseId, { doc, draft }] of groups) {
    const title = str(doc.title) || "Untitled";
    const slug = str(obj(doc.slug).current) || slugify(title) || fallbackSlug();

    // Cover image
    let coverImage: Obj | undefined;
    const coverRef = refOf(obj(doc.mainImage).asset);
    if (coverRef) {
      const up = await uploadAsset(coverRef);
      if (up) {
        coverImage = {
          url: up.url,
          publicId: up.publicId,
          alt: str(obj(doc.mainImage).alt) || title,
          width: up.width || undefined,
          height: up.height || undefined,
        };
      }
    }

    // Body
    const nodes = await convertBody(list(doc.body));
    const tiptap = sanitizeDoc({ type: "doc", content: nodes.length ? nodes : [{ type: "paragraph" }] });
    if (!tiptap) {
      warn(`"${title}": content convert hunna, chhodiyo`);
      continue;
    }
    const contentText = extractText(tiptap);

    // Date ra status
    const when = str(doc.publishedAt) || str(doc._createdAt);
    const publishedAt = when ? new Date(when) : new Date();
    const status = draft ? "draft" : "published";

    // Category ra tags
    const categoryIds: string[] = [];
    for (const c of list(doc.categories)) {
      const cat = byId.get(refOf(c));
      const name = str(cat?.title);
      if (!name) continue;
      const catSlug = slugify(name) || fallbackSlug("category");
      if (!dry) {
        const saved = await CategoryModel.findOneAndUpdate(
          { kind: "blog", slug: catSlug },
          { $set: { name, slug: catSlug, kind: "blog" } },
          { upsert: true, new: true }
        );
        if (saved) categoryIds.push(String(saved._id));
      } else {
        categoryIds.push(catSlug);
      }
    }

    const tagIds: string[] = [];
    for (const raw of Array.isArray(doc.tags) ? (doc.tags as unknown[]) : []) {
      const name = (typeof raw === "string" ? raw : str(obj(raw).label) || str(obj(raw).value)).trim();
      if (!name) continue;
      const tagSlug = slugify(name) || fallbackSlug("tag");
      if (!dry) {
        const saved = await TagModel.findOneAndUpdate(
          { slug: tagSlug },
          { $setOnInsert: { name: name.slice(0, 40), slug: tagSlug } },
          { upsert: true, new: true }
        );
        if (saved) tagIds.push(String(saved._id));
      } else {
        tagIds.push(tagSlug);
      }
    }

    const excerpt = excerptOf(contentText, 200);
    const payload = {
      title,
      slug,
      excerpt,
      content: tiptap,
      contentText,
      coverImage,
      category: dry ? undefined : categoryIds[0],
      tags: dry ? [] : tagIds,
      author: authorId,
      status,
      publishedAt,
      featured: false,
      seo: { description: excerptOf(contentText, 160) },
      legacy: { sanityId: baseId, sanitySlug: slug },
    };

    console.log(
      `- ${title}\n    slug: ${slug} | ${status} | ${publishedAt.toISOString().slice(0, 10)} | ` +
        `blocks: ${nodes.length} | category: ${categoryIds.length} | tags: ${tagIds.length} | cover: ${coverImage ? "yes" : "no"}`
    );

    if (dry) continue;

    const existing = await BlogModel.findOne({ $or: [{ "legacy.sanityId": baseId }, { slug }] });
    if (existing) {
      existing.set(payload);
      existing.markModified("content");
      await existing.save();
      updated += 1;
    } else {
      await BlogModel.create(payload);
      created += 1;
    }
  }

  console.log("\n──────── Summary ────────");
  console.log(`Posts: ${groups.size} | created: ${created} | updated: ${updated}`);
  console.log(`Images upload${dry ? " (dry)" : ""}: ${stats.images}`);
  console.log(`small/large text style paragraph ma badaliyo: ${stats.styleLoss}`);
  console.log(`video/attachment link ma badaliyo: ${stats.mediaLinks}`);
  if (warnings.length) {
    console.log("\nWarnings:");
    for (const w of [...new Set(warnings)]) console.log(`  - ${w}`);
  }
  if (dry) console.log("\nYo dry run thiyo. Kei lekhiyena.");

  if (!dry) await mongoose.disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});