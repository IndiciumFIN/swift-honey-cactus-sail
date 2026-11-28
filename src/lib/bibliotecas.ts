import source from "@/content/bibliotecas-drive-manifest.json";
import localized from "@/content/bibliotecas-labels.pt-BR.json";
export type LibraryAsset = (typeof source.assets)[number];
export type VisualNature = "library" | "hub" | "triage";
export type VisualFamily = "device" | "knowledge" | "method" | "hub" | "triage";
export type LibraryDefinition = {
  slug: string;
  title: string;
  subtitle: string;
  short: string;
  heroFile?: string;
  category: string;
  tags: string[];
  nature: VisualNature;
  family: VisualFamily;
  gathers?: string[];
};
/** Visual pages only. This is not the CKO library registry. Hubs group pages that already exist. */
export const libraryDefinitions: LibraryDefinition[] = [
 {slug:"anatomia",title:"Biblioteca de Anatomia",short:"Anatomia",subtitle:"Explore os sistemas, regiões e estruturas do corpo humano em um atlas visual orientado ao estudo de enfermagem.",category:"anatomia",heroFile:"anatomy_models_and_educational_charts.png",tags:["Sistemas do corpo","Atlas anatômico","Relações clínicas"],nature:"library",family:"knowledge"},
 {slug:"seringas-e-agulhas",title:"Biblioteca de Seringas e Agulhas",short:"Seringas e agulhas",subtitle:"Conheça os componentes e formatos de materiais para administração e preparo de medicamentos.",category:"seringas-e-agulhas",heroFile:"syringe_materials_library_cover.png",tags:["Tipos e conexões","Componentes","Materiais"],nature:"library",family:"device"},
 {slug:"feridas-e-curativos",title:"Biblioteca de Feridas e Curativos",short:"Feridas e curativos",subtitle:"Acervo visual de materiais para avaliação de feridas e coberturas, com organização por objeto.",category:"feridas-e-curativos",heroFile:"curativos_biblioteca_de_materiais_médicos.png",tags:["Coberturas","Feridas","Cuidados"],nature:"library",family:"device"},
 {slug:"luvas-e-epi",title:"Biblioteca de Luvas e EPI",short:"Luvas e EPI",subtitle:"Galeria de luvas e materiais relacionados à proteção do profissional e do paciente.",category:"luvas-e-epi",heroFile:"medical_glove_library_cover.png",tags:["Luvas","Técnica","Biossegurança"],nature:"library",family:"device"},
 {slug:"nutricao",title:"Biblioteca de Nutrição",short:"Nutrição",subtitle:"Imagens de suporte nutricional, vias de administração, dispositivos e orientação ao cuidado.",category:"nutricao",heroFile:"nutricao_paciente_assets_individuais/hero_nutricao_paciente.png",tags:["Avaliação","Vias de alimentação","Suporte"],nature:"library",family:"knowledge"},
 {slug:"processo-de-enfermagem",title:"Biblioteca do Processo de Enfermagem",short:"Processo de Enfermagem",subtitle:"Representações visuais das etapas do processo de enfermagem, documentação e organização da assistência.",category:"processo-de-enfermagem",heroFile:"sae_assets_individuais_hd/00_hero_sae_fluxo.png",tags:["Coleta","Diagnóstico","Planejamento"],nature:"library",family:"method"},
 {slug:"antissepsia",title:"Biblioteca de Antissepsia",short:"Antissepsia",subtitle:"Imagens de produtos e materiais antissépticos utilizados na prática assistencial.",category:"antissepsia",heroFile:"clinical_antiseptic_supply_collection.png",tags:["Soluções","Materiais","Segurança"],nature:"library",family:"device"},
 {slug:"dispositivos-medicos",title:"Hub de Dispositivos Médicos",short:"Dispositivos médicos",subtitle:"Agrupa as bibliotecas de dispositivos já neste acervo: seringas e agulhas, feridas e curativos, luvas e EPI e antissepsia.",category:"dispositivos-medicos",heroFile:"medical_monitoring_devices_collection.png",tags:["Equipamentos","Instrumentais","Dispositivos"],nature:"hub",family:"hub",gathers:["seringas-e-agulhas","feridas-e-curativos","luvas-e-epi","antissepsia"]},
 {slug:"educacao-e-pesquisa",title:"Hub de Educação e Pesquisa",short:"Educação e pesquisa",subtitle:"Agrupa as bibliotecas de conhecimento e de método já neste acervo: anatomia, nutrição e processo de enfermagem.",category:"educacao-e-pesquisa",tags:["Educação","Materiais de estudo"],nature:"hub",family:"hub",gathers:["anatomia","nutricao","processo-de-enfermagem"]},
 {slug:"acervo-a-classificar",title:"Acervo em Triagem Editorial",short:"Triagem editorial",subtitle:"Materiais recebidos cuja classificação por tema depende de curadoria humana. Sem publicação clínica autorizada.",category:"acervo-a-classificar",tags:["HOLD_HUMAN","Metadados","Proveniência"],nature:"triage",family:"triage"},
];
export const visualGroups: { family: VisualFamily; title: string }[] = [
 { family: "device", title: "Bibliotecas de dispositivos clínicos" },
 { family: "knowledge", title: "Bibliotecas de conhecimento" },
 { family: "method", title: "Biblioteca de método" },
 { family: "hub", title: "Hubs" },
];
export const libraryAssets: LibraryAsset[] = source.assets;
export const getLibrary=(slug:string)=>libraryDefinitions.find(x=>x.slug===slug);
export const getAssets=(category:string)=>libraryAssets.filter(x=>x.category===category);
export const getAsset=(category:string,file:string)=>getAssets(category).find(x=>x.original===file);
export const heroOf=(lib:LibraryDefinition)=>getAssets(lib.category).find(a=>a.original===lib.heroFile)??getAssets(lib.category)[0];
export const idOf=(asset:LibraryAsset)=>asset.url.split('/').pop()!.replace(/\.avif$/,'');
export const assetById=(cat:string,id:string)=>getAssets(cat).find(a=>idOf(a)===id);
export function visualBadge(lib: { nature: VisualNature }) {
 if (lib.nature === "hub") return "HUB";
 if (lib.nature === "triage") return "TRIAGEM";
 return "BIBLIOTECA";
}
export function visualNoun(lib: { nature: VisualNature }) {
 if (lib.nature === "hub") return "hub";
 if (lib.nature === "triage") return "triagem";
 return "biblioteca";
}
export type AnatomySystem = {
  slug: string;
  title: string;
  description: string;
  image: string;
  child?: { slug: string; title: string; text: string };
};

