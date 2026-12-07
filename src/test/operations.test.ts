import {describe,it,expect} from "vitest";
import {purchaseActionSchema,stockActionSchema,lineTotal,purchaseTotal} from "@/lib/operations";
import {customerSchema,warehouseSchema,expenseSchema,quotationSchema,moneyFormValues} from "@/lib/registers";
import {minorToInrText,inrToMinorUnits} from "@/lib/money";
const a="00000000-0000-4000-8000-000000000001", b="00000000-0000-4000-8000-000000000002";
describe("business register rules",()=>{
 it("requires valid warehouse codes",()=>{expect(warehouseSchema.safeParse({name:"A",code:"lower case",address:"",notes:""}).success).toBe(false);});
 it("keeps supplier fragrance identity separate",()=>{expect(quotationSchema.parse({name:"Q",supplier_id:a,material_id:b,supplier_fragrance_name:"Supplier original",unit_price_minor:100,minimum_quantity:"0.125",valid_until:"2026-12-31",notes:""}).supplier_fragrance_name).toBe("Supplier original");});
 it("accepts optional GST but rejects malformed GST",()=>{expect(customerSchema.safeParse({name:"Customer",email:"",phone:"",address:"",gstin:"bad",notes:""}).success).toBe(false);});
 it("stores expenses in integer paise only",()=>{expect(expenseSchema.safeParse({name:"Expense",category:"shipping",amount_minor:1.25,expense_date:"2026-12-07",reference:"",notes:""}).success).toBe(false);expect(moneyFormValues({amount_minor:"1.25"})["amount_minor"]).toBe(125);});
 it("round-trips the maximum supported amount without losing paise",()=>{expect(inrToMinorUnits(minorToInrText(Number.MAX_SAFE_INTEGER))).toBe(Number.MAX_SAFE_INTEGER);});
});
describe("purchasing and inventory rules",()=>{
 it("rounds three-decimal quantities half-up with exact paise",()=>{expect(lineTotal("3.125",125)).toBe(391);expect(purchaseTotal([{quantity:"3.125",unit_price_minor:125},{quantity:"6.875",unit_price_minor:125}])).toBe(1250);});
 it("rejects unsafe totals",()=>{expect(()=>lineTotal("999999999",Number.MAX_SAFE_INTEGER)).toThrow();});
 it("rejects duplicate materials in an order",()=>{expect(purchaseActionSchema.safeParse({action:"create",operation_key:b,supplier_id:a,warehouse_id:b,notes:"",lines:[{material_id:a,quantity:"1",unit_price_minor:100},{material_id:a,quantity:"2",unit_price_minor:100}]}).success).toBe(false);});
 it("requires positive receipts with at most three decimal places",()=>{expect(purchaseActionSchema.safeParse({action:"receive",id:a,revision:1,operation_key:b,material_id:a,quantity:"0"}).success).toBe(false);expect(purchaseActionSchema.safeParse({action:"receive",id:a,revision:1,operation_key:b,material_id:a,quantity:"1.0001"}).success).toBe(false);});
 it("rejects same-warehouse and negative transfers",()=>{const base={kind:"transfer",material_id:a,warehouse_id:a,destination_id:a,quantity:"1",reason:"Transfer",operation_key:b};expect(stockActionSchema.safeParse(base).success).toBe(false);expect(stockActionSchema.safeParse({...base,destination_id:b,quantity:"-1"}).success).toBe(false);});
 it("allows signed adjustments with reasons but no zero movements",()=>{const base={kind:"adjust",material_id:a,warehouse_id:a,destination_id:"",quantity:"-1.125",reason:"Count correction",operation_key:b};expect(stockActionSchema.safeParse(base).success).toBe(true);expect(stockActionSchema.safeParse({...base,quantity:"0"}).success).toBe(false);expect(stockActionSchema.safeParse({...base,reason:""}).success).toBe(false);});
});
