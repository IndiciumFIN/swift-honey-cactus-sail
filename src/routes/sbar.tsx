import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/sbar")({
  beforeLoad: () => {
    throw redirect({ to: "/carreira", hash: "sbar" });
  },
});
