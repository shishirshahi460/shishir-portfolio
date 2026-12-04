import type { ReactNode } from "react";
import Link from "next/link";

type Mark = { type: string; attrs?: Record<string, unknown> };
type RichNode = {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Mark[];
  content?: RichNode[];
};

function safeHref(value: unknown) {
  const href = typeof value === "string" ? value.trim() : "";
  return /^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href) ? href : "";
}

function safeImage(value: unknown) {
  const src = typeof value === "string" ? value.trim() : "";
  return /^(https:\/\/|\/)/i.test(src) ? src : "";
}

function youtubeId(value: unknown) {
  const url = typeof value === "string" ? value : "";
  const match = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return match ? match[1] : null;
}

function applyMarks(text: string, marks: Mark[] = []): ReactNode {
  return marks.reduce<ReactNode>((child, mark) => {
    switch (mark.type) {
      case "bold":
        return <strong>{child}</strong>;
      case "italic":
        return <em>{child}</em>;
      case "underline":
        return <u>{child}</u>;
      case "strike":
        return <s>{child}</s>;
      case "code":
        return <code>{child}</code>;
      case "highlight":
        return <mark className="rounded bg-primary/25 px-1 text-foreground">{child}</mark>;
      case "link": {
        const href = safeHref(mark.attrs?.href);
        if (!href) return child;
        return href.startsWith("/") ? (
          <Link href={href}>{child}</Link>
        ) : (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {child}
          </a>
        );
      }
      default:
        return child;
    }
  }, text);
}

function renderChildren(nodes?: RichNode[]): ReactNode[] {
  return (nodes ?? []).map((node, index) => renderNode(node, index));
}

function renderNode(node: RichNode, key: number): ReactNode {
  const children = renderChildren(node.content);

  switch (node.type) {
    case "text":
      return <span key={key}>{applyMarks(node.text ?? "", node.marks)}</span>;
    case "paragraph":
      return <p key={key}>{children}</p>;
    case "heading": {
      const level = Math.min(Math.max(Number(node.attrs?.level) || 2, 2), 4);
      const Tag = `h${level}` as "h2" | "h3" | "h4";
      return <Tag key={key}>{children}</Tag>;
    }
    case "bulletList":
      return <ul key={key}>{children}</ul>;
    case "orderedList":
      return <ol key={key}>{children}</ol>;
    case "listItem":
      return <li key={key}>{children}</li>;
    case "blockquote":
      return <blockquote key={key}>{children}</blockquote>;
    case "codeBlock":
      return (
        <pre key={key}>
          <code>{children}</code>
        </pre>
      );
    case "horizontalRule":
      return <hr key={key} />;
    case "hardBreak":
      return <br key={key} />;
    case "image": {
      const src = safeImage(node.attrs?.src);
      if (!src) return null;
      const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
      // eslint-disable-next-line @next/next/no-img-element
      return <img key={key} src={src} alt={alt} loading="lazy" className="rounded-lg" />;
    }
    case "youtube": {
      const id = youtubeId(node.attrs?.src);
      if (!id) return null;
      return (
        <div key={key} className="not-prose my-6 aspect-video">
          <iframe
            className="h-full w-full rounded-lg"
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title="YouTube video"
            loading="lazy"
            allowFullScreen
          />
        </div>
      );
    }
    case "table":
      return (
        <div key={key} className="not-prose my-6 overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <tbody>{children}</tbody>
          </table>
        </div>
      );
    case "tableRow":
      return (
        <tr key={key} className="border-t border-border first:border-t-0">
          {children}
        </tr>
      );
    case "tableHeader":
      return (
        <th key={key} className="bg-muted px-4 py-3 font-semibold text-foreground">
          {children}
        </th>
      );
    case "tableCell":
      return (
        <td key={key} className="px-4 py-3 text-body">
          {children}
        </td>
      );
    default:
      return <span key={key}>{children}</span>;
  }
}

export function RichContent({ content }: { content: unknown }) {
  const doc = content as RichNode | null | undefined;
  if (!doc || !Array.isArray(doc.content)) return null;
  return <div className="prose prose-lg max-w-none">{renderChildren(doc.content)}</div>;
}