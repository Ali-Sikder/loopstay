import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import EmptyState from "@/components/ui/EmptyState";
import { BookIcon } from "@/components/ui/Icon";

export default async function GuestGuidePage(props: { params: Promise<{ hotelSlug: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) redirect(`/g/${params.hotelSlug}`);

  const hotel = await prisma.hotel.findUnique({ where: { slug: session.hotelSlug }, select: { id: true, featureGuideEnabled: true } });

  if (!hotel?.featureGuideEnabled) {
    return (
      <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
        <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">← Back to portal</Link>
        <h1 className="mt-3 text-xl font-semibold">Hotel guide</h1>
        <div className="mt-6"><EmptyState title="The hotel guide isn't available for this hotel." /></div>
      </main>
    );
  }

  const items = await prisma.guideItem.findMany({
    where: { hotelId: hotel.id, published: true },
    orderBy: [{ category: "asc" }, { sortOrder: "asc" }, { title: "asc" }],
  });

  const byCategory = GUIDE_CATEGORIES.map((category) => ({
    category,
    items: items.filter((i) => i.category === category),
  })).filter((group) => group.items.length > 0);

  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
      <Link href={`/g/${params.hotelSlug}/portal`} className="text-sm text-brand hover:underline">
        ← Back to portal
      </Link>
      <h1 className="mt-3 text-xl font-semibold">Hotel guide</h1>

      {byCategory.length === 0 ? (
        <div className="mt-6"><EmptyState icon={<BookIcon />} title="The hotel guide isn't available yet." /></div>
      ) : (
        <div className="mt-6 space-y-6">
          {byCategory.map((group) => (
            <section key={group.category}>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                {GUIDE_CATEGORY_LABEL[group.category]}
              </h2>
              <ul className="space-y-3">
                {group.items.map((item) => (
                  <li key={item.id} className="rounded-xl border border-slate-200 bg-white p-4">
                    <p className="font-medium text-slate-800">{item.title}</p>
                    <p className="mt-1 text-sm text-slate-600 whitespace-pre-wrap">{item.body}</p>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </main>
  );
}
