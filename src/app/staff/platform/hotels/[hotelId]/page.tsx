import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getStaffSession, canAccessPlatform } from "@/lib/staff-session";
import { getHotelUsage } from "@/lib/platform-usage";
import { roomsRemaining, staffRemaining, limitUsageLevel } from "@/lib/limits";
import { formatDate, CRM_NOTE_TYPE_LABEL } from "@/lib/crm";
import PageHeader from "@/components/ui/PageHeader";
import Badge from "@/components/ui/Badge";
import StatCard from "@/components/ui/StatCard";
import Tabs from "@/components/ui/Tabs";
import { buttonClasses } from "@/components/ui/Button";
import { BedIcon, InboxIcon, StarIcon, ShoppingBagIcon, LifeBuoyIcon, CheckSquareIcon } from "@/components/ui/Icon";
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
    include: {
      subscription: true,
      crmNotes: { orderBy: { createdAt: "desc" }, take: 5 },
    },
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

  const limitsPanel = (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Rooms</p>
        <p className="mt-1 text-lg font-semibold text-slate-800">
          {usage.roomCount}{hotel.subscription?.roomLimit != null ? ` / ${hotel.subscription.roomLimit}` : " / unlimited"}
        </p>
        {roomLevel !== "ok" ? (
          <Badge tone={LEVEL_BADGE[roomLevel]} className="mt-2">{roomLevel === "over" ? "Over limit" : "Near limit"}</Badge>
        ) : roomsLeft !== null ? <p className="mt-1 text-xs text-slate-400">{roomsLeft} remaining</p> : <p className="mt-1 text-xs text-slate-400">Unlimited</p>}
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Staff</p>
        <p className="mt-1 text-lg font-semibold text-slate-800">
          {usage.staffCount}{hotel.subscription?.staffLimit != null ? ` / ${hotel.subscription.staffLimit}` : " / unlimited"}
        </p>
        {staffLevel !== "ok" ? (
          <Badge tone={LEVEL_BADGE[staffLevel]} className="mt-2">{staffLevel === "over" ? "Over limit" : "Near limit"}</Badge>
        ) : staffLeft !== null ? <p className="mt-1 text-xs text-slate-400">{staffLeft} remaining</p> : <p className="mt-1 text-xs text-slate-400">Unlimited</p>}
      </div>
      <p className="sm:col-span-2 text-xs text-slate-400">
        Limits are set on the Subscription tab. Room/staff creation from{" "}
        <Link href={`/staff/platform/hotels/${hotel.id}/rooms`} className="text-brand hover:underline">Rooms</Link>{" "}
        and <Link href={`/staff/platform/hotels/${hotel.id}/staff`} className="text-brand hover:underline">Staff</Link>{" "}
        is blocked once a limit is reached.
      </p>
    </div>
  );

  const notesPanel = (
    <div className="space-y-3">
      {hotel.crmNotes.length === 0 ? (
        <p className="text-sm text-slate-400">No notes yet.</p>
      ) : (
        <ul className="space-y-2">
          {hotel.crmNotes.map((n) => (
            <li key={n.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>{CRM_NOTE_TYPE_LABEL[n.noteType] || n.noteType} · {n.createdByName} · {formatDate(n.createdAt)}</span>
                {n.followUpAt ? <span className="text-amber-600">Follow up {formatDate(n.followUpAt)}</span> : null}
              </div>
              <p className="mt-2 text-sm text-slate-700">{n.body}</p>
            </li>
          ))}
        </ul>
      )}
      <Link href={`/staff/platform/hotels/${hotel.id}/notes`} className={buttonClasses("secondary", "sm")}>View all notes</Link>
    </div>
  );

  const usagePanel = (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <StatCard label="Active stays" value={usage.activeStayCount} icon={<BedIcon />} />
      <StatCard label="Open requests" value={usage.openRequestCount} icon={<InboxIcon />} />
      <StatCard label="Open feedback" value={usage.openFeedbackCount} icon={<StarIcon />} />
      <StatCard label="Overdue tasks" value={usage.overdueTaskCount} tone="red" icon={<CheckSquareIcon />} />
      <StatCard label="Open tickets" value={usage.openTicketCount} icon={<LifeBuoyIcon />} />
      <StatCard label="Open orders" value={usage.openOrderCount} icon={<ShoppingBagIcon />} />
      <StatCard label="Menu items" value={usage.menuItemCount} icon={<ShoppingBagIcon />} />
      <StatCard label="Last activity" value={usage.lastActivityAt ? formatDate(usage.lastActivityAt) : "—"} />
    </div>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Platform Admin"
        title={hotel.name}
        description={`/g/${hotel.slug}`}
        back={{ href: "/staff/platform/hotels", label: "Hotels" }}
        action={
          <div className="flex flex-wrap gap-2">
            <Link href={`/g/${hotel.slug}`} target="_blank" rel="noopener noreferrer" className={buttonClasses("secondary", "sm")}>
              Preview guest portal ↗
            </Link>
            <Link href={`/staff/platform/hotels/${hotel.id}/rooms`} className={buttonClasses("secondary", "sm")}>Rooms</Link>
            <Link href={`/staff/platform/hotels/${hotel.id}/staff`} className={buttonClasses("secondary", "sm")}>Staff</Link>
          </div>
        }
      />

      <Tabs
        tabs={[
          { key: "overview", label: "Overview", content: <HotelCrmForm hotelId={hotel.id} hotel={crmValues} /> },
          { key: "subscription", label: "Subscription", content: <SubscriptionForm hotelId={hotel.id} subscription={subscriptionValues} /> },
          { key: "limits", label: "Limits", content: limitsPanel },
          { key: "notes", label: "Notes", content: notesPanel },
          { key: "usage", label: "Usage", content: usagePanel },
        ]}
      />
    </div>
  );
}
