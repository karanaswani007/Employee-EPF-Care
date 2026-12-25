import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin/shell";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Staff desk | Employee EPF Care India" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminLayout,
});
