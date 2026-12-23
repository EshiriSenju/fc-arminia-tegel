import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";
import {
  CLUB_WEBSITE_DOMAIN,
  getContactEmail,
  getResendFromAddress,
} from "@/lib/email/config";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Bitte geben Sie Ihren Namen ein."),
  email: z.string().trim().email("Bitte geben Sie eine gültige E-Mail-Adresse ein."),
  subject: z.string().trim().min(3, "Bitte geben Sie einen Betreff ein."),
  message: z
    .string()
    .trim()
    .min(10, "Bitte geben Sie eine Nachricht ein (mindestens 10 Zeichen)."),
  privacy: z.boolean().refine((val) => val === true, {
    message: "Bitte stimmen Sie der Datenschutzerklärung zu.",
  }),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = contactSchema.safeParse(body);

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const field = issue.path[0] as string;
        errors[field] = issue.message;
      });
      return NextResponse.json({ errors }, { status: 400 });
    }

    if (process.env.NODE_ENV === "development" || process.env.ADMISSIONS_LOCAL_MODE === "true") {
      const { writeLocalMailSink } = await import("@/lib/email/localMailSink");
      await writeLocalMailSink({
        to: getContactEmail(),
        subject: `[Kontaktformular] ${result.data.subject}`,
        text: `${result.data.name} <${result.data.email}>\n\n${result.data.message}`,
      });
      return NextResponse.json({ success: true, id: "local-mail-sink" });
    }

    const resendApiKey = process.env.RESEND_API_KEY;
    if (!resendApiKey) {
      console.error("Contact form: RESEND_API_KEY is not configured");
      return NextResponse.json(
        {
          error:
            "Das Kontaktformular ist derzeit nicht verfügbar. Bitte schreib uns direkt per E-Mail.",
        },
        { status: 503 }
      );
    }

    const { name, email, subject, message } = result.data;
    const contactEmail = getContactEmail();
    const fromEmail = getResendFromAddress();

    const resend = new Resend(resendApiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: contactEmail,
      replyTo: email,
      subject: `[Kontaktformular] ${subject}`,
      text: [
        `Neue Nachricht über das Kontaktformular auf ${CLUB_WEBSITE_DOMAIN}`,
        "",
        `Name: ${name}`,
        `E-Mail: ${email}`,
        `Betreff: ${subject}`,
        "",
        "Nachricht:",
        message,
      ].join("\n"),
    });

    if (error) {
      console.error("Resend send failed:", error);
      return NextResponse.json(
        { error: "Beim Senden ist ein Fehler aufgetreten." },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, id: data?.id });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json(
      { error: "Beim Senden ist ein Fehler aufgetreten." },
      { status: 500 }
    );
  }
}
