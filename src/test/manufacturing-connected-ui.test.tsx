import {describe,it,expect,vi,beforeEach,afterEach} from "vitest";
import {render,screen,fireEvent,waitFor,cleanup} from "@testing-library/react";
import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
import type {ReactNode} from "react";
const mocks=vi.hoisted(()=>({view:vi.fn(),estimate:vi.fn()}));
vi.mock("@tanstack/react-start",()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock("@tanstack/react-router",()=>({Link:({children}:{children:ReactNode})=><span>{children}</span>}));
vi.mock("@/lib/auth",()=>({useAuth:()=>({configured:true,staff:{user_id:"00000000-0000-4000-8000-000000000001",role:"super_admin",status:"active"}})}));
vi.mock("@/lib/manufacturing-views.functions",()=>({manufacturingView:mocks.view,estimateManufacturing:mocks.estimate}));
vi.mock("@/components/hub/ReferenceSelect",()=>({ReferenceSelect:({id,value,onChange}:{id:string;value:string;onChange:(v:string)=>void})=><input id={id} value={value} onChange={e=>onChange(e.target.value)}/>}));
import {ManufacturingCostsPage} from "@/components/hub/ManufacturingCostsPage";
import {ManufacturingMaterialsPage} from "@/components/hub/ManufacturingMaterialsPage";
import {manufacturingEstimateInput} from "@/lib/manufacturing-views";
import {materialSchema} from "@/lib/core-records";
import {productionActionSchema} from "@/lib/workflows";
const id="00000000-0000-4000-8000-000000000001";
function wrap(node:ReactNode){return <QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}})}>{node}</QueryClientProvider>;}
beforeEach(()=>{vi.clearAllMocks();mocks.view.mockResolvedValue({kind:"costs",rows:[],total:0});mocks.estimate.mockResolvedValue({formulation:"Original recipe",revision:7,quantity:10,lines:[],cost_known:false,material_cost_minor:null,additional_cost_minor:1234,total_minor:null,unit_cost_minor:null});});afterEach(cleanup);
describe("connected manufacturing",()=>{
 it("sends exact additional paise and planned quantity for a warehouse estimate",async()=>{render(wrap(<ManufacturingCostsPage q="" page={0} onSearch={()=>{}}/>));fireEvent.change(screen.getByLabelText("Formulation"),{target:{value:id}});fireEvent.change(screen.getByLabelText("Warehouse"),{target:{value:id}});fireEvent.change(screen.getByLabelText("Planned units"),{target:{value:"10"}});fireEvent.change(screen.getByLabelText("Labour and overhead total (INR)"),{target:{value:"12.34"}});fireEvent.click(screen.getByRole("button",{name:"Calculate estimate"}));await waitFor(()=>expect(mocks.estimate.mock.calls[0]?.[0]).toEqual({data:{formulation_id:id,warehouse_id:id,quantity:10,additional_cost_minor:1234}}));expect(await screen.findByText(/Total: Unknown/)).toBeVisible();});
 it("retains original material reference and compatibility text",()=>{const parsed=materialSchema.parse({name:"Oil",category:"fragrance_oil",unit:"g",notes:"",reorder_level:"",internal_code:"OIL-1",supplier_reference:"Original name\nEvery line ",compatibility:"No density supplied\n50 ML and 100 ML"});expect(parsed.supplier_reference).toBe("Original name\nEvery line ");expect(parsed.compatibility).toContain("50 ML and 100 ML");});
 it("refuses invalid QC output and estimate quantities before sending",()=>{expect(productionActionSchema.safeParse({action:"approve",id,revision:1,quality_notes:"QC",sellable_quantity:0}).success).toBe(false);expect(manufacturingEstimateInput.safeParse({formulation_id:id,warehouse_id:id,quantity:0,additional_cost_minor:0}).success).toBe(false);});
 it("does not invent empty supplier prices for restricted material views",async()=>{mocks.view.mockResolvedValue({kind:"oil",total:1,rows:[{id,name:"Original oil",category:"fragrance_oil",unit:"g",internal_code:"OIL-1",supplier_reference:"Original supplier name",perfume_name:null,compatibility:"",reorder_level:"2",stock:[],lots:[],quotes:null,purchases:null,formulations:null}]});render(wrap(<ManufacturingMaterialsPage kind="oil" q="" page={0} onSearch={()=>{}}/>));await screen.findByText("Original oil");expect(screen.getAllByText("Purchasing permission required.")).toHaveLength(2);expect(screen.getByText("No stock recorded")).toBeInTheDocument();});
});
