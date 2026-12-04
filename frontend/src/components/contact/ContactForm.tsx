"use client";

import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

type FormState = "idle" | "submitting" | "success" | "error";

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080/api/v1"
).replace(/\/+$/, "");

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const update = (k: string, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setErrorMsg("Please complete the required fields.");
      setState("error");
      return;
    }

    setState("submitting");

    try {
      const res = await fetch(`${API_BASE}/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: form.name.trim(),
          email: form.email.trim(),
          ...(form.subject.trim() ? { subject: form.subject.trim() } : {}),
          message: form.message.trim(),
        }),
      });

      const body = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail =
          body?.data?.[0]?.msg ||
          body?.data?.[0]?.message ||
          body?.msg ||
          body?.message ||
          body?.title ||
          "Something went wrong. Please try again.";

        setErrorMsg(detail);
        setState("error");
        return;
      }

      setState("success");
    } catch {
      setErrorMsg("Could not reach the server. Please try again later.");
      setState("error");
    }
  };

  return (
    <Reveal direction="left" className="h-full lg:pt-10">
      <div className="flex min-h-[520px] flex-col rounded-3xl border border-border bg-surface p-6 shadow-sm md:p-7 lg:p-8">
        {/* Form Heading */}
        <div className="mb-6">
          <h3 className="font-display text-xl font-semibold text-primary md:text-2xl">
            Send Us a Message
          </h3>

          <p className="mt-2 text-sm leading-relaxed text-primary/60">
            Have a question or want to work with us? Fill out the form below and
            we&apos;ll get back to you.
          </p>
        </div>

        {state === "success" ? (
          <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
            <CheckCircle2 className="h-14 w-14 text-accent" />

            <h3 className="mt-5 font-display text-2xl font-semibold text-primary">
              Message sent!
            </h3>

            <p className="mt-2 max-w-sm text-primary/60">
              Thank you, {form.name}. We&apos;ll be in touch soon.
            </p>

            <button
              type="button"
              onClick={() => {
                setForm({
                  name: "",
                  email: "",
                  phone: "",
                  subject: "",
                  message: "",
                });
                setState("idle");
              }}
              className="mt-6 text-sm font-semibold text-accent-dark hover:underline"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="flex flex-1 flex-col space-y-4">
            {/* Name and Email */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Full Name *"
                value={form.name}
                onChange={(v) => update("name", v)}
              />

              <Field
                label="Email *"
                type="email"
                value={form.email}
                onChange={(v) => update("email", v)}
              />
            </div>

            {/* Phone and Subject */}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Phone"
                type="tel"
                value={form.phone}
                onChange={(v) => update("phone", v)}
              />

              <Field
                label="Subject"
                value={form.subject}
                onChange={(v) => update("subject", v)}
              />
            </div>

            {/* Message */}
            <div className="flex flex-1 flex-col">
              <label className="mb-2 block text-sm font-semibold text-primary">
                Message *
              </label>

              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => update("message", e.target.value)}
                placeholder="Tell us how we can help..."
                required
                className="min-h-[110px] w-full flex-1 resize-y rounded-xl border border-border bg-white px-4 py-3 text-sm text-primary outline-none transition-colors placeholder:text-primary/35 focus:border-accent"
              />
            </div>

            {/* Error Message */}
            {state === "error" && (
              <p role="alert" className="text-sm text-red-600">
                {errorMsg}
              </p>
            )}

            {/* Submit Button */}
            <div className="pt-1">
              <Button
                type="submit"
                size="lg"
                disabled={state === "submitting"}
                className="w-full"
              >
                {state === "submitting" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Send Message"
                )}
              </Button>
            </div>
          </form>
        )}
      </div>
    </Reveal>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-primary">
        {label}
      </label>

      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-border bg-white px-4 text-sm text-primary outline-none transition-colors placeholder:text-primary/35 focus:border-accent"
      />
    </div>
  );
}
