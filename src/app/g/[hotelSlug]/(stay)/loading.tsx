import { SkeletonPage } from "@/components/ui/Skeleton";

export default function GuestLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-md px-4 py-8 sm:px-5">
      <SkeletonPage cards={3} />
    </main>
  );
}
