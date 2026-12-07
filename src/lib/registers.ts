import { z } from "zod";
import { inrToMinorUnits } from "./money";
import { gstinSchema } from "./gst";
const base = { id: z.uuid().optional(), revision: z.number().int().positive().optional(), name: z.string().trim().min(1).max(160), notes: z.string().max(10000) };
export const minorMoney = z.number().int().nonnegative().max(Number.MAX_SAFE_INTEGER);
export const quantityText = z.string().regex(/^[0-9]{1,9}(\.[0-9]{1,3})?$/).refine(v => Number(v) > 0, "Quantity must be greater than zero");
const date = z.iso.date();
export const customerSchema = z.object({ ...base, email: z.union([z.email(),z.literal("")]), phone: z.string().max(40), address: z.string().max(2000), gstin: z.union([gstinSchema,z.literal("")]) });
export const warehouseSchema = z.object({ ...base, code: z.string().regex(/^[A-Z0-9_-]{1,30}$/), address: z.string().max(2000) });
export const expenseSchema = z.object({ ...base, category: z.enum(["shipping","marketplace","manufacturing","utilities","other"]), amount_minor: minorMoney, expense_date: date, reference: z.string().max(160) });
export const quotationSchema = z.object({ ...base, supplier_id: z.uuid(), material_id: z.uuid(), supplier_fragrance_name: z.string().max(160), unit_price_minor: minorMoney, minimum_quantity: quantityText, valid_until: date });
export const registerSchemas = { customers: customerSchema, warehouses: warehouseSchema, expenses: expenseSchema, supplier_quotations: quotationSchema };
export type RegisterKind = keyof typeof registerSchemas;
export const registerFields = {
  customers: [["name","Customer name"],["email","Email"],["phone","Phone"],["address","Address"],["gstin","GSTIN (optional)"],["notes","Internal notes"]],
  warehouses: [["name","Warehouse name"],["code","Warehouse code"],["address","Address"],["notes","Internal notes"]],
  expenses: [["name","Expense name"],["category","Expense category"],["amount_minor","Amount (INR)"],["expense_date","Expense date"],["reference","Document reference"],["notes","Internal notes"]],
  supplier_quotations: [["name","Quotation reference"],["supplier_id","Supplier"],["material_id","Material"],["supplier_fragrance_name","Original supplier fragrance name"],["unit_price_minor","Price per material stock unit (INR)"],["minimum_quantity","Minimum quantity (material stock unit)"],["valid_until","Valid until"],["notes","Internal notes"]],
} as const;
export const registerPermissions = { customers: ["customers.view","customers.manage","customers.manage"], warehouses: ["inventory.view","inventory.manage","inventory.manage"], expenses: ["finance.view","finance.manage","finance.manage"], supplier_quotations: ["suppliers.view","suppliers.manage","suppliers.manage"] } as const;
export const registerTitles = { customers: "Customers", warehouses: "Warehouses", expenses: "Expenses", supplier_quotations: "Supplier quotations" };
export function moneyFormValues(values: Record<string,string>) {
  return Object.fromEntries(Object.entries(values).map(([key,value]) => [key, key.endsWith("_minor") ? inrToMinorUnits(value) : value]));
}
