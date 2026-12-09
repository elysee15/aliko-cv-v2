import type { Metadata } from "next";

import { Studio } from "../_components/studio";

export const metadata: Metadata = { title: "Studio — Aliko" };

export default async function StudioPage(props: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await props.params;
  return <Studio templateId={templateId} />;
}
