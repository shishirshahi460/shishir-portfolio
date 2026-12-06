import { AdminPageHeader } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";
import { getTaxonomy } from "@/services/admin-blog";

export const metadata = { title: "New post" };
export const dynamic = "force-dynamic";

export default async function NewPostPage() {
  await requireAdmin();
  const { categories, tags } = await getTaxonomy();

  return (
    <div>
      <AdminPageHeader title="New post" description="Write a new blog post." />
      <PostForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        tagSuggestions={tags.map((t) => t.name)}
      />
    </div>
  );
}