/** Objetos da biblioteca de anatomia. Sistema e órgão são páginas, não âncoras da mesma tela. */
export const anatomySystems: AnatomySystem[] = [
  { slug: "sistema-esqueletico", title: "Sistema esquelético", description: "Ossos, cartilagens e articulações.", image: "system-skeletal" },
  { slug: "sistema-muscular", title: "Sistema muscular", description: "Músculos e movimentos corporais.", image: "system-muscular" },
  {
    slug: "sistema-cardiovascular",
    title: "Sistema cardiovascular",
    description: "Coração e vasos sanguíneos.",
    image: "system-heart",
    child: { slug: "coracao-humano", title: "Coração humano", text: "Órgão muscular central deste sistema." },
  },
  { slug: "sistema-respiratorio", title: "Sistema respiratório", description: "Pulmões e vias respiratórias.", image: "system-lungs" },
  { slug: "sistema-nervoso", title: "Sistema nervoso", description: "Encéfalo e vias de comunicação neural.", image: "system-brain" },
  { slug: "sistema-digestorio", title: "Sistema digestório", description: "Digestão e absorção de nutrientes.", image: "system-digestive" },
];

export const anatomySystem = (slug: string) => anatomySystems.find((item) => item.slug === slug);

export function titleOf(asset: LibraryAsset) {
 const label = (localized.labels as Record<string,string>)[asset.original] ?? (localized.labels as Record<string,string>)[asset.original.split("/").pop()!];
 if (label) return label;
 const n=asset.original.split('/').pop()!.replace(/\.[^.]+$/,'').replace(/^\d+_/,'').replace(/_/g,' ').replace(/\bwhite\b/gi,'(fundo branco)');
 return n.replace(/\b\w/g,s=>s.toUpperCase());
}
