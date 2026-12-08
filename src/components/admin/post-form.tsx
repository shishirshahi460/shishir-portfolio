"use client";

import { useActionState, useEffect, useState, type ChangeEvent, type ReactNode } from "react";
import { toast } from "sonner";
import { ImagePlus, Save, X } from "lucide-react";
import { saveBlogPost, type PostFormState } from "@/actions/blog";
import { Card } from "@/components/admin/ui";
import { DateTimeField } from "@/components/admin/date-time-field";
import { RichTextEditor } from "@/components/admin/rich-text-editor";
import { buttonClass } from "@/components/ui/button";
import { slugify } from "@/lib/slug";
import { uploadImageFile } from "@/lib/upload-client";
import type { AdminPost, PostStatus } from "@/types/blog-admin";

const initialState: PostFormState = { ok: false, message: "" };
const emptyDoc = { type: "doc", content: [{ type: "paragraph" }] };

const inputClass =
  "w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/20";

function Label({ htmlFor, children, hint }: { htmlFor?: string; children: ReactNode; hint?: string }) {
  return (
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {children}
      </label>
      {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
    </div>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1.5 text-xs text-destructive">{message}</p> : null;
}

export function PostForm({
  post,
  categories,
  tagSuggestions,
}: {
  post?: AdminPost;
  categories: { id: string; name: string }[];
  tagSuggestions: string[];
}) {
  const [state, action, pending] = useActionState(saveBlogPost, initialState);

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [content, setContent] = useState<unknown>(post?.content ?? emptyDoc);
  const [categoryId, setCategoryId] = useState(post?.categoryId ?? "");
  const [tags, setTags] = useState((post?.tags ?? []).join(", "));
  const [status, setStatus] = useState<PostStatus>(post?.status ?? "draft");
  const [featured, setFeatured] = useState(post?.featured ?? false);
  const [cover, setCover] = useState(post?.cover ?? { url: "", publicId: "", alt: "" });
  const [uploading, setUploading] = useState(false);
  const [seoTitle, setSeoTitle] = useState(post?.seo.title ?? "");
  const [seoDescription, setSeoDescription] = useState(post?.seo.description ?? "");
  const [seoOgImage, setSeoOgImage] = useState(post?.seo.ogImage ?? "");

  useEffect(() => {
    if (!state.message) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);

  const err = (name: string) => state.errors?.[name]?.[0];

  const onCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const image = await uploadImageFile(file);
      setCover((c) => ({ url: image.url, publicId: image.publicId, alt: c.alt || title }));
      toast.success("Cover image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const submitLabel =
    status === "published" ? (post ? "Update & publish" : "Publish") : status === "scheduled" ? "Schedule" : "Save draft";

  return (
    <form action={action} className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_21rem]">
      <input type="hidden" name="id" value={post?.id ?? ""} />
      <input type="hidden" name="content" value={JSON.stringify(content)} />
      <input type="hidden" name="coverUrl" value={cover.url} />
      <input type="hidden" name="coverPublicId" value={cover.publicId} />

      {/* Main */}
      <div className="min-w-0 space-y-6">
        <div>
          <Label htmlFor="title">Title</Label>
          <input
            id="title"
            name="title"
            value={title}
            required
            maxLength={160}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value));
            }}
            className={`${inputClass} text-lg font-semibold`}
            placeholder="Post title"
          />
          <FieldError message={err("title")} />
        </div>

        <div>
          <Label htmlFor="slug" hint="Used in the URL">Slug</Label>
          <div className="flex items-center rounded-md border border-input bg-card focus-within:border-primary">
            <span className="select-none pl-3 text-sm text-muted-foreground">/blogs/</span>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(e) => {
                setSlugTouched(true);
                setSlug(e.target.value.toLowerCase());
              }}
              className="w-full bg-transparent px-1 py-2.5 text-sm text-foreground outline-none"
              placeholder="auto-generated-from-title"
            />
          </div>
          <FieldError message={err("slug")} />
        </div>

        <div>
          <Label htmlFor="excerpt" hint={`${excerpt.length}/400`}>Excerpt</Label>
          <textarea
            id="excerpt"
            name="excerpt"
            rows={3}
            maxLength={400}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className={inputClass}
            placeholder="Short summary shown on blog cards and in search results"
          />
          <FieldError message={err("excerpt")} />
        </div>

        <div>
          <Label>Content</Label>
          <RichTextEditor initialContent={post?.content ?? null} onChange={setContent} />
          <FieldError message={err("content")} />
        </div>
      </div>

      {/* Sidebar */}
      <aside className="space-y-6">
        <Card className="space-y-4 p-5">
          <div>
            <Label htmlFor="status">Status</Label>
            <select
              id="status"
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as PostStatus)}
              className={inputClass}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="scheduled">Scheduled</option>
            </select>
          </div>

          {status === "scheduled" ? (
            <DateTimeField name="scheduledFor" label="Publish on" defaultIso={post?.scheduledFor} error={err("scheduledFor")} />
          ) : (
            <DateTimeField name="publishedAt" label="Published date (optional)" defaultIso={post?.publishedAt} error={err("publishedAt")} />
          )}

          <label className="flex items-center gap-2 text-sm text-foreground">
            <input
              type="checkbox"
              name="featured"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[var(--primary)]"
            />
            Featured post
          </label>

          <button type="submit" disabled={pending || uploading} className={buttonClass("primary", "w-full")}>
            <Save size={16} />
            {pending ? "Saving..." : submitLabel}
          </button>

          {post && post.status === "published" && (
            <a
              href={`/blogs/${post.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-sm text-primary hover:underline"
            >
              View live post
            </a>
          )}
        </Card>

        <Card className="space-y-4 p-5">
          <div>
            <Label htmlFor="categoryId">Category</Label>
            <select id="categoryId" name="categoryId" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className={inputClass}>
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="tags" hint="Comma separated">Tags</Label>
            <input id="tags" name="tags" list="tag-suggestions" value={tags} onChange={(e) => setTags(e.target.value)} className={inputClass} placeholder="career, nepal, react" />
            <datalist id="tag-suggestions">
              {tagSuggestions.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
        </Card>

        <Card className="space-y-4 p-5">
          <p className="text-sm font-medium text-foreground">Cover image</p>
          {cover.url ? (
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={cover.url} alt={cover.alt} className="aspect-video w-full rounded-md border border-border bg-muted object-contain" />
              <button
                type="button"
                aria-label="Remove cover image"
                onClick={() => setCover({ url: "", publicId: "", alt: "" })}
                className="absolute right-2 top-2 rounded-full bg-background/90 p-1.5 text-foreground shadow hover:text-destructive"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground hover:border-primary hover:text-primary">
              <ImagePlus size={22} />
              {uploading ? "Uploading..." : "Upload image (JPG, PNG, WebP, GIF, max 4 MB)"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" onChange={onCover} disabled={uploading} />
            </label>
          )}
          <div>
            <Label htmlFor="coverAlt" hint="For accessibility">Alt text</Label>
            <input id="coverAlt" name="coverAlt" value={cover.alt} onChange={(e) => setCover((c) => ({ ...c, alt: e.target.value }))} className={inputClass} placeholder="Describe the image" />
          </div>
          <FieldError message={err("coverUrl")} />
        </Card>

        <Card className="space-y-4 p-5">
          <p className="text-sm font-medium text-foreground">SEO</p>
          <div>
            <Label htmlFor="seoTitle" hint={`${seoTitle.length}/70`}>SEO title</Label>
            <input id="seoTitle" name="seoTitle" value={seoTitle} maxLength={70} onChange={(e) => setSeoTitle(e.target.value)} className={inputClass} placeholder="Defaults to the post title" />
          </div>
          <div>
            <Label htmlFor="seoDescription" hint={`${seoDescription.length}/170`}>Meta description</Label>
            <textarea id="seoDescription" name="seoDescription" rows={3} maxLength={170} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} className={inputClass} placeholder="Defaults to the excerpt" />
          </div>
          <div>
            <Label htmlFor="seoOgImage" hint="Optional">Social share image URL</Label>
            <input id="seoOgImage" name="seoOgImage" value={seoOgImage} onChange={(e) => setSeoOgImage(e.target.value)} className={inputClass} placeholder="Defaults to the cover image" />
            <FieldError message={err("seoOgImage")} />
          </div>
        </Card>
      </aside>
    </form>
  );
}