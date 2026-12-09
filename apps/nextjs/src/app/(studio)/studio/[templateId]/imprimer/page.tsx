import type { Metadata } from "next";

import { PrintView } from "~/features/studio";

export const metadata: Metadata = { title: "Impression — Aliko" };

export default async function PrintPage(props: {
  params: Promise<{ templateId: string }>;
  searchParams: Promise<{ jeu?: string }>;
}) {
  const { templateId } = await props.params;
  const { jeu } = await props.searchParams;
  return <PrintView templateId={templateId} set={jeu} />;
}
