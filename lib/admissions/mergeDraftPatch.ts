import type { AdmissionApplication, DraftPatchPayload } from "@/lib/admissions/types";

const SERVER_MANAGED_KEYS = new Set([
  "id",
  "draftSecret",
  "reviewToken",
  "auditLog",
  "applicationNumber",
  "confirmationToken",
  "confirmationEmailSent",
  "confirmationEmailSentAt",
  "archivedAt",
  "qrReference",
  "status",
  "createdAt",
  "updatedAt",
  "submittedAt",
  "documents",
  "removedDocumentTypes",
]);

/** Serialize in-memory wizard state for a full server sync (not just the latest delta). */
export function appToDraftPatch(app: Partial<AdmissionApplication>): DraftPatchPayload {
  const patch: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(app)) {
    if (SERVER_MANAGED_KEYS.has(key) || value === undefined) continue;
    patch[key] = value;
  }
  return patch as DraftPatchPayload;
}

/** Removes every field that only the server may set, whatever the client sent. */
export function stripServerManaged(patch: DraftPatchPayload): DraftPatchPayload {
  return Object.fromEntries(
    Object.entries(patch).filter(([key]) => !SERVER_MANAGED_KEYS.has(key))
  ) as DraftPatchPayload;
}

/** Deep-merge nested draft fields so partial signature/bfv patches do not wipe prior saves. */
export function mergeDraftPatch(
  base: Partial<AdmissionApplication>,
  patch: DraftPatchPayload
): Partial<AdmissionApplication> {
  return {
    ...base,
    ...patch,
    guardians: patch.guardians ?? base.guardians,
    documents: patch.documents ?? base.documents,
    signatures: patch.signatures
      ? { ...(base.signatures ?? {}), ...patch.signatures }
      : base.signatures,
    bfvEingaben: patch.bfvEingaben
      ? { ...(base.bfvEingaben ?? {}), ...patch.bfvEingaben }
      : base.bfvEingaben,
    bfvTemplatesSnapshot: patch.bfvTemplatesSnapshot ?? base.bfvTemplatesSnapshot,
    notfallkontakt:
      "notfallkontakt" in patch
        ? patch.notfallkontakt == null
          ? undefined
          : { ...(base.notfallkontakt ?? {}), ...patch.notfallkontakt }
        : base.notfallkontakt,
  };
}

export function mergePendingPatches(
  pending: DraftPatchPayload,
  patch: DraftPatchPayload
): DraftPatchPayload {
  return mergeDraftPatch(pending as Partial<AdmissionApplication>, patch) as DraftPatchPayload;
}
