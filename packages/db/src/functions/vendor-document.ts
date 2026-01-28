import { db, eq, and } from "../index";
import { vendorDocument } from "../schema/admin";
import { vendorProfile } from "../schema/auth";

/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-argument */

export async function createVendorDocument({
  vendorProfileId,
  documentType,
  documentUrl,
  documentNumber,
  autoApprove = false,
}: {
  vendorProfileId: string;
  documentType: string;
  documentUrl: string;
  documentNumber?: string;
  autoApprove?: boolean;
}) {
  return await db.insert(vendorDocument).values({
    id: crypto.randomUUID(),
    vendorProfileId,
    documentType,
    documentUrl,
    documentNumber,
    verificationStatus: autoApprove ? "approved" : "pending",
  });
}

export async function getVendorDocuments(vendorProfileId: string) {
  return await db
    .select()
    .from(vendorDocument)
    .where(eq(vendorDocument.vendorProfileId, vendorProfileId));
}

export async function getVendorDocumentByType(
  vendorProfileId: string,
  documentType: string,
) {
  return await db
    .select()
    .from(vendorDocument)
    .where(
      and(
        eq(vendorDocument.vendorProfileId, vendorProfileId),
        eq(vendorDocument.documentType, documentType),
      ),
    )
    .limit(1);
}

export async function updateVendorDocument(
  documentId: string,
  data: Partial<{
    documentUrl: string;
    documentNumber: string;
    verificationStatus: "pending" | "approved" | "rejected" | "suspended";
    rejectionReason: string;
  }>,
) {
  return await db
    .update(vendorDocument)
    .set(data)
    .where(eq(vendorDocument.id, documentId));
}

export async function deleteVendorDocument(documentId: string) {
  return await db
    .delete(vendorDocument)
    .where(eq(vendorDocument.id, documentId));
}

export async function getVendorProfileIdByUserId(userId: string) {
  const result = await db
    .select({ id: vendorProfile.id })
    .from(vendorProfile)
    .where(eq(vendorProfile.userId, userId))
    .limit(1);

  return result[0]?.id ?? null;
}

export async function getVendorDocumentsWithProfile(userId: string) {
  const profileId = await getVendorProfileIdByUserId(userId);
  if (!profileId) {
    return [];
  }

  return await getVendorDocuments(profileId);
}
