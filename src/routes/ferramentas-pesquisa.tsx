import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/ferramentas-pesquisa")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "pesquisa" });
  },
});
