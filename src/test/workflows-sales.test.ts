import {describe,it,expect} from "vitest";
import {variationSaveSchema,formulationSchema,productionActionSchema} from "@/lib/workflows";
import {orderActionSchema,taxAmount,addBarcodeScan} from "@/lib/sales";
import {reportSchema,reportDateBounds} from "@/lib/reports";
const a="00000000-0000-4000-8000-000000000001", b="00000000-0000-4000-8000-000000000002";
describe("catalogue and manufacturing validation",()=>{
 it("requires MRP not less than selling price",()=>{expect(variationSaveSchema.safeParse({action:"save",product_id:a,sku:"S",barcode:"B",size:"50 ML",selling_price_minor:100,mrp_minor:99,weight_g:0}).success).toBe(false);});
 it("rejects duplicate bill-of-material lines",()=>{expect(formulationSchema.safeParse({name:"Recipe",variation_id:a,notes:"",lines:[{material_id:b,quantity:"1"},{material_id:b,quantity:"2"}]}).success).toBe(false);});
 it("requires whole finished units in production",()=>{expect(productionActionSchema.safeParse({action:"start",operation_key:a,formulation_id:a,warehouse_id:b,batch_code:"B",quantity:1.5,additional_cost_minor:0,notes:""}).success).toBe(false);});
 it("requires written quality decisions",()=>{expect(productionActionSchema.safeParse({action:"approve",id:a,revision:1,quality_notes:""}).success).toBe(false);});
});
describe("sales rules",()=>{
 it("requires an explicit tax rate on each order line",()=>{expect(orderActionSchema.safeParse({action:"create",operation_key:a,customer_id:a,warehouse_id:b,channel:"manual",payment_method:"prepaid",notes:"",lines:[{variation_id:a,quantity:1}]}).success).toBe(false);});
 it("computes tax in exact integer paise",()=>{expect(taxAmount(10000,1800)).toBe(1800);expect(taxAmount(103,500)).toBe(5);});
 it("requires HTTPS shipment tracking",()=>{expect(orderActionSchema.safeParse({action:"ship",id:a,revision:1,courier:"Courier",awb:"AWB",tracking_url:"javascript:alert(1)"}).success).toBe(false);});
 it("rejects unknown or excess scanned units",()=>{const expected=[{barcode:"ABC",quantity:2}];const first=addBarcodeScan({},"ABC",expected);expect(first["ABC"]).toBe(1);const second=addBarcodeScan(first,"ABC",expected);expect(second["ABC"]).toBe(2);expect(()=>addBarcodeScan(second,"ABC",expected)).toThrow();expect(()=>addBarcodeScan({},"WRONG",expected)).toThrow();});
 it("requires a positive manual payment and a transaction reference",()=>{expect(orderActionSchema.safeParse({action:"payment",id:a,revision:1,operation_key:b,kind:"receipt",amount_minor:0,reference:""}).success).toBe(false);});
});
describe("report rules",()=>{
 it("uses inclusive India-time dates",()=>{expect(reportDateBounds("2026-12-07","2026-12-07")).toEqual({from:"2026-12-07T00:00:00+05:30",to:"2026-12-07T23:59:59.999999+05:30"});});
 it("rejects inverted date ranges",()=>{expect(reportSchema.safeParse({kind:"orders",from:"2026-12-08",to:"2026-12-07",page:0}).success).toBe(false);});
});
