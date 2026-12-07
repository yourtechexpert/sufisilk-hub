import {createClient} from "@supabase/supabase-js";
import {z} from "zod";
import type {Database} from "@/integrations/supabase/types";
import {validateConnection} from "./connection-config";
import {toPublicProduct} from "./storefront-contract";
const query=z.object({slug:z.string().max(180).regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/),page:z.coerce.number().int().min(0).max(10000)});
export async function publicCatalogueResponse(request:Request):Promise<Response>{
 const url=new URL(request.url);const parsed=query.safeParse({slug:url.searchParams.get("slug")??"",page:url.searchParams.get("page")??"0"});
 if(!parsed.success)return Response.json({error:"Invalid catalogue query"},{status:400});
 const backend=process.env["SUPABASE_URL"],key=process.env["SUPABASE_PUBLISHABLE_KEY"];
 if(!backend||!key||validateConnection(backend,key).state!=="configured")return Response.json({error:"Catalogue unavailable"},{status:503});
 const client=createClient<Database>(backend,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith("sb_")&&h.get("Authorization")===`Bearer ${key}`)h.delete("Authorization");h.set("apikey",key);return fetch(input,{...init,headers:h});}}});
 const {data,error}=await client.rpc("read_public_catalogue",{p_slug:parsed.data.slug,p_page:parsed.data.page});
 if(error||!Array.isArray(data))return Response.json({error:"Catalogue unavailable"},{status:503});
 try {
  const items=data.map(item=>toPublicProduct({...item as Record<string,unknown>,status:"published"})).filter(item=>item!==null);
  return Response.json({items,page:parsed.data.page,page_size:25},{headers:{"Cache-Control":"no-store"}});
 } catch {return Response.json({error:"Catalogue unavailable"},{status:503});}
}
