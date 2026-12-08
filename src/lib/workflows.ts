import {z} from "zod";
import {minorMoney,quantityText} from "./registers";
const base={id:z.uuid().optional(),revision:z.number().int().positive().optional()};
export const variationSaveSchema=z.object({...base,action:z.literal("save"),product_id:z.uuid(),sku:z.string().min(1).max(80),barcode:z.string().max(80).regex(/^[ -~]*$/),size:z.enum(["50 ML","100 ML","3 ML","6 ML","12 ML","Gift box"]),selling_price_minor:minorMoney,mrp_minor:minorMoney,weight_g:z.number().int().nonnegative().max(1000000)}).refine(v=>v.mrp_minor>=v.selling_price_minor,"MRP cannot be below selling price");
export const variationActionSchema=z.union([variationSaveSchema,z.object({action:z.literal("approve"),id:z.uuid(),revision:z.number().int().positive()})]);
export const formulationSchema=z.object({...base,name:z.string().trim().min(1).max(160),variation_id:z.uuid(),notes:z.string().max(10000),lines:z.array(z.object({material_id:z.uuid(),quantity:quantityText})).min(1).max(50)}).refine(v=>new Set(v.lines.map(l=>l.material_id)).size===v.lines.length,"Choose each material once");
export const productionActionSchema=z.discriminatedUnion("action",[
 z.object({action:z.literal("start"),operation_key:z.uuid(),formulation_id:z.uuid(),warehouse_id:z.uuid(),batch_code:z.string().trim().min(1).max(80),quantity:z.number().int().min(1).max(1000000),additional_cost_minor:minorMoney,notes:z.string().max(10000)}),
 z.object({action:z.literal("advance"),id:z.uuid(),revision:z.number().int().positive()}),
 z.object({action:z.enum(["approve","reject"]),id:z.uuid(),revision:z.number().int().positive(),quality_notes:z.string().trim().min(1).max(2000),sellable_quantity:z.number().int().min(1).max(1000000).optional()}),
]);
export const workflowInput=z.discriminatedUnion("kind",[z.object({kind:z.literal("variations"),record:variationActionSchema}),z.object({kind:z.literal("formulations"),record:formulationSchema}),z.object({kind:z.literal("production"),record:productionActionSchema})]);
export type WorkflowKind="variations"|"formulations"|"production";
export type WorkflowRow={id:string;name:string;status:string;revision:number;values:Record<string,string>;lines:{material_id:string;quantity:string}[];total_minor:number|null};
export const workflowListInput=z.object({kind:z.enum(["variations","formulations","production"]),q:z.string().max(100).default(""),page:z.number().int().min(0).max(10000).default(0)});
export const workflowFields={
 variations:[["product_id","Product"],["sku","SKU"],["barcode","Internal barcode (optional)"],["size","Size"],["selling_price_minor","Selling price (INR)"],["mrp_minor","MRP (INR)"],["weight_g","Shipping weight (grams)"]],
 formulations:[["name","Formulation name"],["variation_id","Output variation"],["notes","Full formulation notes"]],
 production:[["batch_code","Batch code"],["formulation_id","Formulation"],["warehouse_id","Warehouse"],["quantity","Finished units planned"],["additional_cost_minor","Labour and additional costs (INR)"],["notes","Batch notes"]],
} as const;
export const workflowTitles={variations:"Variations",formulations:"Product formulations",production:"Production batches"};
export const referenceKinds={product_id:"products",variation_id:"variations",formulation_id:"formulations",warehouse_id:"warehouses"} as const;
