import { createFileRoute } from "@tanstack/react-router";
import { PostsPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/blog/")({
  component: PostsPanel,
});
