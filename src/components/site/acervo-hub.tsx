import { Link } from "@tanstack/react-router";
import { ArticlePage } from "@/components/article/article-page";
import { LibraryShelves } from "@/components/templates/library-shelves";
import { RelatedContent } from "@/components/site/related-content";
import { resourceHub, type ResourceHubId } from "@/lib/acervo-hubs";
import { formatPeers, resourcePeers } from "@/lib/page-relations";

const forms = [
  { slug: "braden", title: "Braden", text: "Risco de lesão por pressão. A folha sai na ferramenta.", kind: "escala" },
  { slug: "morse", title: "Morse", text: "Risco de quedas. A folha sai na ferramenta.", kind: "escala" },
  { slug: "apgar", title: "Apgar", text: "Avaliação do recém-nascido. A folha sai na ferramenta.", kind: "escala" },
  { slug: "gotejamento", title: "Gotejamento", text: "Velocidade de infusão. A folha sai na ferramenta.", kind: "calculadora" },
  { slug: "imc", title: "IMC", text: "Índice de massa corporal. A folha sai na ferramenta.", kind: "calculadora" },
] as const;

const formats: { hub: ResourceHubId; title: string; text: string }[] = [
  { hub: "pdfs", title: "PDFs", text: "Arquivos já publicados." },
  { hub: "slides", title: "Slides", text: "Lâminas. Recurso, não biblioteca." },
  { hub: "infograficos", title: "Infográficos", text: "Um endereço por título." },
];

export function ResourceHubPage({ hub }: { hub: string }) {
  const page = resourceHub(hub);
  const peers = page.id === "pdfs" || page.id === "slides" || page.id === "infograficos" ? formatPeers(page.id) : resourcePeers(page.id);
  return (
    <ArticlePage
      kind="secao"
      crumbs={[
        { label: "Início", to: "/" },
        { label: "Recursos", to: "/recursos" },
        { label: page.title },
      ]}
      eyebrow="Recursos"
      title={page.title}
      lead={page.lead}
    >
      {page.id === "formularios" ? (
        <section className="inst-sec">
          <h2>Ferramentas com folha</h2>
          <p>O hub de recursos não guarda a escala em branco. A impressão abre na ferramenta do mesmo tipo.</p>
          {(["escala", "calculadora"] as const).map((kind) => (
            <div key={kind}>
              <h3>{kind === "escala" ? "Escalas" : "Calculadoras"}</h3>
              <ul className="related-grid">
                {forms.filter((item) => item.kind === kind).map((item) => (
                  <li key={item.slug}>
                    <Link className="nav-card catalog-card" to="/ferramentas/$slug" params={{ slug: item.slug }}>
                      <h3>{item.title}</h3>
                      <p>{item.text}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      ) : null}
      {page.id === "formatos" ? (
        <section className="inst-sec">
          <h2>Cada formato</h2>
          <ul className="related-grid">
            {formats.map((item) => (
              <li key={item.hub}>
                <Link className="nav-card catalog-card" to="/recursos/$hub" params={{ hub: item.hub }}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {page.id === "provas" ? (
        <section className="inst-sec">
          <h2>Onde seguir</h2>
          <ul className="related-grid">
            <li>
              <Link className="nav-card catalog-card" to="/recursos/$hub" params={{ hub: "pdfs" }}>
                <h3>PDFs</h3>
                <p>Arquivos publicados, inclusive material de estudo.</p>
              </Link>
            </li>
          </ul>
        </section>
      ) : null}
      {page.id === "pdfs" ? <LibraryShelves ids={["pdfs"]} /> : null}
      {page.id === "slides" ? <LibraryShelves ids={["slides"]} /> : null}
      {page.id === "infograficos" ? <LibraryShelves ids={["infograficos"]} /> : null}
      <RelatedContent title="Mesmo tipo" items={peers} />
    </ArticlePage>
  );
}
