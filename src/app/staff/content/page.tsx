import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import ContentForm from "./ContentForm";
import GalleryManager from "./GalleryManager";

const INFO_FIELDS: { key: "wifiInfo" | "parkingInfo" | "breakfastInfo" | "checkoutInfo" | "emergencyInfo"; label: string }[] = [
  { key: "wifiInfo", label: "Wi-Fi info" },
  { key: "parkingInfo", label: "Parking info" },
  { key: "breakfastInfo", label: "Breakfast info" },
  { key: "checkoutInfo", label: "Checkout info" },
  { key: "emergencyInfo", label: "Emergency info" },
];

export default async function StaffContentPage() {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canViewContent(session.role)) {
    return (
      <main className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="text-xl font-semibold">Content</h1>
        <p className="mt-2 text-sm text-slate-600">Your role ({session.role}) does not have access to hotel content.</p>
      </main>
    );
  }

  const hotel = await prisma.hotel.findUniqueOrThrow({ where: { id: session.hotelId } });
  const galleryImages = await prisma.hotelGalleryImage.findMany({
    where: { hotelId: session.hotelId },
    orderBy: { sortOrder: "asc" },
  });
  const editable = canEditContent(session.role);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Hotel content</h1>
          <p className="text-sm text-slate-500">Guest-facing branding and information shown in the guest portal.</p>
        </div>
        <Link
          href={`/g/${hotel.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-slate-400"
        >
          Preview guest portal ↗
        </Link>
      </div>

      {editable ? (
        <div className="space-y-6">
          <ContentForm
            hotel={{
              name: hotel.name,
              brandColor: hotel.brandColor,
              secondaryColor: hotel.secondaryColor,
              logoUrl: hotel.logoUrl,
              coverImageUrl: hotel.coverImageUrl,
              wifiInfo: hotel.wifiInfo,
              parkingInfo: hotel.parkingInfo,
              breakfastInfo: hotel.breakfastInfo,
              checkoutInfo: hotel.checkoutInfo,
              emergencyInfo: hotel.emergencyInfo,
            }}
          />
          <GalleryManager images={galleryImages.map((img) => ({ id: img.id, url: img.url }))} />
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Your role ({session.role}) can view this content but not edit it.</p>
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2">
            <div className="bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Hotel name</dt>
              <dd className="mt-1 text-sm text-slate-800">{hotel.name}</dd>
            </div>
            <div className="bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Brand color</dt>
              <dd className="mt-1 text-sm text-slate-800">{hotel.brandColor}</dd>
            </div>
            <div className="bg-white p-4">
              <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Secondary color</dt>
              <dd className="mt-1 text-sm text-slate-800">{hotel.secondaryColor || "—"}</dd>
            </div>
            {INFO_FIELDS.map((f) => (
              <div key={f.key} className="bg-white p-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{f.label}</dt>
                <dd className="mt-1 text-sm text-slate-800">{hotel[f.key] || "—"}</dd>
              </div>
            ))}
          </dl>
          {hotel.logoUrl ? (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">Logo</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hotel.logoUrl} alt="Hotel logo" className="h-14 w-auto rounded" />
            </div>
          ) : null}
          {hotel.coverImageUrl ? (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">Cover image</p>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={hotel.coverImageUrl} alt="Cover" className="h-32 w-full rounded object-cover" />
            </div>
          ) : null}
          {galleryImages.length > 0 ? (
            <div>
              <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-400">Gallery</p>
              <div className="grid grid-cols-3 gap-2">
                {galleryImages.map((img) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={img.id} src={img.url} alt="" className="h-20 w-full rounded object-cover" />
                ))}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </main>
  );
}
