import Link from "next/link";

export function Brand() {
  return (
    <Link
      href="/"
      className="font-heading text-sm uppercase tracking-[0.2em] text-foreground"
    >
      <span className="font-light">Shishir</span> <span className="font-bold">Shahi</span>
    </Link>
  );
}