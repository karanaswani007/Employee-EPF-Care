import { createFileRoute } from "@tanstack/react-router";
import { ServiceEditor } from "@/components/admin/content";

export const Route = createFileRoute("/admin/services/$serviceId")({
  component: ServicePage,
});

function ServicePage() {
  const { serviceId } = Route.useParams();
  return <ServiceEditor serviceId={serviceId} />;
}
