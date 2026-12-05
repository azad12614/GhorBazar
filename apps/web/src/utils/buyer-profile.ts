import { z } from "zod";

const profileFields = z.object({
  phoneNumber: z.string().nullish().catch(undefined),
  profilePicture: z.string().nullish().catch(undefined),
});

// The API may send one profile or a list of them.
const buyerProfileSchema = z.union([
  z.array(profileFields).transform((profiles) => profiles[0]),
  profileFields,
]);

export function getBuyerProfileData(buyerProfile: unknown): {
  phoneNumber?: string;
  profilePicture?: string;
} {
  const profile = buyerProfileSchema.safeParse(buyerProfile).data;
  return {
    phoneNumber: profile?.phoneNumber ?? undefined,
    profilePicture: profile?.profilePicture ?? undefined,
  };
}
