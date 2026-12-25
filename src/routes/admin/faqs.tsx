import { createFileRoute } from "@tanstack/react-router";
import { FaqsPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/faqs")({
  component: FaqsPanel,
});
