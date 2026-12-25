import { createFileRoute } from "@tanstack/react-router";
import { PostEditor } from "@/components/admin/content";

export const Route = createFileRoute("/admin/blog/$postId")({
  component: PostPage,
});

function PostPage() {
  const { postId } = Route.useParams();
  return <PostEditor postId={postId} />;
}
