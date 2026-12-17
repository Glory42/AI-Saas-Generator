import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type AuthCardProps = { title: string; description: string; children: ReactNode; footer: ReactNode };

export function AuthCard({ title, description, children, footer }: AuthCardProps) {
  return (
    <Card className="w-full max-w-md border-foreground shadow-hard-lg">
      <CardHeader className="p-6 pb-5">
        <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-primary">Account access</p>
        <CardTitle className="mt-1 text-3xl">{title}</CardTitle>
        <CardDescription className="mt-1">{description}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-6 p-6">
        {children}
        <p className="border-t border-border pt-4 text-center text-sm text-muted-foreground">{footer}</p>
      </CardContent>
    </Card>
  );
}
