import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/concurso")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "documentos" });
  },
});
