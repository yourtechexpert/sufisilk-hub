import { describe,it,expect } from "vitest";
import { publicContentQuery,publicContentItems } from "@/lib/public-content";
describe("explicit public CMS contract",()=>{
 it("strips private approval and source fields while preserving every body character",()=>{const [row]=publicContentItems.parse([{content_key:"homepage.hero",title:"Original title",body:"Full original\nSecond line  ",content_type:"homepage",sort_order:0,revision:1,updated_at:"2026-12-08T00:00:00Z",source_content:{private:true},approval_reference:"Private review",actor_id:"private"}]);expect(row?.body).toBe("Full original\nSecond line  ");expect(row).not.toHaveProperty("source_content");expect(row).not.toHaveProperty("approval_reference");expect(row).not.toHaveProperty("actor_id");});
 it("rejects invalid content keys and unbounded pages",()=>{expect(publicContentQuery.safeParse({key:"<script>",page:0}).success).toBe(false);expect(publicContentQuery.safeParse({key:"",page:10001}).success).toBe(false);expect(publicContentQuery.parse({key:"homepage.hero",page:"0"}).page).toBe(0);});
});
