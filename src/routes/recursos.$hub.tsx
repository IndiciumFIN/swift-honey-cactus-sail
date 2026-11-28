import { createFileRoute, notFound } from "@tanstack/react-router";
import { Shell } from "@/components/site/shell";
import { ResourceHubPage } from "@/components/site/acervo-hub";
import { isResourceHub, resourceHub } from "@/lib/acervo-hubs";

export const Route = createFileRoute("/recursos/$hub")({
  loader: ({ params }) => {
    if (!isResourceHub(params.hub)) throw notFound();
    const hub = resourceHub(params.hub);
    return { title: hub.title, lead: hub.lead };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} · Recursos · Calculadoras de Enfermagem` : "Recursos" },
      { name: "description", content: loaderData?.lead ?? "" },
    ],
  }),
  component: ResourceHubRoute,
  notFoundComponent: () => {
    throw notFound();
  },
});

function ResourceHubRoute() {
  const { hub } = Route.useParams();
  return (
    <Shell>
      <ResourceHubPage hub={hub} />
    </Shell>
  );
}
