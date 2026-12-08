import { readdirSync,readFileSync,writeFileSync } from "node:fs";
import { join } from "node:path";
import { auditNavigation } from "../src/lib/navigation-audit";
function files(dir:string):string[]{return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(join(dir,e.name)):[join(dir,e.name)]);}
const registered=files("src/routes").flatMap(p=>[...readFileSync(p,"utf8").matchAll(/createFileRoute\(["']([^"']+)["']\)/g)].map(m=>m[1]??""));
const routes=new Set(registered.map(p=>p.replace(/^\/_hub(?=\/|$)/,"")));
const audit=auditNavigation();const missing=audit.items.filter(i=>i.implemented&&!routes.has(i.destination));
const result={...audit,registeredRoutes:registered.length,missingDestinations:missing};
console.log(JSON.stringify(result,null,2));
if(process.argv.includes("--save"))writeFileSync("docs/navigation-audit.json",JSON.stringify(result,null,2)+"\n");
if(missing.length||(process.argv.includes("--strict")&&audit.placeholders.length))process.exitCode=1;
