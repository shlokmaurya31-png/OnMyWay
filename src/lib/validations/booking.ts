import { z } from "zod";

export const createBookingSchema = z.object({
  serviceId: z.string().min(1),
  providerId: z.string().min(1),
  addressId: z.string().min(1),
  scheduledAt: z.string().datetime().or(z.string().min(1)), // accepts local ISO-ish strings from <input type=datetime-local>
  instructions: z.string().max(1000).optional(),
  fieldAnswers: z.record(z.string(), z.any()).optional(),
});
export type CreateBookingInput = z.infer<typeof createBookingSchema>;

export const cancelBookingSchema = z.object({
  bookingId: z.string().min(1),
  reason: z.string().min(3).max(500),
});

export const reviewSchema = z.object({
  bookingId: z.string().min(1),
  ratingOverall: z.number().int().min(1).max(5),
  ratingQuality: z.number().int().min(1).max(5).optional(),
  ratingPunctuality: z.number().int().min(1).max(5).optional(),
  ratingBehaviour: z.number().int().min(1).max(5).optional(),
  ratingValue: z.number().int().min(1).max(5).optional(),
  comment: z.string().max(1000).optional(),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

export const addressSchema = z.object({
  label: z.string().min(1),
  line1: z.string().min(3),
  line2: z.string().optional(),
  cityId: z.string().min(1),
  locality: z.string().min(1),
  pincode: z.string().regex(/^\d{6}$/, "Enter a valid 6-digit PIN code"),
  state: z.string().min(1),
  isDefault: z.boolean().optional(),
});
export type AddressInput = z.infer<typeof addressSchema>;

export const kycSubmitSchema = z.object({
  legalName: z.string().min(2),
  idType: z.enum(["AADHAAR", "PAN", "VOTER_ID", "DRIVING_LICENSE", "PASSPORT"]),
  idNumber: z.string().min(4),
  bankAccountName: z.string().min(2),
  bankAccountNumber: z.string().min(6),
  bankIfsc: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, "Enter a valid IFSC code"),
});
export type KycSubmitInput = z.infer<typeof kycSubmitSchema>;
