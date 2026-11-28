import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/vagas")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "oportunidades" });
  },
});
