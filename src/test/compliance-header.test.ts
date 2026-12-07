import {it,expect,vi,afterEach} from "vitest";
import {privateFileHeaderValid} from "@/lib/compliance-files.server";
afterEach(()=>vi.unstubAllGlobals());
it("accepts actual PDF headers but rejects disguised HTML private uploads",async()=>{vi.stubGlobal("fetch",vi.fn(async()=>new Response("%PDF-1.7 actual header")));expect(await privateFileHeaderValid("https://example.invalid/private","application/pdf")).toBe(true);vi.stubGlobal("fetch",vi.fn(async()=>new Response("<script>not a PDF</script>")));expect(await privateFileHeaderValid("https://example.invalid/private","application/pdf")).toBe(false);});
