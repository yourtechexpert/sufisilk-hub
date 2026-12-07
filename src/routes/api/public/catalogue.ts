import {createFileRoute} from "@tanstack/react-router";
export const Route=createFileRoute("/api/public/catalogue")({server:{handlers:{GET:async({request})=>{const {publicCatalogueResponse}=await import("@/lib/public-catalogue.server");return publicCatalogueResponse(request);}}}});
