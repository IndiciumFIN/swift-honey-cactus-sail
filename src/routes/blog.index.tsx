
import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Shell } from "@/components/site/shell";
import { ArticlePage } from "@/components/article/article-page";
import { curiosityCatalog, curiosityCategoryLabels } from "@/lib/content/curiosidades/catalog";

export const Route = createFileRoute("/blog/")({
  head: () => ({
    meta: [
      { title: "Blog de enfermagem · Calculadoras de Enfermagem" },
      { name: "description", content: "Hub do blog. Notas originais sobre a história e a cultura da enfermagem. Não são orientação clínica." },
    ],
  }),
  component: BlogIndex,
});

function BlogIndex() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const categories = Object.entries(curiosityCategoryLabels).filter(([id]) => curiosityCatalog.some((item) => item.category === id));
  const filtered = curiosityCatalog.filter((item) => {
    const matchesCategory = category === "all" || item.category === category;
    const matchesQuery = (item.title + " " + item.category).toLocaleLowerCase("pt-BR").includes(query.trim().toLocaleLowerCase("pt-BR"));
    return matchesCategory && matchesQuery;
  });
  return (
    <Shell>
      <ArticlePage
        kind="secao"
        crumbs={[{ label: "Início", to: "/" }, { label: "Blog" }]}
        eyebrow="Blog"
        title="Blog de enfermagem"
        lead="Hub exclusivo das notas originais. Não é biblioteca, não é recurso e não substitui fonte clínica nem norma."
      >
        <section className="inst-sec" aria-labelledby="blog-explore">
          <h2 id="blog-explore">Notas deste hub</h2>
          <p>São {curiosityCatalog.length} notas publicadas por autorização do responsável. Nenhuma é orientação clínica.</p>
          <div className="patient-grid">
            <label className="field">
              <span>Buscar por palavra-chave</span>
              <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Ex.: Nightingale, símbolos, história" />
            </label>
            <label className="field">
              <span>Categoria</span>
              <select value={category} onChange={(event) => setCategory(event.target.value)}>
                <option value="all">Todas as categorias</option>
                {categories.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
              </select>
            </label>
          </div>
          <p aria-live="polite">{filtered.length} artigo(s) encontrado(s).</p>
          <ul className="related-grid">
            {filtered.map((item) => (
              <li key={item.slug}>
                <Link className="nav-card" to="/blog/$slug" params={{ slug: item.slug }}>
                  <h3>{item.title}</h3>
                  <p>{curiosityCategoryLabels[item.category] ?? item.category}</p>
                </Link>
              </li>
            ))}
          </ul>
          {filtered.length === 0 ? <p>Nenhum artigo corresponde à busca. Experimente outro termo.</p> : null}
        </section>
      </ArticlePage>
    </Shell>
  );
}
