import { createFileRoute } from "@tanstack/react-router";
import { EnquiryDetail } from "@/components/admin/work";

export const Route = createFileRoute("/admin/enquiries/$enquiryId")({
  component: EnquiryPage,
});

function EnquiryPage() {
  const { enquiryId } = Route.useParams();
  const id = Number(enquiryId);
  if (!Number.isInteger(id) || id < 1) {
    return <p className="text-muted">That enquiry does not exist.</p>;
  }
  return <EnquiryDetail id={id} />;
}
