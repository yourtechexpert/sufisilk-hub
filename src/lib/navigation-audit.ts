import { NAV } from "./nav";
/** Keeps unimplemented entries visible and countable; a concrete destination is not full module acceptance. */
export function auditNavigation(){
 const items=NAV.flatMap(g=>g.items.map(i=>({group:g.slug,title:i.title,slug:i.slug,destination:i.to??`/m/${g.slug}/${i.slug}`,implemented:!!i.to})));
 return {groups:NAV.length,total:items.length,implemented:items.filter(i=>i.implemented).length,uniqueImplemented:new Set(items.filter(i=>i.implemented).map(i=>i.destination)).size,placeholders:items.filter(i=>!i.implemented),items};
}
