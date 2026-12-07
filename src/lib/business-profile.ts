import { z } from "zod";
import { legalSettings } from "./documents";
import { gstinSchema } from "./gst";
export const profileFields = [
  ["registration", "Registered legal information", [["pan","PAN"],["constitution","Constitution of business"],["registration_type","GST registration type"],["state_name","Registered state"],["liability_date","GST liability date (YYYY-MM-DD)"],["valid_from","Registration valid from (YYYY-MM-DD)"],["valid_until","Registration valid until (blank if not applicable)"],["certificate_date","Certificate issue date (YYYY-MM-DD)"],["certificate_type","Certificate type"],["additional_places","Additional registered places"],["additional_trade_names","Additional trade names"]]],
  ["address", "Registered principal address", [["plot","Building / plot number"],["street","Road / street"],["landmark","Nearby landmark"],["locality","Locality"],["city","City / town / village"],["district","District"],["pin","PIN code"],["billing_address","Billing address (if different)"],["dispatch_address","Dispatch address (if different)"]]],
  ["contact", "Contact and websites", [["website","Storefront website"],["hub_website","Business Hub website"],["contact_email","Business contact email"],["phone","Business telephone"]]],
  ["numbering", "Financial-year document numbering", [["invoice_pattern","Invoice pattern ({PREFIX}, {FY}, {SEQ:5})"],["credit_pattern","Credit pattern ({PREFIX}, {FY}, {SEQ:3})"]]],
  ["bank", "Private bank and payment details", [["bank_name","Bank name"],["account_name","Account holder"],["account_number","Account number"],["ifsc","IFSC"],["upi","UPI ID"]]],
  ["statutory", "Financial year and statutory readiness", [["country","Country"],["currency","Currency"],["timezone","Timezone"],["financial_year_start","Financial year start (MM-DD)"],["turnover_minor","Recorded turnover (paise, optional)"],["applicability_notes","Accountant applicability decision / evidence"],["einvoice_status","E-invoicing integration (disabled)"],["eway_status","E-way bill integration (disabled)"]]],
] as const;
export const businessProfileSave = legalSettings.and(z.object({ trade_name: z.string().min(1).max(160), signatory_designation: z.string().min(1).max(160), profile: z.record(z.string(), z.string().max(2000)) }))
.refine(v => gstinSchema.safeParse(v.gstin).success, "GSTIN checksum is invalid")
.refine(v => v.gstin.slice(2,12) === v.profile["pan"], "PAN must match GSTIN")
.refine(v => v.profile["country"] === "India" && v.profile["currency"] === "INR" && v.profile["timezone"] === "Asia/Kolkata" && v.profile["financial_year_start"] === "04-01", "Use the approved business locale and April-start financial year");
export const complianceCategories = ["gst","licence","trademark","metrology","supplier_invoice","ifra","sds","coa","product","packaging","bank","courier","marketplace","signature"] as const;
export const complianceInput = z.object({ category: z.enum(complianceCategories), title: z.string().min(1).max(160), storage_path: z.string().regex(/^compliance\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.(pdf|png|jpg|webp)$/), original_name: z.string().min(1).max(255), mime_type: z.enum(["application/pdf","image/png","image/jpeg","image/webp"]), bytes: z.number().int().min(1).max(20*1024*1024), expiry_date: z.union([z.iso.date(),z.literal("")]), notes: z.string().max(2000) });
export function complianceFileProblem(file: {size:number;type:string}): string | null {
  if (!["application/pdf","image/png","image/jpeg","image/webp"].includes(file.type)) return "Choose PDF, PNG, JPEG or WebP; signatures must be real uploaded artwork.";
  if (file.size < 1 || file.size > 20*1024*1024) return "Choose a nonempty file no larger than 20 MB.";
  return null;
}
