import type { Metadata } from "next";

import { TemplateDetail } from "~/features/studio";

export const metadata: Metadata = { title: "Modèle — Aliko" };

export default async function Page(props: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await props.params;
  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <TemplateDetail templateId={templateId} />
    </div>
  );
}
