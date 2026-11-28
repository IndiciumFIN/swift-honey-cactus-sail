import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/bolsas")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "oportunidades" });
  },
});
