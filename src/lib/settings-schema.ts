import { z } from "zod";

export const settingsSchema = z.object({
  business_name: z.string().trim().min(2).max(80),
  business_email: z.email(),
  currency: z.literal("INR"),
  timezone: z.literal("Asia/Kolkata"),
  country: z.literal("India"),
  brand_display_name: z.string().trim().min(2).max(40),
  brand_tagline: z.string().trim().max(120),
  session_timeout_minutes: z.coerce.number().int().min(15).max(1440),
  require_mfa_for_admins: z.boolean(),
});
export type Settings = z.infer<typeof settingsSchema>;

export const DEFAULT_SETTINGS: Settings = {
  business_name: "SUFISILK",
  business_email: "sarfrazfarooqui777@gmail.com",
  currency: "INR",
  timezone: "Asia/Kolkata",
  country: "India",
  brand_display_name: "SUFISILK",
  brand_tagline: "",
  session_timeout_minutes: 480,
  require_mfa_for_admins: false,
};
