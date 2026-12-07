import { supplierToken, supplierResponse, supplierRequestView } from "./supplier-links";
const headers = {
  "Cache-Control": "no-store",
  "Referrer-Policy": "no-referrer",
  "X-Content-Type-Options": "nosniff",
};
export async function supplierQuoteResponse(request: Request): Promise<Response> {
  const token = request.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
  if (!supplierToken.safeParse(token).success)
    return Response.json(
      { error: "This link is invalid or unavailable." },
      { status: 401, headers },
    );
  let response: null | ReturnType<typeof supplierResponse.parse> = null;
  if (request.method === "POST") {
    // Bounded stream, including callers without Content-Length.
    if (!request.body)
      return Response.json({ error: "Invalid response" }, { status: 400, headers });
    const reader = request.body.getReader();
    let size = 0;
    const chunks: Uint8Array[] = [];
    while (true) {
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > 128000) {
        await reader.cancel();
        return Response.json({ error: "Response too large" }, { status: 413, headers });
      }
      chunks.push(part.value);
    }
    try {
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
      }
      response = supplierResponse.parse(JSON.parse(new TextDecoder().decode(bytes)));
    } catch {
      return Response.json({ error: "Check the response fields" }, { status: 400, headers });
    }
  }
  const hash = Array.from(
    new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token))),
    (b) => b.toString(16).padStart(2, "0"),
  ).join("");
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.rpc("supplier_quote_access", {
      p_hash: hash,
      p_response: response,
    });
    if (error)
      return Response.json(
        { error: "This link is expired, revoked or unavailable." },
        { status: 403, headers },
      );
    if (response !== null) return Response.json({ status: "submitted" }, { headers });
    return Response.json(supplierRequestView.parse(data), { headers });
  } catch {
    return Response.json(
      { error: "Supplier requests are temporarily unavailable." },
      { status: 503, headers },
    );
  }
}
