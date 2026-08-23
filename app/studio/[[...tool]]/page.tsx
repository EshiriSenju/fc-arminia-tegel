"use client";

import { NextStudio } from "next-sanity/studio";
import sanityConfig from "@/sanity/sanity.config";

export default function StudioPage() {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B1B35] text-white p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-bold mb-4">Sanity Studio</h1>
          <p className="text-white/70">
            Bitte konfiguriere <code className="text-blue-300">NEXT_PUBLIC_SANITY_PROJECT_ID</code> in
            deiner <code className="text-blue-300">.env.local</code> Datei.
          </p>
        </div>
      </div>
    );
  }

  return <NextStudio config={sanityConfig} />;
}
