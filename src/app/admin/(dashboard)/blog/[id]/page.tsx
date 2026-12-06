import { notFound } from "next/navigation";
import { AdminPageHeader } from "@/components/admin/ui";
import { PostForm } from "@/components/admin/post-form";
import { requireAdmin } from "@/lib/auth";
import { getAdminPost, getTaxonomy } from "@/services/admin-blog";

export const metadata = { title: "Edit post" };
export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;

  const [post, taxonomy] = await Promise.all([getAdminPost(id), getTaxonomy()]);
  if (!post) notFound();

  return (
    <div>
      <AdminPageHeader title="Edit post" description={post.title} />
      {sp.created && (
        <p className="mb-6 rounded-md border border-primary/40 bg-primary/10 px-4 py-3 text-sm text-primary">
          Post created. You can keep editing it here.
        </p>
      )}
      <PostForm
        key={post.id}
        post={post}
        categories={taxonomy.categories.map((c) => ({ id: c.id, name: c.name }))}
        tagSuggestions={taxonomy.tags.map((t) => t.name)}
      />
    </div>
  );
}