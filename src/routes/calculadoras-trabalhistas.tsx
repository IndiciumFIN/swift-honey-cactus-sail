import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/calculadoras-trabalhistas")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "vida-profissional" });
  },
});
