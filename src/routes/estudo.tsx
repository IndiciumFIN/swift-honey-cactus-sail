import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/estudo")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "estudo" });
  },
});
