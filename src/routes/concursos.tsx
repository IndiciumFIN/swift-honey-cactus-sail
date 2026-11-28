import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/concursos")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "oportunidades" });
  },
});
