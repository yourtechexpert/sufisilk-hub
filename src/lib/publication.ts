import {z} from "zod";
export const publicImageUrl=z.url().max(2000).refine(value=>{const u=new URL(value);return u.protocol==="https:"&&!u.username&&!u.password&&!u.pathname.includes('/storage/v1/object/sign/')&&![...u.searchParams.keys()].some(key=>['token','signature','x-amz-signature'].includes(key.toLowerCase()));},"Use a permanent public HTTPS image URL, not a private temporary link");
export const publicationSchema=z.discriminatedUnion("action",[
 z.object({action:z.literal("publish"),id:z.uuid(),revision:z.number().int().positive(),images:z.array(publicImageUrl).min(1).max(20)}),
 z.object({action:z.literal("withdraw"),id:z.uuid(),revision:z.number().int().positive()}),
]);
