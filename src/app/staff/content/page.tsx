import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canViewContent, canEditContent } from "@/lib/staff-session";
import ContentForm from "./ContentForm";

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
  const editable = canEditContent(session.role);

  return (
    <main className="mx-auto max-w-2xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold">Hotel content</h1>
        <p className="text-sm text-slate-500">Guest-facing branding and information shown in the guest portal.</p>
      </div>

      {editable ? (
        <ContentForm
          hotel={{
            name: hotel.name,
            brandColor: hotel.brandColor,
            logoUrl: hotel.logoUrl,
            coverImageUrl: hotel.coverImageUrl,
            wifiInfo: hotel.wifiInfo,
            parkingInfo: hotel.parkingInfo,
            breakfastInfo: hotel.breakfastInfo,
            checkoutInfo: hotel.checkoutInfo,
            emergencyInfo: hotel.emergencyInfo,
          }}
        />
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
            {INFO_FIELDS.map((f) => (
              <div key={f.key} className="bg-white p-4">
                <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">{f.label}</dt>
                <dd className="mt-1 text-sm text-slate-800">{hotel[f.key] || "—"}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </main>
  );
}
