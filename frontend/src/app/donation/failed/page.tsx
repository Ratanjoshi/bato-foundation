import { Suspense } from "react";
import { DonationFailedContent } from "../DonationFailedContent";

export default function DonationFailedPage() {
  return (
    <Suspense fallback={null}>
      <DonationFailedContent />
    </Suspense>
  );
}
