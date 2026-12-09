import type { Metadata } from "next";

import { TemplateList } from "~/features/studio";

export const metadata: Metadata = { title: "Modèles — Aliko" };

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <TemplateList />
    </div>
  );
}
