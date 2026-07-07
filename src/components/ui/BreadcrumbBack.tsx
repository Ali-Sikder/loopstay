import Link from "next/link";

export default function BreadcrumbBack({ href, label }: { href: string; label: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
      <span aria-hidden>←</span> {label}
    </Link>
  );
}
