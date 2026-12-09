import { AppShell } from "~/features/app-shell";

export default function AppLayout(props: { children: React.ReactNode }) {
  return <AppShell>{props.children}</AppShell>;
}
