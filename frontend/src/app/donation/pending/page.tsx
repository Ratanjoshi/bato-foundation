import { Suspense } from "react";
import { DonationPendingContent } from "../DonationPendingContent";

export default function DonationPendingPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-gray-50">
          <p className="text-gray-600">Loading payment status...</p>
        </main>
      }
    >
      <DonationPendingContent />
    </Suspense>
  );
}
