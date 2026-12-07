import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { businessProfileSave, complianceInput } from "./business-profile";
import { gstRule, gstPreviewInput, calculateGst } from "./gst";
export const readBusinessProfile = createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).handler(async({context}) => {
  const {data,error} = await context.supabase.rpc("business_profile_read");
  if(error) throw new Error("Business profile unavailable or access denied");
  return z.object({id:z.number(),revision:z.number(),legal_name:z.string(),address:z.string(),gstin:z.string(),state_code:z.string(),trade_name:z.string(),signature_name:z.string(),signatory_designation:z.string(),invoice_prefix:z.string(),credit_prefix:z.string(),profile:z.record(z.string(),z.string())}).parse(data);
});
export const saveBusinessProfile = createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>businessProfileSave.parse(v)).handler(async({context,data})=>{
  const {error}=await context.supabase.rpc("business_profile_save",{p:data});if(error)throw new Error("Profile refused; check permission, GSTIN/PAN, current revision and required legal fields");return {saved:true};
});
const pageInput = z.object({page:z.number().int().min(0).max(10000).default(0)});
export const listCompliance = createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>pageInput.parse(v)).handler(async({context,data})=>{
  const {data:allowed}=await context.supabase.rpc("has_permission",{p_permission:"settings.view"});if(!allowed)throw new Error("Not authorized");
  const {data:rows,count,error}=await context.supabase.from("compliance_documents").select("*",{count:"exact"}).order("created_at",{ascending:false}).order("id").range(data.page*25,data.page*25+24);
  if(error)throw new Error("Private documents unavailable");return {rows:rows??[],total:count??0};
});
export const registerCompliance = createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>complianceInput.parse(v)).handler(async({context,data})=>{
  const {data:allowed}=await context.supabase.rpc("has_permission",{p_permission:"settings.manage"});if(!allowed)throw new Error("Not authorized");
  const {data:signed,error:denied}=await context.supabase.storage.from("private-documents").createSignedUrl(data.storage_path,30);if(denied||!signed)throw new Error("Private upload unavailable");
  const {privateFileHeaderValid}=await import("./compliance-files.server");if(!await privateFileHeaderValid(signed.signedUrl,data.mime_type))throw new Error("File contents do not match the declared PDF or image type");
  const {error}=await context.supabase.rpc("compliance_record",{p:data});if(error)throw new Error("Document registration refused; check actual upload, permission and metadata");return {saved:true};
});
export const listGstRules = createServerFn({method:"GET"}).middleware([requireSupabaseAuth]).inputValidator(v=>pageInput.parse(v)).handler(async({context,data})=>{
  const {data:rows,count,error}=await context.supabase.from("gst_tax_rules").select("*",{count:"exact"}).order("effective_from",{ascending:false}).order("id").range(data.page*25,data.page*25+24);
  if(error)throw new Error("Tax rules unavailable");return {rows:(rows??[]).map(r=>({...r,effective_until:r.effective_until??""})),total:count??0};
});
export const saveGstRule = createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>gstRule.parse(v)).handler(async({context,data})=>{
  const {error}=await context.supabase.rpc("gst_rule_save",{p:data});if(error)throw new Error("Rule refused; approved rules are immutable and require accountant evidence and finance permission");return {saved:true};
});
export const previewGst = createServerFn({method:"POST"}).middleware([requireSupabaseAuth]).inputValidator(v=>gstPreviewInput.parse(v)).handler(async({context,data})=>{
  const {data:allowed}=await context.supabase.rpc("has_permission",{p_permission:"finance.view"});if(!allowed)throw new Error("Finance access required");
  const {data:seller,error:denied}=await context.supabase.from("document_settings").select("state_code").eq("id",1).single();if(denied||!seller)throw new Error("Seller unavailable");
  if(seller.state_code===data.place_of_supply){const required=["04","26","31","35","38"].includes(seller.state_code)?"utgst":"sgst";if(data.intra_tax!==required)throw new Error("Intrastate tax scheme must match the applicable supplier territory");}
  const {data:rules,error}=await context.supabase.from("gst_tax_rules").select("*").in("id",data.lines.map(l=>l.rule_id));if(error)throw new Error("Tax rules unavailable");
  return {place_of_supply:data.place_of_supply,date:data.date,lines:data.lines.map(line=>{
    const raw=rules?.find(r=>r.id===line.rule_id);if(!raw||raw.status!=="approved"||data.date<raw.effective_from||(raw.effective_until&&data.date>raw.effective_until))throw new Error("Choose an approved rule effective on the transaction date");
    const rule=gstRule.parse({...raw,effective_until:raw.effective_until??""});return {rule_id:raw.id,rule_revision:raw.revision,classification:rule.classification,code:rule.code,...calculateGst(line.amount_minor,line.discount_minor,rule,seller.state_code===data.place_of_supply,data.intra_tax)};
  }),notice:"Calculation preview only: not an issued invoice, filing or automatic place-of-supply determination. Shipping must use its own approved rule; statutory exceptions require accountant review."};
});
