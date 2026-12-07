import {describe,it,expect,vi,beforeEach,afterEach} from "vitest";
import {render,screen,fireEvent,waitFor,cleanup} from "@testing-library/react";
import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
import type {ReactNode} from "react";
const mocks=vi.hoisted(()=>({list:vi.fn(),save:vi.fn(),history:vi.fn(),inventory:vi.fn(),move:vi.fn(),dashboard:vi.fn()}));
vi.mock("@tanstack/react-start",()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock("@tanstack/react-router",()=>({Link:({children}:{children:ReactNode})=><span>{children}</span>}));
vi.mock("@/lib/auth",()=>({useAuth:()=>({configured:true,staff:{user_id:"00000000-0000-4000-8000-000000000001",role:"super_admin",status:"active"}})}));
vi.mock("@/lib/work-records.functions",()=>({listWorkRecords:mocks.list,saveWorkRecord:mocks.save,workHistory:mocks.history}));
vi.mock("@/lib/finished-inventory.functions",()=>({listFinishedInventory:mocks.inventory,finishedStockAction:mocks.move}));
vi.mock("@/lib/dashboard.functions",()=>({getDashboardActivity:mocks.dashboard}));
vi.mock("@/components/hub/ReferenceSelect",()=>({ReferenceSelect:({id,value,onChange}:{id:string;value:string;onChange:(v:string)=>void})=><input id={id} value={value} onChange={e=>onChange(e.target.value)}/>}));
vi.mock("@/components/hub/UnsavedChangesDialog",()=>({UnsavedChangesDialog:()=>null}));
import {WorkRecordsPage} from "@/components/hub/WorkRecordsPage";
import {FinishedInventoryPage} from "@/components/hub/FinishedInventoryPage";
import {DashboardOverview} from "@/components/hub/DashboardOverview";
const id="00000000-0000-4000-8000-000000000001";const other="00000000-0000-4000-8000-000000000002";
function wrap(node:ReactNode){return <QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}})}>{node}</QueryClientProvider>;}
beforeEach(()=>{vi.clearAllMocks();mocks.list.mockResolvedValue({rows:[],total:0});mocks.save.mockResolvedValue({id});mocks.history.mockResolvedValue({rows:[],total:0});mocks.inventory.mockResolvedValue({rows:[],total:0});mocks.move.mockRejectedValue(new Error("Temporary refusal"));mocks.dashboard.mockResolvedValue({orders:0,order_value_minor:"0",customers:0,receipts_minor:"0",refunds_minor:"0",expenses_minor:"0",purchase_approvals:0,quality_approvals:0,pending_shipments:0,production_in_progress:0,finished_available:0,low_stock:0,expiring_lots:0,raw_value_minor:"0",raw_value_incomplete:false,channels:[],recent_orders:[]});});
afterEach(cleanup);
describe("new workflow interactions",()=>{
 it("saves the full original complaint and chosen priority",async()=>{
 render(wrap(<WorkRecordsPage kind="support" q="" status="" page={0} onSearch={()=>{}}/>));
 fireEvent.click(screen.getByRole("button",{name:"Add record"}));fireEvent.change(screen.getByLabelText("Record title"),{target:{value:"Leaking bottle"}});fireEvent.change(screen.getByLabelText("Priority"),{target:{value:"urgent"}});fireEvent.change(screen.getByLabelText("Customer enquiry or complaint"),{target:{value:"Full original complaint\nKeep every line and whitespace"}});fireEvent.click(screen.getByRole("button",{name:"Save record"}));
 await waitFor(()=>expect(mocks.save.mock.calls[0]?.[0]).toEqual({data:expect.objectContaining({kind:"support",status:"open",details:expect.objectContaining({priority:"urgent",description:"Full original complaint\nKeep every line and whitespace"})})}));
 });
 it("includes the selected record revision when saving a changed ticket",async()=>{
 mocks.list.mockResolvedValue({total:1,rows:[{id,kind:"support",name:"Existing ticket",status:"open",revision:7,details:{priority:"normal",category:"enquiry",description:"Full original",resolution:"",customer_id:"",order_id:"",product_id:"",batch_id:"",assigned_to:"",attachment_reference:"",notes:""},updated_at:"2026-12-07T00:00:00Z"}]});
 render(wrap(<WorkRecordsPage kind="support" q="" status="" page={0} onSearch={()=>{}}/>));
 fireEvent.click(await screen.findByRole("button",{name:"Edit Existing ticket"}));fireEvent.change(screen.getByLabelText("Internal notes"),{target:{value:"New authorized note"}});fireEvent.click(screen.getByRole("button",{name:"Save record"}));
 await waitFor(()=>expect(mocks.save.mock.calls[0]?.[0]).toEqual({data:expect.objectContaining({id,revision:7,details:expect.objectContaining({description:"Full original",notes:"New authorized note"})})}));
 });
 it("retains one stock operation key when retrying the same refused form",async()=>{
 render(wrap(<FinishedInventoryPage q="" page={0} view="balances" onSearch={()=>{}}/>));
 fireEvent.click(screen.getByRole("button",{name:"Transfer units"}));fireEvent.change(screen.getByLabelText("Variation",{exact:true}),{target:{value:id}});fireEvent.change(screen.getByLabelText("Source warehouse"),{target:{value:id}});fireEvent.change(screen.getByLabelText("Destination warehouse"),{target:{value:other}});fireEvent.change(screen.getByLabelText("Units to transfer"),{target:{value:"3"}});fireEvent.change(screen.getByLabelText("Reason or count reference"),{target:{value:"Move stock"}});
 fireEvent.click(screen.getByRole("button",{name:"Record inventory action"}));await screen.findByText("Temporary refusal");await waitFor(()=>expect(screen.getByRole("button",{name:"Record inventory action"})).not.toBeDisabled());fireEvent.click(screen.getByRole("button",{name:"Record inventory action"}));await waitFor(()=>expect(mocks.move).toHaveBeenCalledTimes(2));
 expect(mocks.move.mock.calls[1]?.[0]).toEqual(mocks.move.mock.calls[0]?.[0]);expect(mocks.move.mock.calls[0]?.[0]?.data).toMatchObject({quantity:3,warehouse_id:id,destination_id:other});
 });
 it("sends custom business dates to the actual activity query after navigation",async()=>{
 const onRange=vi.fn();const view=render(wrap(<DashboardOverview from="2026-12-01" to="2026-12-07" onRange={onRange}/>));
 await waitFor(()=>expect(mocks.dashboard).toHaveBeenCalledWith({data:{from:"2026-12-01",to:"2026-12-07"}}));
 fireEvent.change(screen.getByLabelText("From date"),{target:{value:"2026-11-01"}});fireEvent.click(screen.getByRole("button",{name:"Apply custom dates"}));expect(onRange).toHaveBeenCalledWith("2026-11-01","2026-12-07");
 view.rerender(wrap(<DashboardOverview from="2026-11-01" to="2026-12-07" onRange={onRange}/>));await waitFor(()=>expect(mocks.dashboard).toHaveBeenCalledWith({data:{from:"2026-11-01",to:"2026-12-07"}}));
 });
});
