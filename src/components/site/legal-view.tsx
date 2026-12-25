import { PageHero } from "@/components/site/chrome";
import { RichText } from "@/components/site/rich";

export function LegalArticle({
  page,
}: {
  page: { title: string; body: string; needs_review: boolean };
}) {
  return (
    <>
      <PageHero title={page.title} lede={page.needs_review ? "Draft for client and legal review. Not a lawyer-approved document." : undefined} />
      <article className="mx-auto max-w-3xl px-4 py-10">
        <RichText text={page.body} />
      </article>
    </>
  );
}
