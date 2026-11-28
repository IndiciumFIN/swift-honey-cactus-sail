import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/oportunidades")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "oportunidades" });
  },
});
