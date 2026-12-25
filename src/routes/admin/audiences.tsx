import { createFileRoute } from "@tanstack/react-router";
import { AudiencesPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/audiences")({
  component: AudiencesPanel,
});
