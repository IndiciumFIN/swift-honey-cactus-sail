import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/site/shell";
import { ArticlePage } from "@/components/article/article-page";
import { resourceEntries } from "@/lib/acervo-hubs";

export const Route = createFileRoute("/recursos/")({
  head: () => ({
    meta: [
      { title: "Recursos · Calculadoras de Enfermagem" },
      {
        name: "description",
        content: "Formulários, formatos e provas. Bibliotecas e blog ficam nos hubs próprios.",
      },
    ],
  }),
  component: RecursosIndex,
});

function RecursosIndex() {
  return (
    <Shell>
      <ArticlePage
        kind="secao"
        crumbs={[{ label: "Início", to: "/" }, { label: "Recursos" }]}
        eyebrow="Recursos"
        title="Recursos"
        lead="Formulários, formatos e provas. A biblioteca visual fica no hub de bibliotecas. O blog tem hub próprio."
      >
        <section className="inst-sec" aria-labelledby="hubs-recursos">
          <h2 id="hubs-recursos">Neste hub</h2>
          <ul className="related-grid">
            {resourceEntries.map((item) => (
              <li key={item.id}>
                <Link className="nav-card catalog-card" to="/recursos/$hub" params={{ hub: item.id }}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </ArticlePage>
    </Shell>
  );
}
