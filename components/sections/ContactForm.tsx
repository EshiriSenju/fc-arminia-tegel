"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Input, Textarea } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const isSubmitting = useRef(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting.current) return;
    isSubmitting.current = true;
    setStatus("loading");
    setErrors({});

    const form = e.currentTarget;
    const formData = new FormData(form);
    const data = {
      name: formData.get("name") as string,
      email: formData.get("email") as string,
      subject: formData.get("subject") as string,
      message: formData.get("message") as string,
      privacy: formData.get("privacy") === "on",
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        if (result.errors) {
          setErrors(result.errors);
        } else if (result.error) {
          setErrors({ _form: result.error });
        }
        setStatus("error");
        return;
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    } finally {
      isSubmitting.current = false;
    }
  }

  if (status === "success") {
    return (
      <div className="border border-club-blue/30 bg-white p-8 text-center">
        <p className="font-display text-xl font-bold uppercase text-navy">
          Nachricht gesendet
        </p>
        <p className="mt-3 text-muted">
          Vielen Dank für deine Nachricht. Wir melden uns so schnell wie möglich bei dir.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="mt-6"
          onClick={() => setStatus("idle")}
        >
          Neue Nachricht
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <Input
        label="Name"
        name="name"
        required
        placeholder="Dein Name"
        error={errors.name}
      />
      <Input
        label="E-Mail"
        name="email"
        type="email"
        required
        placeholder="deine@email.de"
        error={errors.email}
      />
      <Input
        label="Betreff"
        name="subject"
        required
        placeholder="Worum geht es?"
        error={errors.subject}
      />
      <Textarea
        label="Nachricht"
        name="message"
        required
        placeholder="Deine Nachricht..."
        error={errors.message}
      />

      <div className="space-y-2">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            name="privacy"
            required
            className="mt-1 h-4 w-4 accent-club-blue"
          />
          <span className="text-sm text-light-blue/70 leading-relaxed">
            Ich habe die{" "}
            <Link href="/datenschutz" className="text-club-blue underline hover:text-light-blue">
              Datenschutzerklärung
            </Link>{" "}
            gelesen und stimme der Verarbeitung meiner Daten zu.
          </span>
        </label>
        {errors.privacy && <p className="text-sm text-red-400">{errors.privacy}</p>}
      </div>

      {status === "error" && (errors._form || !Object.keys(errors).length) && (
        <p className="text-sm text-red-400">
          {errors._form ||
            "Beim Senden ist ein Fehler aufgetreten. Bitte versuche es erneut oder kontaktiere uns direkt per E-Mail."}
        </p>
      )}

      <Button type="submit" size="lg" disabled={status === "loading"}>
        {status === "loading" ? "Wird gesendet..." : "Nachricht senden"}
      </Button>
    </form>
  );
}
