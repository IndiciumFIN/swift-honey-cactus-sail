import { createFileRoute } from "@tanstack/react-router";
import { CareerHub } from "@/components/career/career-hub";
import { Shell } from "@/components/site/shell";

export const Route = createFileRoute("/carreira")({
  head: () => ({
    meta: [
      { title: "Carreira · Calculadoras de Enfermagem" },
      {
        name: "description",
        content: "Hub único de carreira: estudo, pesquisa, plantão, trabalhistas, sites de emprego, concursos, passaporte e currículo. Sem homologação e sem vaga publicada.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CarreiraPage,
});

function CarreiraPage() {
  return (
    <Shell>
      <CareerHub audience="PROFESSIONAL" />
    </Shell>
  );
}
