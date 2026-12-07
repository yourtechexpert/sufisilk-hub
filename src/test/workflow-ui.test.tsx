import {describe,it,expect,vi,beforeEach} from "vitest";
import {render,screen,fireEvent,waitFor,cleanup} from "@testing-library/react";
import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
const mocks=vi.hoisted(()=>({list:vi.fn(),action:vi.fn(),refs:vi.fn()}));
vi.mock("@tanstack/react-start",()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock("@/lib/auth",()=>({useAuth:()=>({configured:true,staff:{user_id:"00000000-0000-4000-8000-000000000001",role:"super_admin",status:"active"}})}));
vi.mock("@/lib/sales.functions",()=>({listOrders:mocks.list,orderAction:mocks.action}));
vi.mock("@/lib/operations.functions",()=>({listReferences:mocks.refs}));
vi.mock("@/components/hub/UnsavedChangesDialog",()=>({UnsavedChangesDialog:()=>null}));
import {OrdersPage} from "@/components/hub/OrdersPage";
const id="00000000-0000-4000-8000-000000000003";
function mount(){const qc=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});return render(<QueryClientProvider client={qc}><OrdersPage q="" page={0} onSearch={()=>{}}/></QueryClientProvider>);}
beforeEach(()=>{cleanup();mocks.list.mockResolvedValue({total:1,rows:[{id,name:"ORD-1",status:"confirmed",revision:2,total_minor:100,paid_minor:100,payment_method:"prepaid",channel:"manual",courier:"",awb:"",tracking_url:"",lines:[{sku:"TEST",barcode:"TEST-CODE",quantity:2}]}]});mocks.action.mockReset().mockResolvedValue({id});mocks.refs.mockResolvedValue([]);});
describe("barcode fulfillment UI",()=>{
 it("sends every scanned unit to the checked order operation",async()=>{mount();fireEvent.click(await screen.findByRole("button",{name:"Mark picked ORD-1"}));const field=screen.getByLabelText("Scan barcode");fireEvent.change(field,{target:{value:"TEST-CODE"}});fireEvent.click(screen.getByRole("button",{name:"Add scan"}));fireEvent.change(field,{target:{value:"TEST-CODE"}});fireEvent.click(screen.getByRole("button",{name:"Add scan"}));fireEvent.click(screen.getByRole("button",{name:"Save order action"}));await waitFor(()=>expect(mocks.action.mock.calls[0]?.[0]).toEqual({data:{action:"advance",id,revision:2,scans:[{barcode:"TEST-CODE",quantity:2}]}}));});
 it("does not add unknown barcodes to the operation payload",async()=>{mount();fireEvent.click(await screen.findByRole("button",{name:"Mark picked ORD-1"}));fireEvent.change(screen.getByLabelText("Scan barcode"),{target:{value:"WRONG"}});fireEvent.click(screen.getByRole("button",{name:"Add scan"}));expect(mocks.action).not.toHaveBeenCalled();expect(screen.getByRole("alert")).toHaveTextContent("Barcode is not on this order");});
});
