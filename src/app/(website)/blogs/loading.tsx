import { Container } from "@/components/ui/section";
import { Skeleton } from "@/components/ui/skeleton";

export default function BlogsLoading() {
  return (
    <Container className="py-16">
      <Skeleton className="h-12 w-48" />
      <Skeleton className="mt-8 h-11 w-full max-w-md" />
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-80" />
        ))}
      </div>
    </Container>
  );
}