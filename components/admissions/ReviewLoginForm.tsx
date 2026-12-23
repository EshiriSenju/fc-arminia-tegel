"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";

export function ReviewLoginForm() {
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admissions/review/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: String(form.get("username") || ""),
        password: String(form.get("password") || ""),
      }),
    });
    if (!response.ok) {
      setError("Anmeldung fehlgeschlagen.");
      return;
    }
    window.location.reload();
  }

  return (
    <form onSubmit={onSubmit} className="card-light mt-8 max-w-md space-y-5 p-6">
      <label className="block font-semibold text-navy">
        Benutzername
        <input className="field-control mt-1.5 font-normal" name="username" autoComplete="username" />
      </label>
      <label className="block font-semibold text-navy">
        Passwort
        <input className="field-control mt-1.5 font-normal" name="password" type="password" autoComplete="current-password" />
      </label>
      {error && <p className="rounded-sm border border-red-200 border-l-4 border-l-red-600 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
      <Button type="submit" className="w-full">
        Anmelden
      </Button>
    </form>
  );
}
