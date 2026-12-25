import { createFileRoute } from "@tanstack/react-router";
import { DashboardPanel } from "@/components/admin/work";

export const Route = createFileRoute("/admin/")({
  component: DashboardPanel,
});
