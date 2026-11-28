import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/residencias")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "oportunidades" });
  },
});
