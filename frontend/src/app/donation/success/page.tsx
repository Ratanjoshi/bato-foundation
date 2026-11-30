"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, AlertCircle } from "lucide-react";

type DonationStatus = {
  donationCode: string;
  donationStatus: string;
  paymentStatus: string;
  amountPaisa: number;
};

export default function DonationSuccessPage({
  searchParams,
}: {
  searchParams: { donationCode?: string };
}) {
  const donationCode = searchParams.donationCode;

  const [status, setStatus] = useState<
    "loading" | "success" | "pending" | "error"
  >("loading");

  const [donation, setDonation] = useState<DonationStatus | null>(null);

  useEffect(() => {
    if (!donationCode) {
      setStatus("error");
      return;
    }

    const checkDonation = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL;

        if (!apiUrl) {
          throw new Error("API URL is missing");
        }

        const response = await fetch(
          `${apiUrl.replace(/\/+$/, "")}/donation/status/${encodeURIComponent(donationCode)}`,
          { cache: "no-store" },
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error("Unable to find donation");
        }

        setDonation(result.data);

        if (
          result.data.donationStatus === "completed" &&
          result.data.paymentStatus === "completed"
        ) {
          setStatus("success");
        } else if (
          ["failed", "expired", "cancelled"].includes(result.data.paymentStatus)
        ) {
          setStatus("error");
        } else {
          setStatus("pending");
        }
      } catch (error) {
        console.error("Donation status error:", error);
        setStatus("error");
      }
    };

    checkDonation();
  }, [donationCode]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
        {status === "loading" && (
          <>
            <Loader2 className="mx-auto h-16 w-16 animate-spin text-orange-500" />
            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Verifying Your Donation
            </h1>
            <p className="mt-3 text-gray-600">
              Please wait while we confirm your payment.
            </p>
          </>
        )}

        {status === "success" && donation && (
          <>
            <CheckCircle2 className="mx-auto h-20 w-20 text-green-500" />

            <h1 className="mt-5 text-3xl font-bold text-gray-900">
              Thank You for Your Donation!
            </h1>

            <p className="mt-3 text-gray-600">
              Your payment has been successfully verified. Your support helps
              BATO Foundation create a positive impact.
            </p>

            <div className="mt-6 rounded-lg bg-gray-100 p-4">
              <p className="text-sm text-gray-500">Donation Reference</p>
              <p className="mt-1 break-all font-semibold text-gray-800">
                {donation.donationCode}
              </p>

              <p className="mt-4 text-sm text-gray-500">Donation Amount</p>
              <p className="mt-1 text-xl font-bold text-gray-900">
                NPR {(donation.amountPaisa / 100).toLocaleString()}
              </p>

              <p className="mt-3 text-sm font-semibold text-green-600">
                Payment Completed
              </p>
            </div>

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
            >
              Back to Home
            </Link>
          </>
        )}

        {status === "pending" && (
          <>
            <Loader2 className="mx-auto h-16 w-16 text-yellow-500" />

            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Payment Verification Pending
            </h1>

            <p className="mt-3 text-gray-600">
              Your payment has not been confirmed yet. Please wait or contact
              BATO Foundation.
            </p>

            {donationCode && (
              <p className="mt-4 break-all text-sm text-gray-500">
                Reference: {donationCode}
              </p>
            )}

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white"
            >
              Back to Home
            </Link>
          </>
        )}

        {status === "error" && (
          <>
            <AlertCircle className="mx-auto h-16 w-16 text-red-500" />

            <h1 className="mt-5 text-2xl font-bold text-gray-900">
              Unable to Confirm Payment
            </h1>

            <p className="mt-3 text-gray-600">
              We could not confirm your donation. Please contact BATO Foundation
              with your payment reference before making another payment.
            </p>

            {donationCode && (
              <p className="mt-4 break-all text-sm text-gray-500">
                Reference: {donationCode}
              </p>
            )}

            <Link
              href="/"
              className="mt-6 inline-block rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white"
            >
              Back to Home
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
