import type { Metadata } from "next";

import { AuthorPage } from "~/features/studio";

export const metadata: Metadata = { title: "Auteur — Aliko" };

export default async function Page(props: {
  params: Promise<{ authorId: string }>;
}) {
  const { authorId } = await props.params;
  return (
    <div className="mx-auto w-full max-w-[1400px]">
      <AuthorPage authorId={authorId} />
    </div>
  );
}
