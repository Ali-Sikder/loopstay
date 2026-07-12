import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { GUIDE_CATEGORIES, GUIDE_CATEGORY_LABEL } from "@/lib/guide";
import EmptyState from "@/components/ui/EmptyState";
import {
  BookIcon, BuildingIcon, MapPinIcon, BellIcon, LifeBuoyIcon, ConciergeBellIcon, SparklesIcon,
} from "@/components/ui/Icon";
import GuestPageHeader from "../GuestPageHeader";

// Visual identity per guide category — olive supports guide/local content.
const CATEGORY_META: Record<string, { icon: typeof BookIcon; tile: string }> = {
  HOTEL_INFO: { icon: BuildingIcon, tile: "bg-mint text-forest" },
  FACILITIES: { icon: SparklesIcon, tile: "bg-violet-50 text-violet-700" },
  POLICIES: { icon: BookIcon, tile: "bg-sky-50 text-sky-700" },
  TRANSPORT: { icon: MapPinIcon, tile: "bg-amber-50 text-amber-800" },
  LOCAL_AREA: { icon: MapPinIcon, tile: "bg-violet-50 text-violet-700" },
  FAQ: { icon: ConciergeBellIcon, tile: "bg-cream text-forest-500" },
  EMERGENCY: { icon: BellIcon, tile: "bg-red-50 text-red-600" },
  OTHER: { icon: LifeBuoyIcon, tile: "bg-slate-100 text-slate-600" },
};

export default async function GuestGuidePage(props: { params: Promise<{ hotelSlug: string }> }) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) redirect(`/g/${params.hotelSlug}`);

  const hotel = await prisma.hotel.findUnique({ where: { slug: session.hotelSlug }, select: { id: true, featureGuideEnabled: true } });

  if (!hotel?.featureGuideEnabled) {
    return (
      <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
        <GuestPageHeader backHref={`/g/${params.hotelSlug}/portal`} backLabel="Back to portal" title="Hotel guide" />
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
    <main className="mx-auto min-h-screen max-w-md px-4 py-6 sm:px-5">
      <GuestPageHeader
        backHref={`/g/${params.hotelSlug}/portal`}
        backLabel="Back to portal"
        title="Hotel guide"
        subtitle="Everything worth knowing about your stay"
      />

      {byCategory.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<BookIcon />}
            title="The hotel guide isn't available yet."
            description="Check back soon — the team is still putting it together."
          />
        </div>
      ) : (
        <div className="mt-6 space-y-7">
          {byCategory.map((group) => {
            const meta = CATEGORY_META[group.category] ?? CATEGORY_META.OTHER;
            const Icon = meta.icon;
            return (
              <section key={group.category}>
                <div className="mb-3 flex items-center gap-2.5">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${meta.tile}`}>
                    <Icon width={16} height={16} />
                  </span>
                  <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    {GUIDE_CATEGORY_LABEL[group.category]}
                  </h2>
                </div>
                <ul className="space-y-2.5">
                  {group.items.map((item) => (
                    <li key={item.id} className="rounded-2xl border border-mist bg-white p-4 shadow-card">
                      <p className="text-sm font-semibold text-ink">{item.title}</p>
                      <p className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">{item.body}</p>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
