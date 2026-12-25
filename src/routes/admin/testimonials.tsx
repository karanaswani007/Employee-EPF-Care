import { createFileRoute } from "@tanstack/react-router";
import { TestimonialsPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/testimonials")({
  component: TestimonialsPanel,
});
