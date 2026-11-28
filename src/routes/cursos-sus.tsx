import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/cursos-sus")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "aprendizagem" });
  },
});
