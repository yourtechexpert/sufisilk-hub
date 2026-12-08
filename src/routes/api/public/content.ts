import { createFileRoute } from "@tanstack/react-router";
export const Route=createFileRoute("/api/public/content")({server:{handlers:{GET:async({request})=>{const {publicContentResponse}=await import("@/lib/public-content.server");return publicContentResponse(request);}}}});
