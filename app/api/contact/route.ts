import { NextResponse } from "next/server";
import { z } from "zod";
import { Resend } from "resend";

const DEFAULT_CONTACT_EMAIL = "geschaeftsstelle.Arminia-Tegel77@outlook.com";
const DEFAULT_FROM = "F.C. Arminia Tegel <onboarding@resend.dev>";

const contactSchema = z.object({
  name: z.string().min(2, "Bitte geben Sie Ihren Namen ein."),
  email: z.string().email("Bitte geben Sie eine gültige E-Mail-Adresse ein."),
  subject: z.string().min(3, "Bitte geben Sie einen Betreff ein."),
  message: z.string().min(10, "Bitte geben Sie eine Nachricht ein (mindestens 10 Zeichen)."),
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
    const contactEmail = process.env.CONTACT_EMAIL ?? DEFAULT_CONTACT_EMAIL;
    const fromEmail = process.env.RESEND_FROM ?? DEFAULT_FROM;

    const resend = new Resend(resendApiKey);
    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: contactEmail,
      replyTo: email,
      subject: `[Kontaktformular] ${subject}`,
      text: [
        "Neue Nachricht über das Kontaktformular auf arminia-tegel.de",
        "",
        `Name: ${name}`,
        `E-Mail: ${email}`,
        `Betreff: ${subject}`,
        "",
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
