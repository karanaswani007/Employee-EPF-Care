import { createFileRoute } from "@tanstack/react-router";
import { PasswordPanel, SettingsPanel } from "@/components/admin/content";

export const Route = createFileRoute("/admin/settings")({
  component: SettingsPage,
});

function SettingsPage() {
  return <div className="grid gap-8"><SettingsPanel /><PasswordPanel /></div>;
}
