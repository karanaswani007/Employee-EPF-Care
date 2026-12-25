import { createFileRoute } from "@tanstack/react-router";
import { TeamPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/team")({
  component: TeamPanel,
});
