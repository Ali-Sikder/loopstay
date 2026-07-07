import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { getHotelUsage } from "@/lib/platform-usage";
import { roomsRemaining, staffRemaining, limitUsageLevel } from "@/lib/limits";
import { formatDate } from "@/lib/crm";
import HotelCrmForm, { HotelCrmValues } from "./HotelCrmForm";
import SubscriptionForm, { SubscriptionValues } from "./SubscriptionForm";

function toDateInputValue(date: Date | null): string {
  if (!date) return "";
  return date.toISOString().slice(0, 10);
}

const LEVEL_BADGE: Record<string, string> = {
  ok: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  over: "bg-red-50 text-red-700 border-red-200",
};

export default async function HotelDetailPage({ params }: { params: { hotelId: string } }) {
  const session = await getStaffSession();
  if (!session) redirect("/staff/login");
  if (!canAccessPlatform(session.role)) redirect("/staff/dashboard");

  const hotel = await prisma.hotel.findUnique({
    where: { id: params.hotelId },
    include: { subscription: true },
  });
  if (!hotel) notFound();

  const usage = await getHotelUsage(hotel.id);
  const roomLevel = limitUsageLevel(usage.roomCount, hotel.subscription?.roomLimit ?? null);
  const staffLevel = limitUsageLevel(usage.staffCount, hotel.subscription?.staffLimit ?? null);
  const roomsLeft = roomsRemaining(hotel.subscription, usage.roomCount);
  const staffLeft = staffRemaining(hotel.subscription, usage.staffCount);

  const crmValues: HotelCrmValues = {
    name: hotel.name, slug: hotel.slug,
    status: hotel.status ?? "", accountHealth: hotel.accountHealth ?? "", hotelType: hotel.hotelType ?? "",
    salesStatus: hotel.salesStatus ?? "", contractSigned: !!hotel.contractSigned,
    address: hotel.address ?? "", website: hotel.website ?? "",
    contactName: hotel.contactName ?? "", contactEmail: hotel.contactEmail ?? "", contactPhone: hotel.contactPhone ?? "",
    declaredRoomCount: hotel.declaredRoomCount?.toString() ?? "",
    leadSource: hotel.leadSource ?? "",
    lastContactedAt: toDateInputValue(hotel.lastContactedAt), nextFollowUpAt: toDateInputValue(hotel.nextFollowUpAt), goLiveAt: toDateInputValue(hotel.goLiveAt),
    churnReason: hotel.churnReason ?? "", internalNotes: hotel.internalNotes ?? "",
    featureGuestRequestsEnabled: hotel.featureGuestRequestsEnabled, featureFeedbackEnabled: hotel.featureFeedbackEnabled,
    featureGuideEnabled: hotel.featureGuideEnabled, featureBrandingEnabled: hotel.featureBrandingEnabled,
    featureStaffTasksEnabled: hotel.featureStaffTasksEnabled, featureSupportTicketsEnabled: hotel.featureSupportTicketsEnabled,
    featureGuestOrderingEnabled: hotel.featureGuestOrderingEnabled,
    onboardingHotelCreated: hotel.onboardingHotelCreated, onboardingRoomsAdded: hotel.onboardingRoomsAdded,
    onboardingStaffAdded: hotel.onboardingStaffAdded, onboardingBrandingUploaded: hotel.onboardingBrandingUploaded,
    onboardingGuideCompleted: hotel.onboardingGuideCompleted, onboardingQrReady: hotel.onboardingQrReady,
    onboardingManagerTrained: hotel.onboardingManagerTrained, onboardingGoLive: hotel.onboardingGoLive,
  };

  const subscriptionValues: SubscriptionValues = {
    planName: hotel.subscription?.planName ?? "", monthlyPrice: hotel.subscription?.monthlyPrice?.toString() ?? "",
    billingCycle: hotel.subscription?.billingCycle ?? "", status: hotel.subscription?.status ?? "",
    trialStartAt: toDateInputValue(hotel.subscription?.trialStartAt ?? null),
    trialEndAt: toDateInputValue(hotel.subscription?.trialEndAt ?? null),
    nextBillingAt: toDateInputValue(hotel.subscription?.nextBillingAt ?? null),
    roomLimit: hotel.subscription?.roomLimit?.toString() ?? "", staffLimit: hotel.subscription?.staffLimit?.toString() ?? "",
    featureNotes: hotel.subscription?.featureNotes ?? "",
  };

  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{hotel.name}</h1>
          <p className="text-sm text-slate-500">/g/{hotel.slug}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/g/${hotel.slug}`} target="_blank" rel="noopener noreferrer"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:border-slate-400">
            Preview guest portal ↗
          </Link>
          <Link href={`/staff/platform/hotels/${hotel.id}/rooms`}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:border-slate-400">Rooms</Link>
          <Link href={`/staff/platform/hotels/${hotel.id}/staff`}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:border-slate-400">Staff</Link>
          <Link href={`/staff/platform/hotels/${hotel.id}/notes`}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:border-slate-400">Notes</Link>
        </div>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-4">
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Rooms</dt>
          <dd className="mt-1 text-sm text-slate-800">
            {usage.roomCount}{hotel.subscription?.roomLimit != null ? ` / ${hotel.subscription.roomLimit}` : " / unlimited"}
          </dd>
          {roomLevel !== "ok" ? (
            <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${LEVEL_BADGE[roomLevel]}`}>
              {roomLevel === "over" ? "Over limit" : "Near limit"}
            </span>
          ) : roomsLeft !== null ? <p className="mt-1 text-xs text-slate-400">{roomsLeft} remaining</p> : null}
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Staff</dt>
          <dd className="mt-1 text-sm text-slate-800">
            {usage.staffCount}{hotel.subscription?.staffLimit != null ? ` / ${hotel.subscription.staffLimit}` : " / unlimited"}
          </dd>
          {staffLevel !== "ok" ? (
            <span className={`mt-1 inline-block rounded-full border px-2 py-0.5 text-xs font-medium ${LEVEL_BADGE[staffLevel]}`}>
              {staffLevel === "over" ? "Over limit" : "Near limit"}
            </span>
          ) : staffLeft !== null ? <p className="mt-1 text-xs text-slate-400">{staffLeft} remaining</p> : null}
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Active stays</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.activeStayCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Open requests</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.openRequestCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Open feedback</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.openFeedbackCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Overdue tasks</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.overdueTaskCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Open tickets</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.openTicketCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Open orders</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.openOrderCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Menu items</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.menuItemCount}</dd>
        </div>
        <div className="bg-white p-4">
          <dt className="text-xs font-medium uppercase tracking-wide text-slate-400">Last activity</dt>
          <dd className="mt-1 text-sm text-slate-800">{usage.lastActivityAt ? formatDate(usage.lastActivityAt) : "—"}</dd>
        </div>
      </div>

      <div className="space-y-6">
        <SubscriptionForm hotelId={hotel.id} subscription={subscriptionValues} />
        <HotelCrmForm hotelId={hotel.id} hotel={crmValues} />
      </div>
    </main>
  );
}
