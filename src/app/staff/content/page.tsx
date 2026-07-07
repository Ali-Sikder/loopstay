import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { buttonClasses } from "@/components/ui/Button";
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
      <div>
        <PageHeader title="Content" />
        <EmptyState title="No access" description={`Your role (${session.role}) does not have access to hotel content.`} />
      </div>
    );
  }

  const hotel = await prisma.hotel.findUniqueOrThrow({ where: { id: session.hotelId } });
  const galleryImages = await prisma.hotelGalleryImage.findMany({
    where: { hotelId: session.hotelId },
    orderBy: { sortOrder: "asc" },
  });
  const editable = canEditContent(session.role);

  return (
    <div>
      <PageHeader
        title="Hotel content"
        description="Guest-facing branding and information shown in the guest portal."
        action={
          <a href={`/g/${hotel.slug}`} target="_blank" rel="noopener noreferrer" className={buttonClasses("secondary", "sm")}>
            Preview guest portal ↗
          </a>
        }
      />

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
        <Card>
          <div className="space-y-4">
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
        </Card>
      )}
    </div>
  );
}
