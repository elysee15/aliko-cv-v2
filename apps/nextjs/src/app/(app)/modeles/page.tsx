import type { Metadata } from "next";

import { Gallery } from "~/features/studio";

export const metadata: Metadata = { title: "Modèles — Aliko" };

export default function Page() {
  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <Gallery />
    </div>
  );
}
