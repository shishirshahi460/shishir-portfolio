"use client";

import { useRef, type ChangeEvent, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import Highlight from "@tiptap/extension-highlight";
import YoutubeExtension from "@tiptap/extension-youtube";
import { TableKit } from "@tiptap/extension-table";
import { toast } from "sonner";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Heading4,
  Highlighter,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo2,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo2,
  Unlink,
  Video,
} from "lucide-react";
import { uploadImageFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

function Btn({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
      className={cn(
        "flex h-8 min-w-8 items-center justify-center rounded px-1.5 text-xs font-medium transition-colors disabled:opacity-40",
        active ? "bg-primary/15 text-primary" : "text-body hover:bg-muted"
      )}
    >
      {children}
    </button>
  );
}

const Sep = () => <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />;

function Toolbar({ editor }: { editor: Editor }) {
  const fileRef = useRef<HTMLInputElement>(null);

  const setLink = () => {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL (https://, mailto: or /path). Leave empty to remove.", previous ?? "https://");
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const onImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const id = toast.loading("Uploading image...");
    try {
      const image = await uploadImageFile(file);
      const alt = window.prompt("Alt text (describe the image for accessibility)", "") ?? "";
      editor.chain().focus().setImage({ src: image.url, alt }).run();
      toast.success("Image added", { id });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed", { id });
    }
  };

  const addVideo = () => {
    const src = window.prompt("YouTube URL");
    if (!src) return;
    editor.commands.setYoutubeVideo({ src: src.trim() });
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-input bg-card px-2 py-1.5">
      <Btn label="Bold" active={editor.isActive("bold")} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold size={16} />
      </Btn>
      <Btn label="Italic" active={editor.isActive("italic")} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic size={16} />
      </Btn>
      <Btn label="Underline" active={editor.isActive("underline")} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <UnderlineIcon size={16} />
      </Btn>
      <Btn label="Strikethrough" active={editor.isActive("strike")} onClick={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough size={16} />
      </Btn>
      <Btn label="Inline code" active={editor.isActive("code")} onClick={() => editor.chain().focus().toggleCode().run()}>
        <Code size={16} />
      </Btn>
      <Btn label="Highlight" active={editor.isActive("highlight")} onClick={() => editor.chain().focus().toggleHighlight().run()}>
        <Highlighter size={16} />
      </Btn>
      <Sep />
      <Btn label="Heading 2" active={editor.isActive("heading", { level: 2 })} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        <Heading2 size={16} />
      </Btn>
      <Btn label="Heading 3" active={editor.isActive("heading", { level: 3 })} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        <Heading3 size={16} />
      </Btn>
      <Btn label="Heading 4" active={editor.isActive("heading", { level: 4 })} onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}>
        <Heading4 size={16} />
      </Btn>
      <Sep />
      <Btn label="Bullet list" active={editor.isActive("bulletList")} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List size={16} />
      </Btn>
      <Btn label="Numbered list" active={editor.isActive("orderedList")} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered size={16} />
      </Btn>
      <Btn label="Quote" active={editor.isActive("blockquote")} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote size={16} />
      </Btn>
      <Btn label="Code block" active={editor.isActive("codeBlock")} onClick={() => editor.chain().focus().toggleCodeBlock().run()}>
        {"{ }"}
      </Btn>
      <Btn label="Divider" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus size={16} />
      </Btn>
      <Sep />
      <Btn label="Link" active={editor.isActive("link")} onClick={setLink}>
        <LinkIcon size={16} />
      </Btn>
      <Btn label="Remove link" disabled={!editor.isActive("link")} onClick={() => editor.chain().focus().unsetLink().run()}>
        <Unlink size={16} />
      </Btn>
      <Btn label="Image" onClick={() => fileRef.current?.click()}>
        <ImagePlus size={16} />
      </Btn>
      <Btn label="YouTube video" onClick={addVideo}>
        <Video size={16} />
      </Btn>
      <Btn label="Table" onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}>
        <TableIcon size={16} />
      </Btn>
      <Sep />
      <Btn label="Undo" disabled={!editor.can().undo()} onClick={() => editor.chain().focus().undo().run()}>
        <Undo2 size={16} />
      </Btn>
      <Btn label="Redo" disabled={!editor.can().redo()} onClick={() => editor.chain().focus().redo().run()}>
        <Redo2 size={16} />
      </Btn>

      {editor.isActive("table") && (
        <div className="mt-1 flex w-full flex-wrap items-center gap-1 border-t border-border pt-1.5 text-xs">
          <span className="px-1 text-muted-foreground">Table:</span>
          <Btn label="Add row below" onClick={() => editor.chain().focus().addRowAfter().run()}>+ Row</Btn>
          <Btn label="Add column right" onClick={() => editor.chain().focus().addColumnAfter().run()}>+ Column</Btn>
          <Btn label="Delete row" onClick={() => editor.chain().focus().deleteRow().run()}>- Row</Btn>
          <Btn label="Delete column" onClick={() => editor.chain().focus().deleteColumn().run()}>- Column</Btn>
          <Btn label="Delete table" onClick={() => editor.chain().focus().deleteTable().run()}>Delete table</Btn>
        </div>
      )}

      <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onImage} />
    </div>
  );
}

export function RichTextEditor({
  initialContent,
  onChange,
}: {
  initialContent: unknown;
  onChange: (doc: unknown) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
        },
      }),
      Highlight,
      ImageExtension.configure({ allowBase64: false }),
      YoutubeExtension.configure({ nocookie: true }),
      TableKit.configure({ table: { resizable: false } }),
    ],
    content: initialContent ?? "",
    editorProps: {
      attributes: {
        class: "prose prose-lg max-w-none min-h-[24rem] px-5 py-4 focus:outline-none",
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.getJSON()),
  });

  if (!editor) {
    return <div className="h-[28rem] animate-pulse rounded-md border border-input bg-card" />;
  }

  return (
    <div className="overflow-hidden rounded-md border border-input bg-background focus-within:border-primary">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
    </div>
  );
}