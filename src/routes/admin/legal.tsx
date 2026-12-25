import { createFileRoute } from "@tanstack/react-router";
import { LegalPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/legal")({
  component: LegalPanel,
});
