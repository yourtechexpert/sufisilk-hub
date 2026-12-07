import {z} from "zod";
import {productDraftSchema} from "./core-records";
/** Import validation never trims customer-provided names or original descriptions. */
export const catalogueImportRecord=productDraftSchema.extend({name:z.string().min(1).max(160).refine(value=>value.trim().length>0,"Product name cannot be blank")});
