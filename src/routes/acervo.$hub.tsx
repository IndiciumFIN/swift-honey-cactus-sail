import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { legacyAcervoTarget } from "@/lib/acervo-hubs";

/** Endereços antigos. O hub misto não existe mais. */
export const Route = createFileRoute("/acervo/$hub")({
  beforeLoad: ({ params }) => {
    const target = legacyAcervoTarget[params.hub];
    if (target === "/bibliotecas") throw redirect({ to: "/bibliotecas" });
    if (target === "/recursos/formularios") throw redirect({ to: "/recursos/$hub", params: { hub: "formularios" } });
    if (target === "/recursos/formatos") throw redirect({ to: "/recursos/$hub", params: { hub: "formatos" } });
    if (target === "/recursos/provas") throw redirect({ to: "/recursos/$hub", params: { hub: "provas" } });
    if (target === "/recursos/pdfs") throw redirect({ to: "/recursos/$hub", params: { hub: "pdfs" } });
    if (target === "/recursos/slides") throw redirect({ to: "/recursos/$hub", params: { hub: "slides" } });
    if (target === "/recursos/infograficos") throw redirect({ to: "/recursos/$hub", params: { hub: "infograficos" } });
    throw notFound();
  },
});
