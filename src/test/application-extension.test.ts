import {describe,it,expect} from "vitest";
import {workInput,previewEmail,workStatusForEdit} from "@/lib/work-records";
import {finishedActionInput} from "@/lib/finished-inventory";
import {dashboardPreset,dashboardRange} from "@/lib/dashboard";
const id="00000000-0000-4000-8000-000000000001";
const ticket={kind:"support",name:"Leaking bottle",status:"open",details:{priority:"high",category:"leaking_bottle",description:"Full original customer description\nwith every line",resolution:"",customer_id:"",order_id:"",product_id:"",batch_id:"",assigned_to:"",attachment_reference:"",notes:""}};
describe("private work record rules",()=>{
 it("reopens approved work as a draft before editing",()=>expect(workStatusForEdit("approved")).toBe("draft"));
 it("preserves the full customer complaint",()=>expect(workInput.parse(ticket).details).toMatchObject({description:ticket.details.description}));
 it("requires a resolution to close a ticket",()=>expect(workInput.safeParse({...ticket,status:"closed"}).success).toBe(false));
 it("accepts a closed ticket with a recorded resolution",()=>expect(workInput.safeParse({...ticket,status:"closed",details:{...ticket.details,resolution:"Replacement authorised separately"}}).success).toBe(true));
 it("requires approved artwork to carry a file and review reference",()=>{
 const draft={kind:"artwork",name:"Existing label",status:"approved",details:{category:"uv_sticker",product_id:"",variation_id:"",supplier_id:"",width_mm:"35",height_mm:"50",cost_minor:100,print_material:"",print_method:"UV",colours:"",file_reference:"",instructions:"Do not redraw",review_reference:"",notes:""}};
 expect(workInput.safeParse(draft).success).toBe(false);
 expect(workInput.safeParse({...draft,details:{...draft.details,file_reference:"Private approved original",review_reference:"Owner review"}}).success).toBe(true);
 });
 it("rejects fractional supplier lead days",()=>expect(workInput.safeParse({kind:"supplier_item",name:"Supplier item",status:"draft",details:{supplier_id:id,material_id:id,supplier_sku:"000123",original_name:"Original",grade:"",minimum_quantity:"1",lead_days:"1.5",price_minor:100,payment_terms:"",sample_information:"",document_reference:"",review_reference:"",notes:""}}).success).toBe(false));
 it("keeps exact channel SKUs and does not activate a provider",()=>{
 const row=workInput.parse({kind:"channel_mapping",name:"Manual mapping",status:"draft",details:{channel:"amazon",variation_id:id,external_sku:"0000123",listing_id:"",title:"",price_minor:19900,fulfillment_method:"",review_reference:"",notes:""}});
 expect(row.details).toMatchObject({external_sku:"0000123"});expect(row.status).toBe("draft");
 });
 it("rejects unreviewed template approval",()=>expect(workInput.safeParse({kind:"email_template",name:"Confirmation",status:"approved",details:{purpose:"transactional",subject:"Your order",body:"Full text",reply_to:"",review_reference:"",notes:""}}).success).toBe(false));
 it("leaves unknown email variables and HTML as inert text",()=>expect(previewEmail('<script>{{customer_name}}</script> {{unknown}}',{customer_name:"Alice"})).toBe('<script>Alice</script> {{unknown}}'));
});
describe("finished stock input rules",()=>{
 const transfer={action:"transfer",variation_id:id,warehouse_id:id,destination_id:"00000000-0000-4000-8000-000000000002",quantity:2,reason:"Warehouse move",operation_key:id};
 it("requires different warehouses",()=>expect(finishedActionInput.safeParse({...transfer,destination_id:id}).success).toBe(false));
 it("requires whole finished units",()=>expect(finishedActionInput.safeParse({...transfer,quantity:1.5}).success).toBe(false));
 it("requires a positive transfer",()=>expect(finishedActionInput.safeParse({...transfer,quantity:-1}).success).toBe(false));
 it("requires a reason",()=>expect(finishedActionInput.safeParse({...transfer,reason:" "}).success).toBe(false));
 it("allows zero physically counted units",()=>expect(finishedActionInput.safeParse({action:"create_count",variation_id:id,warehouse_id:id,quantity:0,reason:"Count empty shelf",operation_key:id}).success).toBe(true));
 it("rejects a zero adjustment",()=>expect(finishedActionInput.safeParse({action:"adjust",variation_id:id,warehouse_id:id,quantity:0,reason:"Nothing",operation_key:id}).success).toBe(false));
 it("requires an expected count revision before posting",()=>expect(finishedActionInput.safeParse({action:"post_count",id,operation_key:id}).success).toBe(false));
});
describe("business date ranges",()=>{
 it("covers seven inclusive days",()=>expect(dashboardPreset("Last 7 days","2026-12-07")).toEqual({from:"2026-12-01",to:"2026-12-07"}));
 it("covers thirty inclusive days",()=>expect(dashboardPreset("Last 30 days","2026-12-07")).toEqual({from:"2026-11-08",to:"2026-12-07"}));
 it("handles yesterday across a year boundary",()=>expect(dashboardPreset("Yesterday","2027-01-01")).toEqual({from:"2026-12-31",to:"2026-12-31"}));
 it("handles a leap-year previous month",()=>expect(dashboardPreset("Previous month","2024-03-15")).toEqual({from:"2024-02-01",to:"2024-02-29"}));
 it("starts the financial year on April 1",()=>expect(dashboardPreset("Financial year","2027-03-31")).toEqual({from:"2026-04-01",to:"2027-03-31"}));
 it("starts a new financial year in April",()=>expect(dashboardPreset("Financial year","2027-04-01")).toEqual({from:"2027-04-01",to:"2027-04-01"}));
 it("rejects reverse ranges",()=>expect(dashboardRange.safeParse({from:"2026-12-08",to:"2026-12-07"}).success).toBe(false));
 it("rejects unbounded historical queries",()=>expect(dashboardRange.safeParse({from:"2020-01-01",to:"2026-12-07"}).success).toBe(false));
});
