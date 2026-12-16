import { AppShell } from "@/features/dashboard/app-shell";
import { DemoControls } from "@/features/dashboard/demo-controls";

export default function DashboardLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell>
      {children}
      <DemoControls />
    </AppShell>
  );
}
