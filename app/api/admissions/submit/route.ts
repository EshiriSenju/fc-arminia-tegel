import { NextResponse } from "next/server";
import {
  getDraftSecretFromCookie,
  guardAdmissionsLocalMode,
} from "@/lib/admissions/api-utils";
import { persistApplicationToQueue, QueueUnavailableError } from "@/lib/admissions/queue";
import { completeSubmission, prepareSubmission, withApplicationLock } from "@/lib/admissions/store";
import { admissionsBackend } from "@/lib/admissions/supabaseBackend";
import type { AdmissionApplication, SubmitResponse } from "@/lib/admissions/types";

function submitResponse(app: AdmissionApplication): SubmitResponse {
  return {
    applicationNumber: app.applicationNumber ?? app.id,
    status: app.status,
    confirmationToken: app.confirmationToken ?? "",
    emailSent: Boolean(app.confirmationEmailSent),
    recipientEmail: app.email,
  };
}

export async function POST(request: Request) {
  const blocked = guardAdmissionsLocalMode();
  if (blocked) return blocked;

  try {
    const body = await request.json();
    const { id } = body as { id: string };

    if (!id) {
      return NextResponse.json({ error: "Antrags-ID fehlt." }, { status: 400 });
    }

    const draftSecret = await getDraftSecretFromCookie(id);
    if (!draftSecret) {
      return NextResponse.json({ error: "Nicht autorisiert." }, { status: 403 });
    }

    // A second click waits here and then receives the result of the first one.
    return await withApplicationLock(id, async () => {
      const prepared = await prepareSubmission(id, draftSecret, admissionsBackend() === "local_queue");
      if (!prepared.ok) {
        return NextResponse.json({ errors: prepared.errors }, { status: 400 });
      }
      if (prepared.alreadySubmitted) {
        return NextResponse.json(submitResponse(prepared.application));
      }

      try {
        const stored = await persistApplicationToQueue(prepared.application);
        return NextResponse.json(submitResponse(await completeSubmission(prepared.application, stored)));
      } catch (error) {
        const message =
          error instanceof QueueUnavailableError
            ? error.message.replace(/ Der Antrag wurde nicht bestätigt\.$/, "")
            : "Die Antragsdatenbank ist derzeit nicht erreichbar.";
        return NextResponse.json(
          {
            error:
              message +
              " Der Antrag wurde nicht bestätigt. Ihre bisherigen Eingaben bleiben erhalten. Bitte versuchen Sie es später erneut.",
          },
          { status: 503 }
        );
      }
    });
  } catch {
    return NextResponse.json({ error: "Einreichen fehlgeschlagen." }, { status: 500 });
  }
}
