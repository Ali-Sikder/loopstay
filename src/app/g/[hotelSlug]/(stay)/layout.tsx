import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getGuestSession } from "@/lib/guest-session";
import { safeBrandColor, safeSecondaryColor } from "@/lib/branding";
import GuestBottomNav from "./GuestBottomNav";

// Shared shell for every signed-in guest page. The stay-access security model
// is unchanged: pages still perform their own session + hotel checks; this
// layout only adds chrome (branding vars + bottom navigation).
export default async function GuestStayLayout(props: {
  children: React.ReactNode;
  params: Promise<{ hotelSlug: string }>;
}) {
  const params = await props.params;
  const session = await getGuestSession();
  if (!session || session.hotelSlug !== params.hotelSlug) redirect(`/g/${params.hotelSlug}`);

  const hotel = await prisma.hotel.findUnique({
    where: { slug: session.hotelSlug },
    select: {
      brandColor: true,
      secondaryColor: true,
      featureGuestRequestsEnabled: true,
      featureGuideEnabled: true,
      featureGuestOrderingEnabled: true,
      featureFeedbackEnabled: true,
    },
  });

  return (
    <div
      className="min-h-screen bg-ivory"
      style={{
        ["--brand-color" as string]: safeBrandColor(hotel?.brandColor),
        ["--brand-secondary-color" as string]: safeSecondaryColor(hotel?.secondaryColor),
      }}
    >
      <div className="pb-24">{props.children}</div>
      <GuestBottomNav
        hotelSlug={params.hotelSlug}
        showRequests={!!hotel?.featureGuestRequestsEnabled}
        showGuide={!!hotel?.featureGuideEnabled}
        showOrders={!!hotel?.featureGuestOrderingEnabled}
        showFeedback={!!hotel?.featureFeedbackEnabled}
      />
    </div>
  );
}
