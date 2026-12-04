import { ButtonLink } from "@/components/ui/button";

export function NotFoundView() {
  return (
    <div className="mx-auto flex min-h-[60svh] w-full max-w-xl flex-col items-center justify-center px-6 py-20 text-center">
      <p className="text-6xl font-extrabold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-3 text-muted-foreground">
        The page you are looking for does not exist or may have been moved.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/blogs" variant="outline">
          Read the blog
        </ButtonLink>
      </div>
    </div>
  );
}