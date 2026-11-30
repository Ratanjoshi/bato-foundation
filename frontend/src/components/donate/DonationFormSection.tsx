"use client";

import { useState, type FormEvent } from "react";
import { Loader2, QrCode } from "lucide-react";

import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { cn } from "@/lib/utils";

const amounts = [1000, 2500, 5000, 10000];

type FormState = "idle" | "loading" | "error";

type FormErrors = {
  name?: string;
  email?: string;
  amount?: string;
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export function DonationFormSection() {
  const [selectedAmount, setSelectedAmount] = useState<number | "custom">(2500);
  const [customValue, setCustomValue] = useState("");

  const [state, setState] = useState<FormState>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  // Update form fields
  const update = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));

    // Clear the specific field error when the user edits it
    if (key === "name" || key === "email") {
      setErrors((prev) => ({
        ...prev,
        [key]: undefined,
      }));
    }

    setState("idle");
    setErrorMessage("");
  };

  // Validate name, email, and amount separately
  const validateForm = () => {
    const newErrors: FormErrors = {};

    const name = form.name.trim();
    const email = form.email.trim();

    const amount =
      selectedAmount === "custom" ? Number(customValue) : selectedAmount;

    // Name validation
    if (!name) {
      newErrors.name = "Full name is required.";
    } else if (name.length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    } else if (/[0-9]/.test(name) || !/^[\p{L}\p{M} .'-]+$/u.test(name)) {
      newErrors.name = "Please enter a valid name.";
    }

    // Email validation
    if (!email) {
      newErrors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Donation amount validation
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      newErrors.amount = "Please enter a valid donation amount.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit donation form
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");

    // Stop submission if validation fails
    if (!validateForm()) {
      setState("idle");
      return;
    }

    const amount =
      selectedAmount === "custom" ? Number(customValue) : selectedAmount;

    try {
      setState("loading");

      const response = await fetch(`${API_URL}/donation/khalti/initiate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          amount,
          message: form.message.trim(),
          isAnonymous: false,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success || !result.data?.paymentUrl) {
        throw new Error(
          result.message ||
            result.msg ||
            "Unable to start your donation payment.",
        );
      }

      // Redirect donor to Khalti checkout
      window.location.assign(result.data.paymentUrl);
    } catch (error) {
      console.error("Donation initiation error:", error);

      setState("error");

      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <Section>
      <Container>
        <Reveal>
          <Badge>Make a Donation</Badge>

          <h2 className="mt-5 font-display text-3xl font-semibold text-primary md:text-4xl">
            Give in a minute.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Donation Form */}
          <Reveal>
            <div className="rounded-3xl border border-border bg-surface p-8 md:p-10">
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {/* Donation Amount */}
                <div>
                  <label className="mb-3 block text-sm font-semibold text-primary">
                    Choose an amount (NPR)
                  </label>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {amounts.map((amount) => (
                      <button
                        type="button"
                        key={amount}
                        onClick={() => {
                          setSelectedAmount(amount);
                          setErrors((prev) => ({
                            ...prev,
                            amount: undefined,
                          }));
                          setState("idle");
                          setErrorMessage("");
                        }}
                        className={cn(
                          "rounded-xl border-2 py-3 text-sm font-semibold transition-all duration-300",
                          selectedAmount === amount
                            ? "border-accent bg-accent/10 text-primary shadow-sm"
                            : "border-border text-primary/50 hover:border-accent/50",
                        )}
                      >
                        {amount.toLocaleString()}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedAmount("custom");
                      setErrors((prev) => ({
                        ...prev,
                        amount: undefined,
                      }));
                      setState("idle");
                      setErrorMessage("");
                    }}
                    className={cn(
                      "mt-3 w-full rounded-xl border-2 py-3 text-sm font-semibold transition-all duration-300",
                      selectedAmount === "custom"
                        ? "border-accent bg-accent/10 text-primary"
                        : "border-border text-primary/50 hover:border-accent/50",
                    )}
                  >
                    Custom Amount
                  </button>

                  {selectedAmount === "custom" && (
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={customValue}
                      onChange={(e) => {
                        setCustomValue(e.target.value);
                        setErrors((prev) => ({
                          ...prev,
                          amount: undefined,
                        }));
                        setState("idle");
                        setErrorMessage("");
                      }}
                      placeholder="Enter amount in NPR"
                      aria-invalid={!!errors.amount}
                      aria-describedby={
                        errors.amount ? "amount-error" : undefined
                      }
                      className={cn(
                        "mt-3 w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-accent",
                        errors.amount ? "border-red-500" : "border-border",
                      )}
                    />
                  )}

                  {errors.amount && (
                    <p id="amount-error" className="mt-2 text-sm text-red-600">
                      {errors.amount}
                    </p>
                  )}
                </div>

                {/* Donor Information */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    label="Full Name *"
                    value={form.name}
                    onChange={(value) => update("name", value)}
                    error={errors.name}
                  />

                  <FormField
                    label="Email *"
                    type="email"
                    value={form.email}
                    onChange={(value) => update("email", value)}
                    error={errors.email}
                  />
                </div>

                {/* Optional Phone */}
                <FormField
                  label="Phone (Optional)"
                  value={form.phone}
                  onChange={(value) => update("phone", value)}
                />

                {/* Message */}
                <div>
                  <label
                    htmlFor="donation-message"
                    className="mb-2 block text-sm font-semibold text-primary"
                  >
                    Message / Purpose
                  </label>

                  <textarea
                    id="donation-message"
                    value={form.message}
                    onChange={(e) => update("message", e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-accent"
                  />
                </div>

                {/* API Error Message */}
                {state === "error" && errorMessage && (
                  <p className="text-sm text-red-600" role="alert">
                    {errorMessage}
                  </p>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  disabled={state === "loading"}
                  className="w-full"
                >
                  {state === "loading" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Donate Now"
                  )}
                </Button>
              </form>
            </div>
          </Reveal>

          {/* FonePay QR Information */}
          <Reveal direction="left">
            <div className="flex h-full flex-col rounded-3xl bg-primary p-8 text-white md:p-10">
              <QrCode className="h-10 w-10 text-accent" />

              <h3 className="mt-5 font-display text-2xl font-semibold">
                Scan to Donate
              </h3>

              <p className="mt-2 text-sm text-white/60">
                Use FonePay or any supported wallet to scan and give instantly.
              </p>

              <div className="mt-8 flex aspect-square w-full max-w-[240px] items-center justify-center self-center rounded-2xl bg-white p-4">
                <div className="flex h-full w-full items-center justify-center rounded-xl border-2 border-dashed border-primary/15 text-center text-xs text-primary/35">
                  FonePay QR
                  <br />
                  Placeholder
                </div>
              </div>

              <div className="mt-8 space-y-2 text-sm text-white/60">
                <p>
                  <strong className="text-white">Account Name:</strong> [Add
                  account name]
                </p>

                <p>
                  <strong className="text-white">Account No:</strong> [Add
                  number]
                </p>

                <p>
                  <strong className="text-white">Bank:</strong> [Add bank]
                </p>
              </div>

              <p className="mt-6 text-xs italic text-white/35">
                * Payment details are placeholders — verify before publishing.
              </p>
            </div>
          </Reveal>
        </div>
      </Container>
    </Section>
  );
}

// Reusable Form Field Component
function FormField({
  label,
  value,
  onChange,
  type = "text",
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  error?: string;
}) {
  const fieldId =
    label === "Full Name *"
      ? "donor-name"
      : label === "Email *"
        ? "donor-email"
        : "donor-phone";

  const errorId = `${fieldId}-error`;

  return (
    <div>
      <label
        htmlFor={fieldId}
        className="mb-2 block text-sm font-semibold text-primary"
      >
        {label}
      </label>

      <input
        id={fieldId}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={cn(
          "w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition-colors focus:border-accent",
          error ? "border-red-500" : "border-border",
        )}
      />

      {error && (
        <p id={errorId} className="mt-2 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
