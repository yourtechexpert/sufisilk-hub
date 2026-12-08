import { describe,it,expect } from "vitest";
import { readdirSync,readFileSync } from "node:fs";
import { join } from "node:path";
import { auditNavigation } from "@/lib/navigation-audit";
import { visibleNav } from "@/lib/nav";
import { can } from "@/lib/permissions";
function files(dir:string):string[]{return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):[join(dir,e.name)]);}
describe("internal navigation coverage",()=>{
 it("has a registered page for every implemented destination",()=>{const paths=files("src/routes").flatMap(p=>[...readFileSync(p,"utf8").matchAll(/createFileRoute\(["']([^"']+)["']\)/g)].map(m=>(m[1]??"").replace(/^\/_hub(?=\/|$)/,"")));for(const item of auditNavigation().items.filter(i=>i.implemented))expect(paths,item.title).toContain(item.destination);});
 it("replaces the three confirmed manufacturing placeholders",()=>{for(const slug of ["fragrance-oils","bottles-and-packaging","manufacturing-costs"])expect(auditNavigation().items.find(i=>i.group==="manufacturing"&&i.slug===slug)?.implemented).toBe(true);});
 it("continues to expose and report unfinished modules",()=>{const audit=auditNavigation();expect(audit.total).toBe(audit.implemented+audit.placeholders.length);expect(audit.groups).toBe(12);expect(audit.placeholders.find(i=>i.slug==="bundles-and-gift-sets")).toBeDefined();});
 it("hides order reports from procurement staff without orders access",()=>{const groups=visibleNav({role:"procurement_manager",status:"active"},true);const reports=groups.find(g=>g.slug==="reports");expect(reports?.items.some(i=>i.to==="/reports/sales")).toBe(false);expect(reports?.items.some(i=>i.to==="/reports/inventory")).toBe(true);});
 it("does not give order-only staff the dedicated printing permission",()=>{expect(can({role:"order_manager",status:"active"},"inventory.print")).toBe(false);expect(can({role:"inventory_manager",status:"active"},"inventory.print")).toBe(true);});
});
