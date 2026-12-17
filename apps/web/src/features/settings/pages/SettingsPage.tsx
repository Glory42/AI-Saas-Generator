import { LogOut, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/page-header";
import { useLogout, useLogoutAll } from "@/features/auth/hooks/useAuth";
import type { User } from "@/types/api";
import { DeleteAccountCard } from "../components/DeleteAccountCard";
import { PasswordForm } from "../components/PasswordForm";
import { ProfileForm } from "../components/ProfileForm";
import { UsageStatsGrid } from "../components/UsageStatsGrid";

export function SettingsPage({ user }: { user: User }) {
  const logout = useLogout();
  const logoutAll = useLogoutAll();

  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-10">
      <PageHeader eyebrow="Account / 03" title="Settings" description={`Signed in as ${user.email}`} />

      <section aria-labelledby="usage-heading" className="mb-10">
        <div className="mb-4 flex items-baseline gap-3 border-b border-border pb-2">
          <span className="font-mono text-[10px] font-medium tracking-[0.16em] text-primary">01</span>
          <h2 id="usage-heading" className="font-display text-2xl font-medium tracking-tight">
            Usage
          </h2>
        </div>
        <UsageStatsGrid />
      </section>

      <div className="flex flex-col gap-8">
        <ProfileForm key={`${user.username}:${user.email}`} user={user} />
        <PasswordForm />

        <Card>
          <CardHeader>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-primary">04 / Sessions</p>
            <CardTitle>Sessions</CardTitle>
            <CardDescription>Sign out here, or end the session on every device you&apos;ve used.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => logout.mutate()} loading={logout.isPending}>
              <LogOut className="h-3.5 w-3.5" aria-hidden /> Sign out
            </Button>
            <Button variant="secondary" onClick={() => logoutAll.mutate()} loading={logoutAll.isPending}>
              <MonitorSmartphone className="h-3.5 w-3.5" aria-hidden /> Sign out everywhere
            </Button>
          </CardContent>
        </Card>

        <DeleteAccountCard />
      </div>
    </div>
  );
}
