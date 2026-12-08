import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { validateConnection } from "./connection-config";
import { publicContentQuery,publicContentItems } from "./public-content";
export async function publicContentResponse(request:Request):Promise<Response>{
 const url=new URL(request.url);const parsed=publicContentQuery.safeParse({key:url.searchParams.get("key")??"",page:url.searchParams.get("page")??"0"});
 if(!parsed.success)return Response.json({error:"Invalid content query"},{status:400,headers:{"Cache-Control":"no-store"}});
 const backend=process.env["SUPABASE_URL"],key=process.env["SUPABASE_PUBLISHABLE_KEY"];
 if(!backend||!key||validateConnection(backend,key).state!=="configured")return Response.json({error:"Content unavailable"},{status:503});
 const client=createClient<Database>(backend,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>{const h=new Headers(init?.headers);if(key.startsWith("sb_")&&h.get("Authorization")===`Bearer ${key}`)h.delete("Authorization");h.set("apikey",key);return fetch(input,{...init,headers:h});}}});
 const {data,error}=await client.rpc("read_public_content",{p_key:parsed.data.key,p_page:parsed.data.page});
 const result=publicContentItems.safeParse(data);if(error||!result.success)return Response.json({error:"Content unavailable"},{status:503});
 return Response.json({items:result.data,page:parsed.data.page,page_size:25},{headers:{"Cache-Control":"no-store"}});
}
