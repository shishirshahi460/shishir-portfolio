// Tiptap JSON lai sanitize garne (server ra migration script dubai ma use huncha)

export type RichNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: RichNode[];
};

const NODE_TYPES = new Set([
  "doc",
  "paragraph",
  "text",
  "heading",
  "bulletList",
  "orderedList",
  "listItem",
  "blockquote",
  "codeBlock",
  "horizontalRule",
  "hardBreak",
  "image",
  "youtube",
  "table",
  "tableRow",
  "tableHeader",
  "tableCell",
]);

const MARK_TYPES = new Set(["bold", "italic", "underline", "strike", "code", "highlight", "link"]);

const MAX_DEPTH = 24;
const MAX_NODES = 30000;
const MAX_TEXT = 50000;

function safeHref(value: unknown) {
  const href = typeof value === "string" ? value.trim() : "";
  return href.length <= 2000 && /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : "";
}

// Image kevel hamro Cloudinary bata
function safeImage(value: unknown) {
  const src = typeof value === "string" ? value.trim() : "";
  return src.length <= 1000 && /^https:\/\/res\.cloudinary\.com\//i.test(src) ? src : "";
}

function safeYoutube(value: unknown) {
  const src = typeof value === "string" ? value.trim() : "";
  return src.length <= 300 &&
    /^https:\/\/(www\.)?(youtube\.com|youtube-nocookie\.com|youtu\.be)\//i.test(src)
    ? src
    : "";
}

function int(value: unknown, min: number, max: number, fallback: number) {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}

function cleanAttrs(type: string, attrs?: Record<string, unknown>): Record<string, unknown> | null {
  const a = attrs ?? {};
  switch (type) {
    case "heading":
      return { level: int(a.level, 2, 4, 2) };
    case "orderedList": {
      const start = int(a.start, 1, 9999, 1);
      return start === 1 ? {} : { start };
    }
    case "codeBlock": {
      const language =
        typeof a.language === "string" && /^[a-z0-9+#-]{1,20}$/i.test(a.language)
          ? a.language
          : "";
      return language ? { language } : {};
    }
    case "image": {
      const src = safeImage(a.src);
      if (!src) return null;
      return { src, alt: typeof a.alt === "string" ? a.alt.slice(0, 200) : "" };
    }
    case "youtube": {
      const src = safeYoutube(a.src);
      return src ? { src } : null;
    }
    case "tableCell":
    case "tableHeader":
      return { colspan: int(a.colspan, 1, 20, 1), rowspan: int(a.rowspan, 1, 20, 1) };
    default:
      return {};
  }
}

function cleanMarks(marks: RichNode["marks"]) {
  const out: NonNullable<RichNode["marks"]> = [];
  if (!Array.isArray(marks)) return out;
  for (const mark of marks) {
    if (!mark || typeof mark.type !== "string" || !MARK_TYPES.has(mark.type)) continue;
    if (mark.type === "link") {
      const href = safeHref(mark.attrs?.href);
      if (href) out.push({ type: "link", attrs: { href } });
    } else {
      out.push({ type: mark.type });
    }
  }
  return out;
}

export function sanitizeDoc(input: unknown): RichNode | null {
  let count = 0;

  const clean = (node: unknown, depth: number): RichNode | null => {
    if (depth > MAX_DEPTH || ++count > MAX_NODES) return null;
    if (!node || typeof node !== "object") return null;
    const n = node as RichNode;
    const type = n.type;
    if (typeof type !== "string" || !NODE_TYPES.has(type)) return null;

    if (type === "text") {
      if (typeof n.text !== "string" || !n.text) return null;
      const out: RichNode = { type, text: n.text.slice(0, MAX_TEXT) };
      const marks = cleanMarks(n.marks);
      if (marks.length) out.marks = marks;
      return out;
    }

    const attrs = cleanAttrs(type, n.attrs);
    if (attrs === null) return null;

    const out: RichNode = { type };
    if (Object.keys(attrs).length) out.attrs = attrs;
    if (Array.isArray(n.content)) {
      const content = n.content
        .map((child) => clean(child, depth + 1))
        .filter((child): child is RichNode => child !== null);
      if (content.length) out.content = content;
    }
    return out;
  };

  if (!input || typeof input !== "object" || (input as RichNode).type !== "doc") return null;
  const doc = clean(input, 0);
  if (!doc) return null;
  return { ...doc, content: doc.content ?? [{ type: "paragraph" }] };
}

const BLOCKS = new Set([
  "paragraph",
  "heading",
  "listItem",
  "blockquote",
  "codeBlock",
  "tableRow",
]);

export function extractText(node: RichNode | null | undefined): string {
  const parts: string[] = [];
  const walk = (n: RichNode) => {
    if (n.type === "text" && n.text) parts.push(n.text);
    if (n.type === "hardBreak") parts.push(" ");
    n.content?.forEach(walk);
    if (n.type && BLOCKS.has(n.type)) parts.push("\n");
  };
  if (node) walk(node);
  return parts
    .join("")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}