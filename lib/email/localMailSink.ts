import { randomBytes } from "crypto";
import { mkdir, appendFile, writeFile } from "fs/promises";
import path from "path";

const SINK_DIR = path.join(process.cwd(), ".local", "mail-sink");

export type MailAttachment = { filename: string; contentType: string; content: Buffer };

const base64 = (value: Buffer | string) =>
  (Buffer.from(value).toString("base64").match(/.{1,76}/g) ?? []).join("\r\n");

const header = (value: string) => `=?UTF-8?B?${Buffer.from(value, "utf8").toString("base64")}?=`;

/** Writes a complete .eml file that any mail program can open, and a readable log. Nothing is sent. */
export async function writeLocalMailSink(message: {
  to: string;
  subject: string;
  text: string;
  attachments?: MailAttachment[];
}): Promise<void> {
  await mkdir(SINK_DIR, { recursive: true });
  const stamp = new Date().toISOString();
  const boundary = `arminia-${randomBytes(8).toString("hex")}`;
  const eml = [
    `Date: ${new Date().toUTCString()}`,
    `To: ${message.to}`,
    `Subject: ${header(message.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: base64",
    "",
    base64(message.text),
    ...(message.attachments ?? []).flatMap((file) => [
      `--${boundary}`,
      `Content-Type: ${file.contentType}; name="${file.filename}"`,
      "Content-Transfer-Encoding: base64",
      `Content-Disposition: attachment; filename="${file.filename}"`,
      "",
      base64(file.content),
    ]),
    `--${boundary}--`,
    "",
  ].join("\r\n");
  const name = `${stamp.replace(/[:.]/g, "-")}-${randomBytes(3).toString("hex")}.eml`;
  await writeFile(path.join(SINK_DIR, name), eml, "utf8");
  await appendFile(
    path.join(SINK_DIR, "discarded.log"),
    [
      `----- ${stamp} local website mail sink -----`,
      `To: ${message.to}`,
      `Subject: ${message.subject}`,
      ...(message.attachments ?? []).map((file) => `Attachment: ${file.filename}`),
      "",
      message.text,
      "",
    ].join("\n"),
    "utf8"
  );
}

export function localMailOnly(): boolean {
  return process.env.NODE_ENV === "development" || process.env.ADMISSIONS_LOCAL_MODE === "true";
}
