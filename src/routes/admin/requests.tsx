import { createFileRoute } from "@tanstack/react-router";
import { AccessRequestsPanel } from "@/components/admin/access-requests";

export const Route = createFileRoute("/admin/requests")({
  component: AccessRequestsPanel,
});
