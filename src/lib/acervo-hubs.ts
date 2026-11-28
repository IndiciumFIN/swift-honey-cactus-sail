/** Hub de recursos. Bibliotecas ficam em /bibliotecas. O blog fica em /blog. */
export const resourceHubIds = [
  "formularios",
  "formatos",
  "provas",
  "pdfs",
  "slides",
  "infograficos",
] as const;

export type ResourceHubId = (typeof resourceHubIds)[number];

/** @deprecated Use ResourceHubId. Mantido para destinos já gravados. */
export type AcervoHubId = ResourceHubId;

export type ResourceHub = {
  id: ResourceHubId;
  title: string;
  lead: string;
  text: string;
};

export const resourceHubs: ResourceHub[] = [
  {
    id: "formularios",
    title: "Formulários",
    lead: "Hub de recursos. Escalas em branco para imprimir no plantão. Cada formulário abre a ferramenta.",
    text: "Escalas em branco. A impressão sai na própria ferramenta.",
  },
  {
    id: "formatos",
    title: "Formatos",
    lead: "PDFs, slides e infográficos são recursos. Não são bibliotecas e não são o blog.",
    text: "PDF, slides e infográfico, cada um na sua página.",
  },
  {
    id: "provas",
    title: "Provas de concurso",
    lead: "Recurso de estudo. Documento de prova, separado do simulado interativo e da biblioteca.",
    text: "Documentos de concurso, separados do simulado.",
  },
  {
    id: "pdfs",
    title: "PDFs",
    lead: "Arquivos PDF publicados como recurso.",
    text: "Arquivos PDF.",
  },
  {
    id: "slides",
    title: "Slides",
    lead: "Lâminas de apresentação. Recurso, não biblioteca.",
    text: "Lâminas.",
  },
  {
    id: "infograficos",
    title: "Infográficos",
    lead: "Infográficos publicados, um endereço por título.",
    text: "Infográficos.",
  },
];

/** @deprecated Use resourceHubs. */
export const acervoHubs = resourceHubs;

export function isResourceHub(value: string): value is ResourceHubId {
  return (resourceHubIds as readonly string[]).includes(value);
}

/** @deprecated Use isResourceHub. */
export const isAcervoHub = isResourceHub;

export function resourceHub(id: string): ResourceHub {
  const found = resourceHubs.find((item) => item.id === id);
  if (!found) throw new Error("Recurso desconhecido.");
  return found;
}

/** @deprecated Use resourceHub. */
export const acervoHub = resourceHub;

/** Entradas do hub de recursos. Sem bibliotecas, sem blog e sem imagens. */
export const resourceEntries: {
  id: "formularios" | "formatos" | "provas";
  title: string;
  text: string;
  to: `/recursos/${"formularios" | "formatos" | "provas"}`;
}[] = [
  { id: "formularios", title: "Formulários", text: resourceHubs[0].text, to: "/recursos/formularios" },
  { id: "formatos", title: "Formatos", text: resourceHubs[1].text, to: "/recursos/formatos" },
  { id: "provas", title: "Provas de concurso", text: resourceHubs[2].text, to: "/recursos/provas" },
];

/** Endereços antigos de /acervo. Imagens vão para a biblioteca. O resto vai para recursos. */
export const legacyAcervoTarget: Record<string, "/bibliotecas" | `/recursos/${ResourceHubId}`> = {
  imagens: "/bibliotecas",
  formularios: "/recursos/formularios",
  formatos: "/recursos/formatos",
  provas: "/recursos/provas",
  pdfs: "/recursos/pdfs",
  slides: "/recursos/slides",
  infograficos: "/recursos/infograficos",
};
