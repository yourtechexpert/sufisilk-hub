import {describe,it,expect,vi,beforeEach} from "vitest";
import {render,screen,fireEvent,waitFor,cleanup} from "@testing-library/react";
import {QueryClient,QueryClientProvider} from "@tanstack/react-query";
const mocks=vi.hoisted(()=>({read:vi.fn(),save:vi.fn(),docs:vi.fn(),register:vi.fn(),rules:vi.fn(),ruleSave:vi.fn(),preview:vi.fn()}));
vi.mock("@tanstack/react-start",()=>({useServerFn:(fn:unknown)=>fn}));
vi.mock("@/lib/auth",()=>({useAuth:()=>({configured:true,staff:{user_id:"00000000-0000-4000-8000-000000000001",role:"super_admin",status:"active"}})}));
vi.mock("@/lib/business-profile.functions",()=>({readBusinessProfile:mocks.read,saveBusinessProfile:mocks.save,listCompliance:mocks.docs,registerCompliance:mocks.register,listGstRules:mocks.rules,saveGstRule:mocks.ruleSave,previewGst:mocks.preview}));
vi.mock("@/components/hub/UnsavedChangesDialog",()=>({UnsavedChangesDialog:()=>null}));
import {BusinessProfilePage} from "@/components/hub/BusinessProfilePage";
beforeEach(()=>{cleanup();mocks.read.mockResolvedValue({id:1,revision:4,legal_name:"SARFRAZ AHMAD FAROOQUI",trade_name:"SUFISILK",address:"Full original address",gstin:"09AAQPF3523M2ZC",state_code:"09",signature_name:"SARFRAZ AHMAD FAROOQUI",signatory_designation:"Proprietor",invoice_prefix:"SS",credit_prefix:"CN",profile:{pan:"AAQPF3523M",country:"India",currency:"INR",timezone:"Asia/Kolkata",financial_year_start:"04-01",einvoice_status:"disabled",eway_status:"disabled"}});mocks.docs.mockResolvedValue({rows:[],total:0});mocks.rules.mockResolvedValue({rows:[],total:0});mocks.save.mockReset().mockResolvedValue({saved:true});});
describe("authoritative legal profile save",()=>{it("preserves the unchanged private profile and revision when editing an official address",async()=>{
 render(<QueryClientProvider client={new QueryClient({defaultOptions:{queries:{retry:false}}})}><BusinessProfilePage page={0} onPage={()=>{}}/></QueryClientProvider>);
 const address=await screen.findByLabelText("Formatted invoice address");
 fireEvent.change(address,{target:{value:"Full new address\nwith every supplied line"}});
 fireEvent.click(screen.getByRole("button",{name:"Save authoritative business details"}));
 await waitFor(()=>expect(mocks.save.mock.calls[0]?.[0]).toEqual({data:expect.objectContaining({revision:4,address:"Full new address\nwith every supplied line",profile:expect.objectContaining({pan:"AAQPF3523M"})})}));
});});
