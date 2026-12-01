"use client";

import { useState, type FormEvent } from "react";
import { Loader2, QrCode, ShieldCheck } from "lucide-react";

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

type DonationResponse = {
  success?: boolean;
  message?: string;
  msg?: string;
  data?: {
    paymentUrl?: string;
  };
};

// Configure NEXT_PUBLIC_API_URL in your environment.
// Local development fallback is retained.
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

    if (key === "name" || key === "email") {
      setErrors((prev) => ({
        ...prev,
        [key]: undefined,
      }));
    }

    setState("idle");
    setErrorMessage("");
  };

  // Validate form fields
  const validateForm = () => {
    const newErrors: FormErrors = {};

    const name = form.name.trim();
    const email = form.email.trim();

    const amount =
      selectedAmount === "custom" ? Number(customValue) : selectedAmount;

    // Name validation
    // Supports Nepali and international BMP characters without /u.
    if (!name) {
      newErrors.name = "Full name is required.";
    } else if (name.length < 2) {
      newErrors.name = "Name must contain at least 2 characters.";
    } else if (
      /[0-9]/.test(name) ||
      !/^[A-Za-z\u0080-\uFFFF .'\u2019-]+$/.test(name)
    ) {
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
      newErrors.amount = "Please enter a valid whole donation amount.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit donation form
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");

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

      // Handle invalid or non-JSON server responses
      const result: DonationResponse | null = await response
        .json()
        .catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.msg ||
            `Payment request failed (${response.status}).`,
        );
      }

      if (!result?.success || !result.data?.paymentUrl) {
        throw new Error(
          result?.message ||
            result?.msg ||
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

          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
            Your contribution helps us create meaningful opportunities and build
            a better future for communities.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Donation Form */}
          <Reveal>
            <div className="rounded-3xl border border-border bg-surface p-6 md:p-10">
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
                        aria-pressed={selectedAmount === amount}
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
                        NPR {amount.toLocaleString()}
                      </button>
                    ))}
                  </div>

                  {/* Custom Amount */}
                  <button
                    type="button"
                    aria-pressed={selectedAmount === "custom"}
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
                      aria-label="Custom donation amount in NPR"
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
                  <p
                    className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
                    role="alert"
                  >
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

                <p className="text-center text-xs text-muted">
                  Please verify your donation details before continuing to
                  payment.
                </p>
              </form>
            </div>
          </Reveal>

          {/* Khalti Payment Information */}
          <Reveal direction="left">
            <div className="flex h-full flex-col rounded-3xl bg-primary p-8 text-white md:p-10">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <QrCode className="h-7 w-7 text-accent" />
              </div>

              <h3 className="mt-6 font-display text-2xl font-semibold">
                Secure Online Donation
              </h3>

              <p className="mt-3 text-sm leading-7 text-white/65">
                Make your contribution easily through our online donation
                process.
              </p>

              <div className="my-8 flex flex-1 flex-col items-center justify-center rounded-2xl border border-white/10 bg-white/5 p-6 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/10">
                  <ShieldCheck className="h-9 w-9 text-accent" />
                </div>

                <h4 className="mt-5 text-lg font-semibold">
                  Simple and Secure
                </h4>

                <p className="mt-2 max-w-xs text-sm leading-7 text-white/60">
                  Select your donation amount, enter your details and continue
                  to the Khalti payment page.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent" />

                  <div>
                    <p className="text-sm font-semibold">
                      Secure payment redirect
                    </p>

                    <p className="mt-1 text-xs leading-6 text-white/55">
                      Your payment is processed through the configured payment
                      gateway.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <QrCode className="mt-0.5 h-5 w-5 shrink-0 text-accent" />

                  <div>
                    <p className="text-sm font-semibold">Convenient donation</p>

                    <p className="mt-1 text-xs leading-6 text-white/55">
                      Choose from suggested amounts or enter your own donation
                      amount.
                    </p>
                  </div>
                </div>
              </div>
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
