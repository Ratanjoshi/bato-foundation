"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type DonationStatus = {
  donationCode: string;
  donationStatus: string;
  paymentStatus: string;
};

export default function DonationFailedPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const donationCode = searchParams.get("donationCode");

  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [verified, setVerified] = useState(false);

  const checkPaymentStatus = useCallback(async () => {
    if (!donationCode) {
      setError("Donation reference is missing.");
      return;
    }

    setChecking(true);
    setError("");

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL;

      const response = await fetch(
        `${apiUrl}/donation/khalti/reverify/${encodeURIComponent(
          donationCode,
        )}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || result.msg || "Unable to verify your payment.",
        );
      }

      const data: DonationStatus = result.data;

      if (
        data.paymentStatus === "completed" &&
        data.donationStatus === "completed"
      ) {
        router.replace(
          `/donation/success?donationCode=${encodeURIComponent(donationCode)}`,
        );
        return;
      }

      if (data.paymentStatus === "pending") {
        router.replace(
          `/donation/pending?donationCode=${encodeURIComponent(donationCode)}`,
        );
        return;
      }

      setVerified(true);
    } catch (err) {
      console.error("Payment verification error:", err);

      setError(
        err instanceof Error ? err.message : "Unable to verify your payment.",
      );
    } finally {
      setChecking(false);
    }
  }, [donationCode, router]);

  useEffect(() => {
    checkPaymentStatus();
  }, [checkPaymentStatus]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-100 text-4xl">
          ✕
        </div>

        <h1 className="mb-3 text-2xl font-bold text-gray-900">
          Payment Not Completed
        </h1>

        <p className="mb-6 text-gray-600">
          Your donation payment was not completed. You can check the transaction
          status again before trying another donation.
        </p>

        {donationCode && (
          <div className="mb-6 rounded-lg bg-gray-100 p-4">
            <p className="mb-1 text-sm text-gray-500">Donation Reference</p>

            <p className="break-all font-semibold text-gray-800">
              {donationCode}
            </p>
          </div>
        )}

        {checking && (
          <p className="mb-4 text-sm text-gray-600">
            Verifying your payment with Khalti...
          </p>
        )}

        {verified && !checking && (
          <p className="mb-4 text-sm text-gray-600">
            Khalti verification confirms that this payment was not completed.
          </p>
        )}

        {error && (
          <p className="mb-4 text-sm text-red-600">
            We could not confirm the payment status: {error}
          </p>
        )}

        <button
          type="button"
          onClick={checkPaymentStatus}
          disabled={checking || !donationCode}
          className="w-full rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {checking ? "Checking..." : "Check Payment Again"}
        </button>

        <button
          type="button"
          onClick={() => router.push("/")}
          className="mt-4 w-full rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50"
        >
          Back to Home
        </button>
      </div>
    </main>
  );
}
