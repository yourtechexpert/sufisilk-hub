import { z } from "zod";
export const publicContentQuery=z.object({key:z.string().max(180).regex(/^([a-z0-9][a-z0-9._/-]*)?$/),page:z.coerce.number().int().min(0).max(10000)});
export const publicContentItems=z.array(z.object({content_key:z.string(),title:z.string(),body:z.string(),content_type:z.string(),sort_order:z.number(),revision:z.number(),updated_at:z.string()}));
