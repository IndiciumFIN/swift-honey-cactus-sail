import { resourceEntries, type ResourceHubId } from "@/lib/acervo-hubs";
import { getLibrary, libraryDefinitions, type LibraryDefinition } from "@/lib/bibliotecas";
import { curiosityCatalog, curiosityCategoryLabels } from "@/lib/content/curiosidades/catalog";
import { getTool, tools } from "@/lib/tools/catalog";
import type { ClinicalTool } from "@/lib/tools/types";

export type PagePeer = {
  to: "/blog/$slug" | "/recursos/$hub" | "/secao/$slug" | "/ferramentas/$slug" | "/bibliotecas";
  params?: { slug?: string; hub?: string };
  title: string;
  text?: string;
};

/** Bibliotecas relacionam só a mesma família. Um hub relaciona só o que ele agrupa. */
export function libraryPeers(slug: string): LibraryDefinition[] {
  const lib = getLibrary(slug);
  if (!lib || lib.nature === "triage") return [];
  if (lib.nature === "hub") {
    return (lib.gathers ?? []).flatMap((item) => {
      const found = getLibrary(item);
      return found ? [found] : [];
    });
  }
  return libraryDefinitions.filter((item) => item.nature === "library" && item.family === lib.family && item.slug !== slug);
}

/** Recurso relaciona os outros recursos do mesmo hub. Não puxa biblioteca nem blog. */
export function resourcePeers(id: string): PagePeer[] {
  return resourceEntries
    .filter((item) => item.id !== id)
    .map((item) => ({
      to: "/recursos/$hub" as const,
      params: { hub: item.id },
      title: item.title,
      text: item.text,
    }));
}

/** Formato filho relaciona os outros formatos, mais a página do tipo. */
export function formatPeers(id: Exclude<ResourceHubId, "formularios" | "formatos" | "provas">): PagePeer[] {
  const siblings = (["pdfs", "slides", "infograficos"] as const)
    .filter((hub) => hub !== id)
    .map((hub) => ({
      to: "/recursos/$hub" as const,
      params: { hub },
      title: hub === "pdfs" ? "PDFs" : hub === "slides" ? "Slides" : "Infográficos",
      text: "Mesmo tipo de recurso.",
    }));
  return [
    { to: "/recursos/$hub", params: { hub: "formatos" }, title: "Formatos", text: "Página deste tipo." },
    ...siblings,
  ];
}

/** Ferramenta relaciona só o mesmo tipo. Escala não abre calculadora, e o contrário também. */
export function toolPeers(tool: ClinicalTool): ClinicalTool[] {
  const sameKind = (slug: string) => {
    const found = getTool(slug);
    return found && found.kind === tool.kind && found.slug !== tool.slug ? found : null;
  };
  const listed = tool.related.map(sameKind).filter((item): item is ClinicalTool => Boolean(item));
  const seen = new Set([tool.slug, ...listed.map((item) => item.slug)]);
  const more = tools.filter((item) => item.kind === tool.kind && !seen.has(item.slug));
  const sameCategory = more.filter((item) => item.category === tool.category);
  const rest = more.filter((item) => item.category !== tool.category);
  return [...listed, ...sameCategory, ...rest].slice(0, 4);
}

/** Nota do blog relaciona nota da mesma categoria. Não sai do hub do blog. */
export function blogPeers(slug: string, declared: readonly string[], categoryHint?: string): PagePeer[] {
  const self = curiosityCatalog.find((item) => item.slug === slug);
  const category = self?.category ?? categoryHint;
  const titled = (itemSlug: string): PagePeer | null => {
    const item = curiosityCatalog.find((row) => row.slug === itemSlug);
    if (!item || item.slug === slug) return null;
    if (category && item.category !== category) return null;
    return {
      to: "/blog/$slug",
      params: { slug: item.slug },
      title: item.title,
      text: curiosityCategoryLabels[item.category] ?? item.category,
    };
  };
  const fromDeclared = declared.map(titled).filter((item): item is PagePeer => Boolean(item));
  if (fromDeclared.length > 0) return fromDeclared.slice(0, 4);
  if (!category) return [];
  return curiosityCatalog
    .filter((item) => item.slug !== slug && (!category || item.category === category))
    .slice(0, 3)
    .flatMap((item) => {
      const peer = titled(item.slug);
      return peer ? [peer] : [];
    });
}
