import { createFileRoute } from "@tanstack/react-router";
import { AuditPanel } from "@/components/admin/work";

export const Route = createFileRoute("/admin/audit")({
  component: AuditPanel,
});
