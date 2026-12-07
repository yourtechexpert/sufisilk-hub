/** Inspect a bounded header from a private authorized URL; never buffer the whole document. */
export async function privateFileHeaderValid(url:string,mime:string): Promise<boolean> {
 const response=await fetch(url,{headers:{Range:"bytes=0-15"}});if(!response.ok||!response.body)return false;
 const reader=response.body.getReader();const bytes:number[]=[];
 try { while(bytes.length<16){const {value,done}=await reader.read();if(done)break;if(value)for(const b of value.subarray(0,16-bytes.length))bytes.push(b);} } finally {await reader.cancel();}
 const text=new TextDecoder().decode(new Uint8Array(bytes));
 if(mime==="application/pdf")return text.startsWith("%PDF-");
 if(mime==="image/png")return bytes.slice(0,8).join(",")==="137,80,78,71,13,10,26,10";
 if(mime==="image/jpeg")return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
 return mime==="image/webp"&&text.startsWith("RIFF")&&text.slice(8,12)==="WEBP";
}
