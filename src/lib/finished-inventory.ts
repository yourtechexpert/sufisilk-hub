import { z } from "zod";
const base={operation_key:z.uuid()};
export const finishedActionInput=z.discriminatedUnion("action",[
 z.object({...base,action:z.literal("transfer"),variation_id:z.uuid(),warehouse_id:z.uuid(),destination_id:z.uuid(),quantity:z.number().int().min(1).max(1000000),reason:z.string().trim().min(1).max(500)}).refine(v=>v.warehouse_id!==v.destination_id,"Choose different warehouses"),
 z.object({...base,action:z.literal("adjust"),variation_id:z.uuid(),warehouse_id:z.uuid(),quantity:z.number().int().min(-1000000).max(1000000).refine(v=>v!==0,"Quantity cannot be zero"),reason:z.string().trim().min(1).max(500)}),
 z.object({...base,action:z.literal("create_count"),variation_id:z.uuid(),warehouse_id:z.uuid(),quantity:z.number().int().min(0).max(1000000),reason:z.string().trim().min(1).max(500)}),
 z.object({...base,action:z.enum(["post_count","cancel_count"]),id:z.uuid(),revision:z.number().int().positive()}),
]);
export const finishedListInput=z.object({q:z.string().max(100),page:z.number().int().min(0).max(10000),kind:z.enum(["balances","counts","movements"])});
